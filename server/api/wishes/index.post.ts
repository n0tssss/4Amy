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

    const {
        title,
        description,
        category,
        categoryId,
        isMilestone,
        priority,
        targetDate,
        image
    } = body;

    if (!title?.trim()) {
        return error("INVALID_PARAMS", "请输入待办标题", 400);
    }

    const db = getDb();
    const wishId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO wishes (id, title, description, category, categoryId, isMilestone, priority, status, targetDate, completedAt, completedNote, image, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        wishId,
        title.trim(),
        description?.trim() || null,
        category || null,
        categoryId || null,
        isMilestone ? 1 : 0,
        priority || 0,
        "pending",
        targetDate || null,
        null,
        null,
        image || null,
        user.userId,
        timestamp,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);

    return success(
        {
            id: wishId,
            title: title.trim(),
            description: description?.trim() || null,
            category: category || null,
            categoryId: categoryId || null,
            isMilestone: !!isMilestone,
            priority: priority || 0,
            status: "pending",
            targetDate: targetDate || null,
            completedAt: null,
            completedNote: null,
            image: image || null,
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
