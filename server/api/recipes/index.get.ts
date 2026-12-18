import { getDb, findById, parseJson } from "~/server/utils/db";
import { success } from "~/server/utils/response";

interface DbRecipe {
    id: string;
    name: string;
    description: string | null;
    category: string;
    categoryId: string | null;
    difficulty: number;
    cookTime: number | null;
    taste: string;
    ingredients: string;
    steps: string;
    image: string | null;
    images: string;
    rating: number | null;
    notes: string | null;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
}

interface DbCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const category = query.category as string | undefined;

    const db = getDb();

    let sql = "SELECT * FROM recipes";
    const params: any[] = [];

    if (category) {
        sql += " WHERE category = ? OR categoryId = ?";
        params.push(category, category);
    }

    sql += " ORDER BY createdAt DESC";

    const recipes = db.prepare(sql).all(...params) as DbRecipe[];

    const result = recipes.map((recipe) => {
        const user = findById<DbUser>("users", recipe.userId);
        const categoryInfo = recipe.categoryId 
            ? findById<DbCategory>("recipe_categories", recipe.categoryId)
            : findById<DbCategory>("recipe_categories", recipe.category);
        
        // 兼容处理：优先使用 images，如果为空则使用 image
        let images = parseJson(recipe.images, []) as string[];
        if (images.length === 0 && recipe.image) {
            images = [recipe.image];
        }

        return {
            ...recipe,
            taste: parseJson(recipe.taste, []),
            ingredients: parseJson(recipe.ingredients, []),
            steps: parseJson(recipe.steps, []),
            images,
            categoryInfo: categoryInfo
                ? {
                      id: categoryInfo.id,
                      name: categoryInfo.name,
                      icon: categoryInfo.icon,
                      color: categoryInfo.color
                  }
                : null,
            user: user
                ? {
                      id: user.id,
                      accountId: user.accountId,
                      username: user.username,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null
        };
    });

    return success(result);
});
