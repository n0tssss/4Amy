import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const existing = findById<{ isBuiltin: number }>("announcement_categories", id);
    if (!existing) {
        return error("NOT_FOUND", "分类不存在", 404);
    }

    // 内置分类不能删除
    if (existing.isBuiltin) {
        return error("FORBIDDEN", "内置分类不能删除", 403);
    }

    const db = getDb();

    // 将该分类下的公告的 categoryId 设为 null
    db.prepare("UPDATE announcements SET categoryId = NULL WHERE categoryId = ?").run(id);

    // 删除分类
    db.prepare("DELETE FROM announcement_categories WHERE id = ?").run(id);

    return success(null, "分类删除成功");
});
