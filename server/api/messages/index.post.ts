import { getDb, generateId, now, findById, toJson } from "~/server/utils/db";
import { success, error } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";
import { checkRateLimit } from "~/server/utils/rateLimit";
import { getGuestAvatar } from "~/server/utils/avatar";

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
}

// 禁止使用的昵称列表（网站主人昵称）
const FORBIDDEN_NICKNAMES = ["小金毛", "小白"];

export default defineEventHandler(async (event) => {
    const user = getCurrentUser(event);

    // 访客需要进行速率限制检查（1分钟内最多30条，超过则封禁1天）
    if (!user) {
        const rateLimit = checkRateLimit(event, "guest_message", {
            maxRequests: 30,
            windowSeconds: 60,
            banDurationSeconds: 24 * 60 * 60
        });

        if (!rateLimit.allowed) {
            return error(
                "RATE_LIMITED",
                rateLimit.message || "操作过于频繁，请稍后再试",
                429
            );
        }
    }

    const body = await readBody(event);

    const { content, images, isPrivate, nickname, qq } = body;

    if (!content?.trim()) {
        return error("INVALID_PARAMS", "请输入留言内容", 400);
    }

    // 非登录用户必须填写昵称
    if (!user && !nickname?.trim()) {
        return error("INVALID_PARAMS", "请输入昵称", 400);
    }

    // 访客昵称不能使用主人昵称
    if (!user && FORBIDDEN_NICKNAMES.includes(nickname?.trim())) {
        return error("INVALID_PARAMS", "该昵称已被占用，请换一个吧~", 400);
    }

    const db = getDb();
    const messageId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO messages (id, content, images, isPrivate, isPinned, likes, userId, nickname, qq, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        messageId,
        content.trim(),
        toJson(images || []),
        isPrivate ? 1 : 0,
        0,
        0,
        user?.userId || null,
        nickname?.trim() || null,
        qq?.trim() || null,
        timestamp,
        timestamp
    );

    // 构造用户信息
    let userInfo = null;
    if (user?.userId) {
        const dbUser = findById<DbUser>("users", user.userId);
        if (dbUser) {
            userInfo = {
                id: dbUser.id,
                accountId: dbUser.accountId,
                username: dbUser.username,
                nickname: dbUser.nickname,
                avatar: dbUser.avatar
            };
        }
    } else {
        // 访客用户（不填 QQ 则不显示头像）
        userInfo = {
            id: null,
            accountId: null,
            username: null,
            nickname: nickname?.trim() || "访客",
            avatar: getGuestAvatar(qq?.trim() || null),
            isGuest: true
        };
    }

    return success(
        {
            id: messageId,
            content: content.trim(),
            images: images || [],
            isPrivate: !!isPrivate,
            isPinned: false,
            likes: 0,
            userId: user?.userId || null,
            nickname: nickname?.trim() || null,
            qq: qq?.trim() || null,
            createdAt: timestamp,
            updatedAt: timestamp,
            user: userInfo,
            replies: []
        },
        "留言成功"
    );
});
