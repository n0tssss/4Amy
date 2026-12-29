import { getDb, generateId, now, findById } from "~/server/utils/db";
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

    const { title, description } = body;

    if (!title?.trim()) {
        return error("INVALID_PARAMS", "请输入内容", 400);
    }

    const db = getDb();
    const itemId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO bucket_items (id, title, description, status, completedAt, completedNote, completedPhotos, sortOrder, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        itemId,
        title.trim(),
        description?.trim() || null,
        "pending",
        null,
        null,
        "[]",
        0,
        user.userId,
        timestamp,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);

    return success(
        {
            id: itemId,
            title: title.trim(),
            description: description?.trim() || null,
            status: "pending",
            completedAt: null,
            completedNote: null,
            completedPhotos: [],
            sortOrder: 0,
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
