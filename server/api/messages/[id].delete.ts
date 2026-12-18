import { getDb, findById, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";
import { deleteUploadedFiles } from "~/server/utils/file";

interface DbMessage {
    id: string;
    images: string; // JSON 数组字符串
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const message = findById<DbMessage>("messages", id);

    if (!message) {
        return error("NOT_FOUND", "留言不存在", 404);
    }

    const db = getDb();

    // 删除相关回复
    db.prepare("DELETE FROM replies WHERE messageId = ?").run(id);
    // 删除留言
    db.prepare("DELETE FROM messages WHERE id = ?").run(id);

    // 删除对应的图片文件
    const images = parseJson<string[]>(message.images, []);
    if (images.length > 0) {
        deleteUploadedFiles(images);
    }

    return success(null, "删除成功");
});
