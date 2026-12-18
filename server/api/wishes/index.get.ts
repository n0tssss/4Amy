import { getDb, findById } from "~/server/utils/db";
import { success, requireAuth } from "~/server/utils/response";

interface DbWish {
    id: string;
    title: string;
    description: string | null;
    category: string | null;
    isMilestone: number;
    priority: number;
    status: string;
    targetDate: string | null;
    completedAt: string | null;
    completedNote: string | null;
    image: string | null;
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

    const db = getDb();

    let sql = "SELECT * FROM wishes";
    const params: any[] = [];

    if (status) {
        sql += " WHERE status = ?";
        params.push(status);
    }

    sql +=
        " ORDER BY isMilestone DESC, CASE status WHEN 'pending' THEN 1 WHEN 'in_progress' THEN 2 ELSE 3 END, createdAt DESC";

    const wishes = db.prepare(sql).all(...params) as DbWish[];

    const result = wishes.map((wish) => {
        const user = findById<DbUser>("users", wish.userId);
        return {
            ...wish,
            isMilestone: !!wish.isMilestone,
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
