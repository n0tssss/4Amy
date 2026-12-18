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

    const { title, description, priority, dueDate, tags, assignee } = body;

    if (!title?.trim()) {
        return error("INVALID_PARAMS", "请输入标题", 400);
    }

    const db = getDb();
    const todoId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO todos (id, title, description, priority, status, dueDate, completedAt, completedNote, tags, assignee, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        todoId,
        title.trim(),
        description?.trim() || null,
        priority || 0,
        "pending",
        dueDate || null,
        null,
        null,
        toJson(tags || []),
        assignee || null,
        user.userId,
        timestamp,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);

    return success(
        {
            id: todoId,
            title: title.trim(),
            description: description?.trim() || null,
            priority: priority || 0,
            status: "pending",
            dueDate: dueDate || null,
            completedAt: null,
            completedNote: null,
            tags: tags || [],
            assignee: assignee || null,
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
        "创建成功"
    );
});
