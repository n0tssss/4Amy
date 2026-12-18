import { getDb, findById } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";
import { getRequestIP } from "h3";
import { getGuestAvatar } from "~/server/utils/avatar";

interface DbMessage {
    id: string;
    content: string;
    images: string;
    isPrivate: number;
    isPinned: number;
    likes: number;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    createdAt: string;
    updatedAt: string;
}

interface DbReply {
    id: string;
    content: string;
    messageId: string;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    likes: number;
    replyToId: string | null;
    replyToNickname: string | null;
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
    const user = getCurrentUser(event);
    const db = getDb();

    // 获取客户端 IP（用于检查点赞状态）
    const clientIp = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 获取所有消息
    let messages = db
        .prepare(
            "SELECT * FROM messages ORDER BY isPinned DESC, createdAt DESC"
        )
        .all() as DbMessage[];

    // 过滤私密消息（只有发布者能看到）
    messages = messages.filter(
        (m) => !m.isPrivate || (user && m.userId === user.userId)
    );

    // 获取当前用户/IP 已点赞的留言 ID 列表（使用统一 likes 表）
    let likedMessageIds: Set<string>;
    if (user?.userId) {
        likedMessageIds = new Set(
            (
                db
                    .prepare("SELECT targetId FROM likes WHERE targetType = 'message' AND userId = ?")
                    .all(user.userId) as { targetId: string }[]
            ).map((row) => row.targetId)
        );
    } else {
        likedMessageIds = new Set(
            (
                db
                    .prepare("SELECT targetId FROM likes WHERE targetType = 'message' AND ip = ? AND userId IS NULL")
                    .all(clientIp) as { targetId: string }[]
            ).map((row) => row.targetId)
        );
    }

    const result = messages.map((message) => {
        let userInfo = null;

        if (message.userId) {
            // 注册用户的留言
            const msgUser = findById<DbUser>("users", message.userId);
            if (msgUser) {
                userInfo = {
                    id: msgUser.id,
                    accountId: msgUser.accountId,
                    username: msgUser.username,
                    nickname: msgUser.nickname,
                    avatar: msgUser.avatar,
                    isGuest: false
                };
            }
        } else {
            // 访客留言（不填 QQ 则不显示头像）
            userInfo = {
                id: null,
                accountId: null,
                username: null,
                nickname: message.nickname || "访客",
                avatar: getGuestAvatar(message.qq),
                isGuest: true
            };
        }

        // 获取回复
        const replies = db
            .prepare(
                "SELECT * FROM replies WHERE messageId = ? ORDER BY createdAt ASC"
            )
            .all(message.id) as DbReply[];

        // 获取当前用户/IP 已点赞的回复 ID 列表（使用统一 likes 表）
        let likedReplyIds = new Set<string>();
        if (replies.length > 0) {
            let likedReplies: { targetId: string }[];
            if (user?.userId) {
                likedReplies = db
                    .prepare(
                        `SELECT targetId FROM likes WHERE targetType = 'reply' AND userId = ? AND targetId IN (${replies.map(() => "?").join(",")})`
                    )
                    .all(user.userId, ...replies.map((r) => r.id)) as { targetId: string }[];
            } else {
                likedReplies = db
                    .prepare(
                        `SELECT targetId FROM likes WHERE targetType = 'reply' AND ip = ? AND userId IS NULL AND targetId IN (${replies.map(() => "?").join(",")})`
                    )
                    .all(clientIp, ...replies.map((r) => r.id)) as { targetId: string }[];
            }
            likedReplyIds = new Set(likedReplies.map((l) => l.targetId));
        }

        const repliesWithUser = replies.map((reply) => {
            let replyUserInfo = null;

            if (reply.userId) {
                // 注册用户的回复
                const replyUser = findById<DbUser>("users", reply.userId);
                if (replyUser) {
                    replyUserInfo = {
                        id: replyUser.id,
                        accountId: replyUser.accountId,
                        username: replyUser.username,
                        nickname: replyUser.nickname,
                        avatar: replyUser.avatar,
                        isGuest: false
                    };
                }
            } else {
                // 访客回复（不填 QQ 则不显示头像）
                replyUserInfo = {
                    id: null,
                    accountId: null,
                    username: null,
                    nickname: reply.nickname || "访客",
                    avatar: getGuestAvatar(reply.qq),
                    isGuest: true
                };
            }

            return {
                ...reply,
                isLiked: likedReplyIds.has(reply.id),
                user: replyUserInfo
            };
        });

        return {
            ...message,
            images: JSON.parse(message.images || "[]"),
            isPrivate: !!message.isPrivate,
            isPinned: !!message.isPinned,
            isLiked: likedMessageIds.has(message.id),
            user: userInfo,
            replies: repliesWithUser
        };
    });

    return success(result);
});
