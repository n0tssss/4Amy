import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const existing = findById<{ userId: string }>("announcements", id);
    if (!existing) {
        return error("NOT_FOUND", "公告不存在", 404);
    }

    // 只有作者可以删除
    if (existing.userId !== user.userId) {
        return error("FORBIDDEN", "无权删除此公告", 403);
    }

    const db = getDb();

    // 删除公告
    db.prepare("DELETE FROM announcements WHERE id = ?").run(id);

    return success(null, "公告删除成功");
});
