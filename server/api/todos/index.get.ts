import { getDb, findById, parseJson } from "~/server/utils/db";
import { success } from "~/server/utils/response";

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
    const query = getQuery(event);
    const status = query.status as string | undefined;
    const assignee = query.assignee as string | undefined;

    const db = getDb();

    let sql = "SELECT * FROM todos";
    const params: any[] = [];
    const conditions: string[] = [];

    if (status) {
        conditions.push("status = ?");
        params.push(status);
    }
    if (assignee) {
        conditions.push("assignee = ?");
        params.push(assignee);
    }

    if (conditions.length > 0) {
        sql += " WHERE " + conditions.join(" AND ");
    }

    sql +=
        " ORDER BY CASE status WHEN 'pending' THEN 1 WHEN 'in_progress' THEN 2 ELSE 3 END, priority DESC, createdAt DESC";

    const todos = db.prepare(sql).all(...params) as DbTodo[];

    // 关联用户信息
    const result = todos.map((todo) => {
        const user = findById<DbUser>("users", todo.userId);
        return {
            ...todo,
            tags: parseJson(todo.tags, []),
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
