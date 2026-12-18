import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbWishCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isBuiltin: number;
    createdAt: string;
    updatedAt: string;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const category = findById<DbWishCategory>("wish_categories", id);
    if (!category) {
        return error("NOT_FOUND", "分类不存在", 404);
    }

    // 内置分类不能删除
    if (category.isBuiltin) {
        return error("FORBIDDEN", "内置分类不能删除", 403);
    }

    const db = getDb();

    // 将该分类下的待办移到"其他"分类
    db.prepare(
        `UPDATE wishes SET categoryId = 'other' WHERE categoryId = ?`
    ).run(id);

    // 删除分类
    db.prepare("DELETE FROM wish_categories WHERE id = ?").run(id);

    return success(null, "删除成功");
});
