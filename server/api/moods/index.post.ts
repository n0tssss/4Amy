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

    const { type, content, image } = body;

    if (!content?.trim()) {
        return error("INVALID_PARAMS", "请输入心情内容", 400);
    }

    const db = getDb();
    const moodId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO moods (id, type, content, image, userId, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `
    ).run(
        moodId,
        type || "happy",
        content.trim(),
        image || null,
        user.userId,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);

    return success(
        {
            id: moodId,
            type: type || "happy",
            content: content.trim(),
            image: image || null,
            userId: user.userId,
            createdAt: timestamp,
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
        "发布成功"
    );
});
