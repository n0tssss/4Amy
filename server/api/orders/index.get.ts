import { getDb, findById, parseJson } from "~/server/utils/db";
import { success, requireAuth } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";

interface DbOrder {
    id: string;
    items: string;
    note: string | null;
    status: string;
    totalPrice: number;
    orderedAt: string | null;
    completedAt: string | null;
    rating: number | null;
    review: string | null;
    photos: string;
    userId: string;
    chefId: string | null;
    reviewerId: string | null;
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

interface DbRecipe {
    id: string;
    name: string;
    category: string;
    difficulty: number;
    taste: string;
    ingredients: string;
    steps: string;
    image: string | null;
    isFavorite: number;
    cookCount: number;
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const status = query.status as string | undefined;
    const user = getCurrentUser(event);

    // 未登录用户只能查看已完成的订单（往期干饭）
    // 后厨（pending/cooking）需要登录才能查看
    if (!user && (status === "pending" || status === "cooking")) {
        requireAuth(event); // 会抛出 401 错误
    }

    const db = getDb();

    let sql = "SELECT * FROM orders";
    const params: any[] = [];

    // 未登录用户强制只返回已完成的订单
    if (!user) {
        sql += " WHERE status = 'completed'";
    } else if (status) {
        sql += " WHERE status = ?";
        params.push(status);
    }

    sql += " ORDER BY createdAt DESC";

    const orders = db.prepare(sql).all(...params) as DbOrder[];

    const result = orders.map((order) => {
        const user = findById<DbUser>("users", order.userId);
        const chef = order.chefId ? findById<DbUser>("users", order.chefId) : null;
        const reviewer = order.reviewerId ? findById<DbUser>("users", order.reviewerId) : null;
        const items = parseJson(order.items, []);

        // 为每个 item 填充 recipe 信息
        const itemsWithRecipe = items.map((item: any) => {
            const recipe = findById<DbRecipe>("recipes", item.recipeId);
            return {
                ...item,
                recipe: recipe
                    ? {
                          id: recipe.id,
                          name: recipe.name,
                          category: recipe.category,
                          difficulty: recipe.difficulty,
                          taste: parseJson(recipe.taste, []),
                          ingredients: parseJson(recipe.ingredients, []),
                          steps: parseJson(recipe.steps, []),
                          image: recipe.image,
                          isFavorite: !!recipe.isFavorite,
                          cookCount: recipe.cookCount
                      }
                    : null
            };
        });

        return {
            ...order,
            items: itemsWithRecipe,
            photos: parseJson(order.photos, []),
            user: user
                ? {
                      id: user.id,
                      accountId: user.accountId,
                      username: user.username,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null,
            chef: chef
                ? {
                      id: chef.id,
                      accountId: chef.accountId,
                      username: chef.username,
                      nickname: chef.nickname,
                      avatar: chef.avatar
                  }
                : null,
            reviewer: reviewer
                ? {
                      id: reviewer.id,
                      accountId: reviewer.accountId,
                      username: reviewer.username,
                      nickname: reviewer.nickname,
                      avatar: reviewer.avatar
                  }
                : null
        };
    });

    return success(result);
});
