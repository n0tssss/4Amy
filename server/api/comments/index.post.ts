import { getDb, now } from "~/server/utils/db";
import { v4 as uuidv4 } from "uuid";
import { getGuestAvatar } from "~/server/utils/avatar";
import { getCurrentUser } from "~/server/utils/jwt";

// 禁止使用的昵称列表（网站主人昵称）
const FORBIDDEN_NICKNAMES = ["小金毛", "小白"];

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { targetType, targetId, parentId, replyToId, content, nickname, qq } = body;

    if (!targetType || !targetId || !content?.trim()) {
        throw createError({
            statusCode: 400,
            message: "缺少必要参数"
        });
    }

    // 验证 targetType
    if (!["diary", "message", "photo"].includes(targetType)) {
        throw createError({
            statusCode: 400,
            message: "无效的评论类型"
        });
    }

    const db = getDb();
    const user = getCurrentUser(event);

    // 访客需要昵称
    if (!user && !nickname?.trim()) {
        throw createError({
            statusCode: 400,
            message: "访客需要填写昵称"
        });
    }

    // 访客昵称不能使用主人昵称
    if (!user && FORBIDDEN_NICKNAMES.includes(nickname?.trim())) {
        throw createError({
            statusCode: 400,
            message: "该昵称已被占用，请换一个吧~"
        });
    }

    const id = uuidv4();
    const timestamp = now();

    // 如果是登录用户，获取完整用户信息
    let userInfo = null;
    if (user) {
        const db2 = getDb();
        userInfo = db2.prepare("SELECT id, nickname, avatar, accountId FROM users WHERE id = ?").get(user.userId) as any;
    }

    // 处理回复逻辑：
    // - parentId: 始终指向顶层评论（用于构建两层树）
    // - replyToId: 指向被回复的评论（可能是顶层或子评论）
    let actualParentId = parentId || null;
    let replyToNickname: string | null = null;

    // 如果指定了 replyToId，获取被回复者的昵称
    if (replyToId) {
        const targetComment = db.prepare(`
            SELECT c.*, u.nickname as userNickname 
            FROM comments c 
            LEFT JOIN users u ON c.userId = u.id 
            WHERE c.id = ?
        `).get(replyToId) as any;

        if (targetComment) {
            // 获取被回复者昵称
            replyToNickname = targetComment.userNickname || targetComment.nickname || "访客";

            // 如果被回复的评论有 parentId，说明它是子评论，使用它的 parentId 作为顶层
            // 如果被回复的评论没有 parentId，说明它就是顶层评论，使用它的 id 作为 parentId
            if (targetComment.parentId) {
                actualParentId = targetComment.parentId;
            } else {
                actualParentId = targetComment.id;
            }
        }
    }

    db.prepare(
        `
        INSERT INTO comments (id, targetType, targetId, parentId, replyToId, replyToNickname, content, userId, nickname, qq, likes, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    `
    ).run(
        id,
        targetType,
        targetId,
        actualParentId,
        replyToId || null,
        replyToNickname,
        content.trim(),
        user?.userId || null,
        user ? null : nickname.trim(),
        user ? null : qq || null,
        timestamp
    );

    // 获取创建的评论
    const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(id) as Record<string, any>;

    return {
        success: true,
        data: {
            ...comment,
            replyToId: replyToId || null,
            replyToNickname,
            user: userInfo
                ? {
                      id: userInfo.id,
                      nickname: userInfo.nickname,
                      avatar: userInfo.avatar,
                      accountId: userInfo.accountId
                  }
                : {
                      nickname: nickname.trim(),
                      avatar: getGuestAvatar(qq),
                      isGuest: true
                  },
            replies: [],
            isLiked: false
        }
    };
});
