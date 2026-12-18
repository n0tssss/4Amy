import { getDb } from "~/server/utils/db";
import { success } from "~/server/utils/response";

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
    const db = getDb();

    // 获取所有分类，按排序和创建时间排序
    const categories = db
        .prepare(
            "SELECT * FROM recipe_categories ORDER BY sortOrder ASC, createdAt DESC"
        )
        .all() as DbCategory[];

    // 获取每个分类的菜谱数量
    const result = categories.map((category) => {
        const recipeCount = db
            .prepare(
                "SELECT COUNT(*) as count FROM recipes WHERE categoryId = ? OR category = ?"
            )
            .get(category.id, category.id) as { count: number };

        return {
            ...category,
            isBuiltin: !!category.isBuiltin,
            recipeCount: recipeCount.count
        };
    });

    return success(result);
});
