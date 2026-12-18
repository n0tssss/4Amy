import { getDb, findOne, findAll, findById, count } from "~/server/utils/db";
import { success, requireAuth } from "~/server/utils/response";

interface DbSetting {
    key: string;
    value: string;
}

interface DbMood {
    id: string;
    type: string;
    content: string;
    image: string | null;
    userId: string;
    createdAt: string;
}

interface DbAnniversary {
    id: string;
    title: string;
    date: string;
    type: string;
    description: string | null;
    isRecurring: number;
    memories: string;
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

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const db = getDb();

    // 获取恋爱开始日期
    const loveSetting = findOne<DbSetting>("settings", "key = ?", [
        "love_start_date"
    ]);
    const loveStartDate =
        loveSetting?.value || new Date().toISOString().split("T")[0];

    // 计算在一起天数
    const start = new Date(loveStartDate);
    const now = new Date();
    const daysTogether = Math.floor(
        (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );

    // 统计各项数据
    const stats = {
        daysTogether,
        loveStartDate,
        todosPending: count("todos", "status = ?", ["pending"]),
        todosCompleted: count("todos", "status = ?", ["completed"]),
        placesWant: count("places", "status = ?", ["want"]),
        placesVisited: count("places", "status = ?", ["visited"]),
        wishesTotal: count("wishes"),
        wishesCompleted: count("wishes", "status = ?", ["completed"]),
        recipesTotal: count("recipes"),
        photosTotal: count("photos"),
        messagesTotal: count("messages"),
        anniversariesUpcoming: getUpcomingAnniversaries(
            findAll<DbAnniversary>("anniversaries")
        )
    };

    // 获取最近心情
    const recentMoods = db
        .prepare("SELECT * FROM moods ORDER BY createdAt DESC LIMIT 4")
        .all() as DbMood[];
    const moodsWithUser = recentMoods.map((mood) => {
        const user = findById<DbUser>("users", mood.userId);
        return {
            ...mood,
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

    // 获取想去的地方（最近添加的）
    const recentPlaces = db
        .prepare("SELECT * FROM places ORDER BY createdAt DESC LIMIT 4")
        .all();

    // 获取最近菜谱
    const recentRecipes = db
        .prepare("SELECT * FROM recipes ORDER BY createdAt DESC LIMIT 4")
        .all();

    // 获取往期干饭（最近完成的订单）
    const recentOrders = db
        .prepare(
            `
    SELECT * FROM orders 
    WHERE status = 'completed' 
    ORDER BY completedAt DESC 
    LIMIT 4
  `
        )
        .all() as any[];

    const ordersWithDetails = recentOrders.map((order) => {
        const user = findById<DbUser>("users", order.userId);
        let items = [];
        try {
            items = JSON.parse(order.items || "[]");
        } catch {
            /* ignore */
        }

        // 获取每个菜品的名称
        const itemsWithRecipe = items.map((item: any) => {
            const recipe = db
                .prepare("SELECT name, image FROM recipes WHERE id = ?")
                .get(item.recipeId) as any;
            return {
                ...item,
                recipe: recipe || null
            };
        });

        let photos = [];
        try {
            photos = JSON.parse(order.photos || "[]");
        } catch {
            /* ignore */
        }

        return {
            ...order,
            items: itemsWithRecipe,
            photos,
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

    return success({
        stats,
        recentMoods: moodsWithUser,
        recentPlaces,
        recentRecipes,
        recentOrders: ordersWithDetails
    });
});

// 获取即将到来的纪念日
function getUpcomingAnniversaries(anniversaries: DbAnniversary[]) {
    const now = new Date();
    const upcoming: any[] = [];

    for (const a of anniversaries) {
        const date = new Date(a.date);

        if (a.isRecurring) {
            // 计算今年的日期
            const thisYear = new Date(
                now.getFullYear(),
                date.getMonth(),
                date.getDate()
            );
            if (thisYear < now) {
                // 如果今年已过，看明年
                thisYear.setFullYear(thisYear.getFullYear() + 1);
            }
            const daysUntil = Math.ceil(
                (thisYear.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
            );
            if (daysUntil <= 30) {
                upcoming.push({
                    ...a,
                    daysUntil,
                    nextDate: thisYear.toISOString().split("T")[0]
                });
            }
        } else {
            // 非重复纪念日
            const daysUntil = Math.ceil(
                (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
            );
            if (daysUntil >= 0 && daysUntil <= 30) {
                upcoming.push({
                    ...a,
                    daysUntil,
                    nextDate: a.date
                });
            }
        }
    }

    return upcoming.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 5);
}
