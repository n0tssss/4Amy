import { getDb, generateId, now, findById } from "~/server/utils/db";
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
        const rateLimit = checkRateLimit(event, "guest_reply", {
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

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const body = await readBody(event);
    const { content, nickname, qq, replyToId } = body;

    if (!content?.trim()) {
        return error("INVALID_PARAMS", "请输入回复内容", 400);
    }

    // 非登录用户必须填写昵称
    if (!user && !nickname?.trim()) {
        return error("INVALID_PARAMS", "请输入昵称", 400);
    }

    // 访客昵称不能使用主人昵称
    if (!user && FORBIDDEN_NICKNAMES.includes(nickname?.trim())) {
        return error("INVALID_PARAMS", "该昵称已被占用，请换一个吧~", 400);
    }

    const message = findById("messages", id);

    if (!message) {
        return error("NOT_FOUND", "留言不存在", 404);
    }

    // 如果是回复某个回复，获取被回复者的昵称
    let replyToNickname: string | null = null;
    if (replyToId) {
        const targetReply = findById<{
            id: string;
            userId: string | null;
            nickname: string | null;
        }>("replies", replyToId);
        if (targetReply) {
            if (targetReply.userId) {
                const targetUser = findById<DbUser>("users", targetReply.userId);
                replyToNickname = targetUser?.nickname || null;
            } else {
                replyToNickname = targetReply.nickname || "访客";
            }
        }
    }

    const db = getDb();
    const replyId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO replies (id, content, messageId, userId, nickname, qq, likes, replyToId, replyToNickname, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
  `
    ).run(
        replyId,
        content.trim(),
        id,
        user?.userId || null,
        nickname?.trim() || null,
        qq?.trim() || null,
        replyToId || null,
        replyToNickname,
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
                avatar: dbUser.avatar,
                isGuest: false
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
            id: replyId,
            content: content.trim(),
            messageId: id,
            userId: user?.userId || null,
            nickname: nickname?.trim() || null,
            qq: qq?.trim() || null,
            likes: 0,
            isLiked: false,
            replyToId: replyToId || null,
            replyToNickname,
            createdAt: timestamp,
            user: userInfo
        },
        "回复成功"
    );
});
