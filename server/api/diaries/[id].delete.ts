import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";
import { deleteUploadedFile } from "~/server/utils/file";

interface DbDiary {
    id: string;
    coverImage: string | null;
    userId: string;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const existing = findById<DbDiary>("diaries", id);
    if (!existing) {
        return error("NOT_FOUND", "日记不存在", 404);
    }

    // 只有作者可以删除
    if (existing.userId !== user.userId) {
        return error("FORBIDDEN", "无权删除此日记", 403);
    }

    const db = getDb();

    // 删除相关评论
    db.prepare("DELETE FROM diary_comments WHERE diaryId = ?").run(id);

    // 删除相关点赞
    db.prepare("DELETE FROM diary_likes WHERE diaryId = ?").run(id);

    // 删除日记
    db.prepare("DELETE FROM diaries WHERE id = ?").run(id);

    // 删除封面图片文件
    if (existing.coverImage) {
        deleteUploadedFile(existing.coverImage);
    }

    return success(null, "日记删除成功");
});
