import { getDb, findAll, findById } from "~/server/utils/db";
import { success, requireAuth } from "~/server/utils/response";

interface DbMood {
    id: string;
    type: string;
    content: string;
    image: string | null;
    userId: string;
    createdAt: string;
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
    const userId = query.userId as string | undefined;

    const db = getDb();

    let moods: DbMood[];
    if (userId) {
        moods = db
            .prepare(
                "SELECT * FROM moods WHERE userId = ? ORDER BY createdAt DESC"
            )
            .all(userId) as DbMood[];
    } else {
        moods = db
            .prepare("SELECT * FROM moods ORDER BY createdAt DESC")
            .all() as DbMood[];
    }

    // 附加用户信息
    const result = moods.map((mood) => {
        const user = findById<DbUser>("users", mood.userId);
        return {
            ...mood,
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
