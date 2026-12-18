import { getDb, findById, now } from "~/server/utils/db";
import { success, error } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";
import { getRequestIP } from "h3";
import { getGuestAvatar } from "~/server/utils/avatar";

interface DbDiary {
    id: string;
    title: string;
    content: string;
    summary: string | null;
    coverImage: string | null;
    categoryId: string | null;
    isPublic: number;
    isPinned: number;
    viewCount: number;
    likeCount: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

interface DbUser {
    id: string;
    accountId: string;
    nickname: string;
    avatar: string | null;
}

interface DbCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
}

interface DbComment {
    id: string;
    targetType: string;
    targetId: string;
    content: string;
    parentId: string | null;
    replyToId: string | null;
    replyToNickname: string | null;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    likes: number;
    createdAt: string;
}

// 获取随机 GIF 头像
function getRandomGifAvatar(seed: string): string {
    const gifs = [
        "/maltese/xiaojinmao/小金毛开心.gif",
        "/maltese/xiaojinmao/小金毛开心2.gif",
        "/maltese/xiaobai/小白开心2.gif",
        "/maltese/xiaojinmao/小金毛嘿嘿.gif",
        "/maltese/xiaobai/小白比耶.gif"
    ];
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash << 5) - hash + seed.charCodeAt(i);
        hash = hash & hash;
    }
    return gifs[Math.abs(hash) % gifs.length];
}

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, "id");
    const user = getCurrentUser(event);
    const clientIp = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const db = getDb();
    const diary = findById<DbDiary>("diaries", id);

    if (!diary) {
        return error("NOT_FOUND", "日记不存在", 404);
    }

    // 私密日记只有作者可以查看
    if (!diary.isPublic && (!user || user.userId !== diary.userId)) {
        return error("FORBIDDEN", "无权查看此日记", 403);
    }

    // 增加浏览次数
    db.prepare("UPDATE diaries SET viewCount = viewCount + 1 WHERE id = ?").run(id);

    // 获取作者信息
    const diaryUser = findById<DbUser>("users", diary.userId);

    // 获取分类信息
    let category = null;
    if (diary.categoryId) {
        category = findById<DbCategory>("diary_categories", diary.categoryId);
    }

    // 检查当前用户/IP 是否已点赞（使用统一 likes 表）
    let existingLike;
    if (user?.userId) {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'diary' AND targetId = ? AND userId = ?")
            .get(id, user.userId);
    } else {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'diary' AND targetId = ? AND ip = ? AND userId IS NULL")
            .get(id, clientIp);
    }

    // 获取评论（从 comments 表，构建树形结构）
    const comments = db
        .prepare("SELECT * FROM comments WHERE targetType = 'diary' AND targetId = ? ORDER BY createdAt ASC")
        .all(id) as DbComment[];

    // 检查当前用户/IP 已点赞的评论（使用统一 likes 表）
    let likedCommentIds = new Set<string>();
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
                .all(clientIp, ...comments.map((c) => c.id)) as { targetId: string }[];
        }
        likedCommentIds = new Set(likedComments.map((l) => l.targetId));
    }

    // 处理评论数据
    const commentsWithUser = comments.map((comment) => {
        let userInfo = null;
        if (comment.userId) {
            const commentUser = findById<DbUser>("users", comment.userId);
            if (commentUser) {
                userInfo = {
                    id: commentUser.id,
                    accountId: commentUser.accountId,
                    nickname: commentUser.nickname,
                    avatar: commentUser.avatar,
                    isGuest: false
                };
            }
        } else {
            userInfo = {
                id: null,
                accountId: null,
                nickname: comment.nickname || "访客",
                avatar: comment.qq
                    ? getGuestAvatar(comment.qq) || getRandomGifAvatar(comment.id)
                    : getRandomGifAvatar(comment.id),
                isGuest: true
            };
        }

        return {
            ...comment,
            isLiked: likedCommentIds.has(comment.id),
            user: userInfo
        };
    });

    // 构建评论树
    const rootComments: any[] = [];
    const commentMap = new Map<string, any>();

    commentsWithUser.forEach((comment) => {
        commentMap.set(comment.id, { ...comment, replies: [] });
    });

    commentsWithUser.forEach((comment) => {
        const node = commentMap.get(comment.id);
        if (comment.parentId && commentMap.has(comment.parentId)) {
            commentMap.get(comment.parentId).replies.push(node);
        } else {
            rootComments.push(node);
        }
    });

    return success({
        ...diary,
        isPublic: !!diary.isPublic,
        isPinned: !!diary.isPinned,
        viewCount: diary.viewCount + 1,
        isLiked: !!existingLike,
        user: diaryUser
            ? {
                  id: diaryUser.id,
                  accountId: diaryUser.accountId,
                  nickname: diaryUser.nickname,
                  avatar: diaryUser.avatar
              }
            : null,
        category: category
            ? {
                  id: category.id,
                  name: category.name,
                  icon: category.icon,
                  color: category.color
              }
            : null,
        comments: rootComments
    });
});
