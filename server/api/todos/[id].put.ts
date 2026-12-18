import { getDb, findById, now, toJson, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbTodo {
    id: string;
    title: string;
    description: string | null;
    priority: number;
    status: string;
    dueDate: string | null;
    completedAt: string | null;
    completedNote: string | null;
    tags: string;
    assignee: string | null;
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

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const body = await readBody(event);
    const {
        title,
        description,
        priority,
        status,
        dueDate,
        tags,
        assignee,
        completedNote
    } = body;

    const todo = findById<DbTodo>("todos", id);

    if (!todo) {
        return error("NOT_FOUND", "待办不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    // 如果状态变为完成，记录完成时间
    const completedAt =
        status === "completed" && todo.status !== "completed"
            ? timestamp
            : todo.completedAt;

    db.prepare(
        `
    UPDATE todos SET
      title = ?,
      description = ?,
      priority = ?,
      status = ?,
      dueDate = ?,
      completedAt = ?,
      completedNote = ?,
      tags = ?,
      assignee = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        title !== undefined ? title.trim() : todo.title,
        description !== undefined
            ? description?.trim() || null
            : todo.description,
        priority !== undefined ? priority : todo.priority,
        status !== undefined ? status : todo.status,
        dueDate !== undefined ? dueDate || null : todo.dueDate,
        completedAt,
        completedNote !== undefined ? completedNote : todo.completedNote,
        tags !== undefined ? toJson(tags) : todo.tags,
        assignee !== undefined ? assignee || null : todo.assignee,
        timestamp,
        id
    );

    const updated = findById<DbTodo>("todos", id)!;
    const user = findById<DbUser>("users", updated.userId);

    return success(
        {
            ...updated,
            tags: parseJson(updated.tags, []),
            user: user
                ? {
                      id: user.id,
                      accountId: user.accountId,
                      username: user.username,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null
        },
        "更新成功"
    );
});
