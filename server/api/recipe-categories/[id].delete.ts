import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbCategory {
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
    const user = requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const existing = findById<DbCategory>("recipe_categories", id);
    if (!existing) {
        return error("NOT_FOUND", "分类不存在", 404);
    }

    // 内置分类不允许删除
    if (existing.isBuiltin) {
        return error("FORBIDDEN", "内置分类不能删除", 403);
    }

    const db = getDb();

    // 检查是否有菜谱使用该分类
    const recipeCount = db
        .prepare("SELECT COUNT(*) as count FROM recipes WHERE categoryId = ?")
        .get(id) as { count: number };

    if (recipeCount.count > 0) {
        // 将使用该分类的菜谱的 categoryId 设为 null
        db.prepare("UPDATE recipes SET categoryId = NULL WHERE categoryId = ?").run(id);
    }

    // 删除分类
    db.prepare("DELETE FROM recipe_categories WHERE id = ?").run(id);

    return success(null, "分类删除成功");
});
