import { getDb, now, generateId } from "~/server/utils/db";
import { getCurrentUser } from "~/server/utils/jwt";
import { getRequestIP } from "h3";

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, "id");

    if (!id) {
        throw createError({
            statusCode: 400,
            message: "缺少评论ID"
        });
    }

    const db = getDb();

    // 检查评论是否存在
    const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(id);
    if (!comment) {
        throw createError({
            statusCode: 404,
            message: "评论不存在"
        });
    }

    const user = getCurrentUser(event);
    const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 检查是否已点赞：登录用户用 userId，访客用 IP（使用统一 likes 表）
    let existingLike;
    if (user?.userId) {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'comment' AND targetId = ? AND userId = ?")
            .get(id, user.userId);
    } else {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'comment' AND targetId = ? AND ip = ? AND userId IS NULL")
            .get(id, ip);
    }

    if (existingLike) {
        throw createError({
            statusCode: 400,
            message: "你已经点过赞了"
        });
    }

    // 添加点赞记录（使用统一 likes 表）
    db.prepare(
        "INSERT INTO likes (id, targetType, targetId, userId, ip, createdAt) VALUES (?, 'comment', ?, ?, ?, ?)"
    ).run(generateId(), id, user?.userId || null, user?.userId ? null : ip, now());

    // 更新评论点赞数
    const newLikes = (db.prepare(
        "SELECT COUNT(*) as count FROM likes WHERE targetType = 'comment' AND targetId = ?"
    ).get(id) as { count: number }).count;
    
    db.prepare("UPDATE comments SET likes = ? WHERE id = ?").run(newLikes, id);

    return {
        success: true,
        message: "点赞成功"
    };
});
