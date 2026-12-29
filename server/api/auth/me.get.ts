import { findById } from "~/server/utils/db";
import { getCurrentUser } from "~/server/utils/jwt";
import { success } from "~/server/utils/response";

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

    // A session probe is part of normal anonymous page loading; a missing or
    // stale session is not an HTTP error and should not log 401s in DevTools.
    if (!payload) return success(null);

    const user = findById<DbUser>("users", payload.userId);

    if (!user) return success(null);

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
