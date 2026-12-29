import { getDb, findOne, findById } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { getGuestAvatar } from "~/server/utils/avatar";

interface DbSetting {
    key: string;
    value: string;
}

interface DbPhoto {
    id: string;
    url: string;
    caption: string | null;
    createdAt: string;
}

interface DbMessage {
    id: string;
    content: string;
    isPrivate: number;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    createdAt: string;
}

interface DbWish {
    id: string;
    title: string;
    description: string | null;
    status: string;
    createdAt: string;
}

interface DbRecipe {
    id: string;
    name: string;
    image: string | null;
    createdAt: string;
}

interface DbTodo {
    id: string;
    title: string;
    status: string;
    completedAt: string | null;
}

interface DbMood {
    id: string;
    type: string;
    content: string;
    image: string | null;
    userId: string;
    createdAt: string;
}

interface DbPlace {
    id: string;
    name: string;
    description: string | null;
    category: string;
    image: string | null;
    location: string | null;
    status: string;
    rating: number | null;
    review: string | null;
    plannedDate: string | null;
    visitedAt: string | null;
    createdAt: string;
}

interface DbAnniversary {
    id: string;
    title: string;
    date: string;
    isRecurring: number;
    type: string;
    icon: string | null;
    description: string | null;
}

interface DbUser {
    nickname: string;
    avatar: string | null;
}

/**
 * 公开展示数据接口 - 无需登录
 */
export default defineEventHandler(async () => {
    const db = getDb();

    // 在一起天数
    const loveSetting = findOne<DbSetting>("settings", "key = ?", [
        "love_start_date"
    ]);
    const loveStartDate =
        loveSetting?.value || new Date().toISOString().split("T")[0];
    const daysTogether = Math.floor(
        (Date.now() - new Date(loveStartDate).getTime()) / (1000 * 60 * 60 * 24)
    );

    // 最新照片（10张）
    const photos = db
        .prepare(
            "SELECT id, url, caption, createdAt FROM photos ORDER BY createdAt DESC LIMIT 10"
        )
        .all() as DbPhoto[];

    // 公开留言（4条）
    const messagesRaw = db
        .prepare(
            "SELECT id, content, userId, nickname, qq, createdAt FROM messages WHERE isPrivate = 0 ORDER BY createdAt DESC LIMIT 4"
        )
        .all() as DbMessage[];
    const messages = messagesRaw.map((m) => {
        let userInfo = null;
        if (m.userId) {
            const user = findById<DbUser>("users", m.userId);
            if (user) {
                userInfo = { nickname: user.nickname, avatar: user.avatar };
            }
        } else {
            // 访客
            const gifs = [
                "/maltese/xiaojinmao/小金毛开心.gif",
                "/maltese/xiaobai/小白开心2.gif",
                "/maltese/xiaojinmao/小金毛嘿嘿.gif",
                "/maltese/xiaobai/小白比耶.gif"
            ];
            let hash = 0;
            for (let i = 0; i < m.id.length; i++) {
                hash = (hash << 5) - hash + m.id.charCodeAt(i);
            }
            userInfo = {
                nickname: m.nickname || "访客",
                avatar: getGuestAvatar(m.qq) || gifs[Math.abs(hash) % gifs.length]
            };
        }
        return {
            id: m.id,
            content: m.content,
            createdAt: m.createdAt,
            user: userInfo
        };
    });

    // 待办清单（6个）
    const wishes = db
        .prepare(
            `
    SELECT id, title, description, status FROM wishes 
    ORDER BY CASE status WHEN 'completed' THEN 1 ELSE 0 END, createdAt DESC 
    LIMIT 6
  `
        )
        .all() as DbWish[];

    // 菜谱（6个）
    const recipes = db
        .prepare(
            "SELECT id, name, image FROM recipes ORDER BY createdAt DESC LIMIT 6"
        )
        .all() as DbRecipe[];

    // 已完成的待办（3个）
    const completedTodos = db
        .prepare(
            `
    SELECT id, title, completedAt FROM todos 
    WHERE status = 'completed' AND completedAt IS NOT NULL 
    ORDER BY completedAt DESC LIMIT 3
  `
        )
        .all() as DbTodo[];

    // 最近心情（4条）
    const moodsRaw = db
        .prepare(
            "SELECT id, type, content, image, userId, createdAt FROM moods ORDER BY createdAt DESC LIMIT 4"
        )
        .all() as DbMood[];
    const recentMoods = moodsRaw.map((m) => {
        const user = findById<DbUser>("users", m.userId);
        return {
            id: m.id,
            type: m.type,
            content: m.content,
            image: m.image,
            createdAt: m.createdAt,
            user: user ? { nickname: user.nickname, avatar: user.avatar } : null
        };
    });

    // 往期干饭（最近完成的订单，4条）
    const ordersRaw = db
        .prepare(
            `
    SELECT id, items, rating, review, photos, userId, completedAt 
    FROM orders 
    WHERE status = 'completed' 
    ORDER BY completedAt DESC 
    LIMIT 4
  `
        )
        .all() as any[];

    const recentOrders = ordersRaw.map((order) => {
        const user = findById<{
            id: string;
            accountId: string;
            nickname: string;
            avatar: string | null;
        }>("users", order.userId);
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
            id: order.id,
            items: itemsWithRecipe,
            rating: order.rating,
            review: order.review,
            photos,
            completedAt: order.completedAt,
            user: user
                ? {
                      accountId: user.accountId,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null
        };
    });

    // 想去的地方（6个）
    const places = db
        .prepare(
            `
    SELECT id, name, description, category, image, location, status, rating, review, plannedDate, visitedAt, createdAt 
    FROM places 
    ORDER BY CASE status WHEN 'visited' THEN 1 ELSE 0 END, createdAt DESC 
    LIMIT 6
  `
        )
        .all() as DbPlace[];

    // 纪念日（6个）
    const anniversaries = db
        .prepare(
            `
    SELECT id, title, date, isRecurring, type, icon, description 
    FROM anniversaries 
    ORDER BY date ASC 
    LIMIT 6
  `
        )
        .all() as DbAnniversary[];

    // 日记统计
    const diaryCount = (db
        .prepare("SELECT COUNT(*) as count FROM diaries")
        .get() as { count: number }).count;

    // 最新日记（10篇）
    const diariesRaw = db
        .prepare(`
            SELECT d.id, d.title, d.categoryId, d.userId, d.createdAt,
                   c.name as categoryName, c.icon as categoryIcon
            FROM diaries d
            LEFT JOIN diary_categories c ON d.categoryId = c.id
            ORDER BY d.createdAt DESC 
            LIMIT 10
        `)
        .all() as any[];
    
    const recentDiaries = diariesRaw.map((d) => {
        const user = findById<DbUser>("users", d.userId);
        return {
            id: d.id,
            title: d.title,
            createdAt: d.createdAt,
            category: d.categoryId ? { name: d.categoryName, icon: d.categoryIcon } : null,
            user: user ? { nickname: user.nickname, avatar: user.avatar } : null
        };
    });

    // 小事清单（最多 6 条，按状态和排序显示）
    const bucketItems = db
        .prepare(
            "SELECT id, title, status, completedAt FROM bucket_items ORDER BY status ASC, sortOrder ASC, createdAt DESC LIMIT 6"
        )
        .all();

    return success({
        daysTogether,
        photos,
        messages,
        wishes,
        recipes,
        completedTodos,
        recentMoods,
        recentOrders,
        places,
        anniversaries,
        diaryCount,
        recentDiaries,
        bucketItems
    });
});
