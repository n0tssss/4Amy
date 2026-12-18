import { getDb, generateId, now, findById, toJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody(event);

    const { name, description, category, image, location, plannedDate } = body;

    if (!name?.trim()) {
        return error("INVALID_PARAMS", "请输入地点名称", 400);
    }

    if (!category) {
        return error("INVALID_PARAMS", "请选择分类", 400);
    }

    const db = getDb();
    const placeId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO places (id, name, description, category, image, location, status, plannedDate, visitedAt, review, rating, photos, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        placeId,
        name.trim(),
        description?.trim() || null,
        category,
        image || null,
        location?.trim() || null,
        "want",
        plannedDate || null,
        null,
        null,
        null,
        toJson([]),
        user.userId,
        timestamp,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);

    return success(
        {
            id: placeId,
            name: name.trim(),
            description: description?.trim() || null,
            category,
            image: image || null,
            location: location?.trim() || null,
            status: "want",
            plannedDate: plannedDate || null,
            visitedAt: null,
            review: null,
            rating: null,
            photos: [],
            userId: user.userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            user: dbUser
                ? {
                      id: dbUser.id,
                      accountId: dbUser.accountId,
                      username: dbUser.username,
                      nickname: dbUser.nickname,
                      avatar: dbUser.avatar
                  }
                : null
        },
        "添加成功"
    );
});
