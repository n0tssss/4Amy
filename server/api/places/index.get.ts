import { getDb, findById, parseJson } from "~/server/utils/db";
import { success, requireAuth } from "~/server/utils/response";

interface DbPlace {
    id: string;
    name: string;
    description: string | null;
    category: string;
    image: string | null;
    location: string | null;
    status: string;
    plannedDate: string | null;
    visitedAt: string | null;
    review: string | null;
    rating: number | null;
    photos: string;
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

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const query = getQuery(event);
    const status = query.status as string | undefined;
    const category = query.category as string | undefined;

    const db = getDb();

    let sql = "SELECT * FROM places";
    const params: any[] = [];
    const conditions: string[] = [];

    if (status) {
        conditions.push("status = ?");
        params.push(status);
    }
    if (category) {
        conditions.push("category = ?");
        params.push(category);
    }

    if (conditions.length > 0) {
        sql += " WHERE " + conditions.join(" AND ");
    }

    sql +=
        " ORDER BY CASE status WHEN 'want' THEN 1 WHEN 'planning' THEN 2 ELSE 3 END, createdAt DESC";

    const places = db.prepare(sql).all(...params) as DbPlace[];

    const result = places.map((place) => {
        const user = findById<DbUser>("users", place.userId);
        return {
            ...place,
            photos: parseJson(place.photos, []),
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
