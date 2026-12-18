import { getDb, now } from "~/server/utils/db";
import { getCurrentUser } from "~/server/utils/jwt";
import { getGuestAvatar } from "~/server/utils/avatar";

interface CommentRow {
    id: string;
    targetType: string;
    targetId: string;
    parentId: string | null;
    replyToId: string | null;
    replyToNickname: string | null;
    content: string;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    likes: number;
    createdAt: string;
    // joined user fields
    userNickname: string | null;
    userAvatar: string | null;
    accountId: string | null;
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const { targetType, targetId } = query;

    if (!targetType || !targetId) {
        throw createError({
            statusCode: 400,
            message: "缺少 targetType 或 targetId 参数"
        });
    }

    const db = getDb();
    const user = getCurrentUser(event);
    const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 获取评论列表（包含用户信息）
    const comments = db
        .prepare(
            `
            SELECT 
                c.*,
                u.nickname as userNickname,
                u.avatar as userAvatar,
                u.accountId
            FROM comments c
            LEFT JOIN users u ON c.userId = u.id
            WHERE c.targetType = ? AND c.targetId = ?
            ORDER BY c.createdAt ASC
        `
        )
        .all(targetType, targetId) as CommentRow[];

    // 检查当前用户/IP 是否已点赞（使用统一 likes 表）
    let likedSet = new Set<string>();
    if (comments.length > 0) {
        let likedComments: { targetId: string }[];
        if (user?.userId) {
            likedComments = db
                .prepare(
                    `SELECT targetId FROM likes WHERE targetType = 'comment' AND userId = ? AND targetId IN (${comments.map(() => "?").join(",")})`
                )
                .all(user.userId, ...comments.map((c) => c.id)) as { targetId: string }[];
        } else {
            likedComments = db
                .prepare(
                    `SELECT targetId FROM likes WHERE targetType = 'comment' AND ip = ? AND userId IS NULL AND targetId IN (${comments.map(() => "?").join(",")})`
                )
                .all(ip, ...comments.map((c) => c.id)) as { targetId: string }[];
        }
        likedSet = new Set(likedComments.map((l) => l.targetId));
    }

    // 构建评论树
    const rootComments: any[] = [];
    const commentMap = new Map<string, any>();

    comments.forEach((c) => {
        const comment = {
            id: c.id,
            targetType: c.targetType,
            targetId: c.targetId,
            parentId: c.parentId,
            replyToId: c.replyToId,
            replyToNickname: c.replyToNickname,
            content: c.content,
            likes: c.likes,
            isLiked: likedSet.has(c.id),
            createdAt: c.createdAt,
            user: c.userId
                ? {
                      id: c.userId,
                      nickname: c.userNickname,
                      avatar: c.userAvatar,
                      accountId: c.accountId
                  }
                : {
                      nickname: c.nickname || "访客",
                      avatar: getGuestAvatar(c.qq),
                      isGuest: true
                  },
            replies: []
        };

        commentMap.set(c.id, comment);

        if (!c.parentId) {
            rootComments.push(comment);
        }
    });

    // 将回复添加到父评论
    comments.forEach((c) => {
        if (c.parentId && commentMap.has(c.parentId)) {
            const parent = commentMap.get(c.parentId);
            const reply = commentMap.get(c.id);
            parent.replies.push(reply);
        }
    });

    return {
        success: true,
        data: rootComments
    };
});
