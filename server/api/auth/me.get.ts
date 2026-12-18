import { findById } from "~/server/utils/db";
import { getCurrentUser } from "~/server/utils/jwt";
import { success, error } from "~/server/utils/response";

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
    const payload = getCurrentUser(event);

    if (!payload) {
        return error("UNAUTHORIZED", "请先登录", 401);
    }

    const user = findById<DbUser>("users", payload.userId);

    if (!user) {
        return error("USER_NOT_FOUND", "用户不存在", 404);
    }

    return success({
        id: user.id,
        accountId: user.accountId,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    });
});
