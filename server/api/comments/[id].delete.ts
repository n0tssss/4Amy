import { getDb } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "缺少评论ID", 400);
    }

    const db = getDb();

    // 检查评论是否存在
    const comment = db
        .prepare("SELECT * FROM comments WHERE id = ?")
        .get(id) as { userId: string | null } | undefined;

    if (!comment) {
        return error("NOT_FOUND", "评论不存在", 404);
    }

    // 只能删除自己的评论
    if (comment.userId !== user.userId) {
        return error("FORBIDDEN", "没有权限删除此评论", 403);
    }

    // 删除评论及其回复
    db.prepare("DELETE FROM comments WHERE id = ? OR parentId = ?").run(id, id);
    
    // 删除相关点赞记录
    db.prepare("DELETE FROM comment_likes WHERE commentId = ?").run(id);

    return success(null, "删除成功");
});
