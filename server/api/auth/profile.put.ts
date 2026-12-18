import { getDb, findById, findOne, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
    password: string;
    createdAt: string;
    updatedAt: string;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody(event);

    const { username, nickname, avatar } = body;

    const dbUser = findById<DbUser>("users", user.userId);

    if (!dbUser) {
        return error("USER_NOT_FOUND", "用户不存在", 404);
    }

    const db = getDb();

    // 如果修改用户名，检查是否重复
    if (username && username !== dbUser.username) {
        const existing = findOne<DbUser>("users", "username = ? AND id != ?", [
            username,
            user.userId
        ]);
        if (existing) {
            return error("USERNAME_EXISTS", "用户名已被使用", 400);
        }
    }

    // 更新用户信息
    db.prepare(
        `
    UPDATE users SET 
      username = ?,
      nickname = ?,
      avatar = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        username?.trim() || dbUser.username,
        nickname?.trim() || dbUser.nickname,
        avatar !== undefined ? avatar : dbUser.avatar,
        now(),
        user.userId
    );

    const updatedUser = findById<DbUser>("users", user.userId)!;

    return success(
        {
            id: updatedUser.id,
            accountId: updatedUser.accountId,
            username: updatedUser.username,
            nickname: updatedUser.nickname,
            avatar: updatedUser.avatar,
            createdAt: updatedUser.createdAt,
            updatedAt: updatedUser.updatedAt
        },
        "修改成功"
    );
});
