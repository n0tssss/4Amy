import { getDb, findById, parseJson } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";

interface DbBucketItem {
    id: string;
    title: string;
    description: string | null;
    status: string;
    completedAt: string | null;
    completedNote: string | null;
    completedPhotos: string;
    sortOrder: number;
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
    getCurrentUser(event); // 可选认证，未登录也能查看

    const query = getQuery(event);
    const status = query.status as string | undefined;

    const db = getDb();

    let sql = "SELECT * FROM bucket_items";
    const params: any[] = [];

    if (status) {
        sql += " WHERE status = ?";
        params.push(status);
    }

    sql += " ORDER BY status ASC, sortOrder ASC, createdAt DESC";

    const items = db.prepare(sql).all(...params) as DbBucketItem[];

    const result = items.map((item) => {
        const user = findById<DbUser>("users", item.userId);
        return {
            ...item,
            completedPhotos: parseJson(item.completedPhotos, []),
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
