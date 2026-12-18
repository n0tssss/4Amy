import { getDb, findById, generateId, now } from "~/server/utils/db";
import { success, error } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";
import { getRequestIP } from "h3";

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const db = getDb();

    // 检查回复是否存在
    const reply = findById<{ id: string; likes: number }>("replies", id);
    if (!reply) {
        return error("NOT_FOUND", "回复不存在", 404);
    }

    const user = getCurrentUser(event);
    const clientIp = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 检查是否已点赞：登录用户用 userId，访客用 IP（使用统一 likes 表）
    let existingLike;
    if (user?.userId) {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'reply' AND targetId = ? AND userId = ?")
            .get(id, user.userId);
    } else {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'reply' AND targetId = ? AND ip = ? AND userId IS NULL")
            .get(id, clientIp);
    }

    if (existingLike) {
        return error("ALREADY_LIKED", "你已经点过赞了", 400);
    }

    // 添加点赞记录（使用统一 likes 表）
    db.prepare(
        "INSERT INTO likes (id, targetType, targetId, userId, ip, createdAt) VALUES (?, 'reply', ?, ?, ?, ?)"
    ).run(generateId(), id, user?.userId || null, user?.userId ? null : clientIp, now());

    // 更新回复点赞数
    const newLikes = (db.prepare(
        "SELECT COUNT(*) as count FROM likes WHERE targetType = 'reply' AND targetId = ?"
    ).get(id) as { count: number }).count;
    
    db.prepare("UPDATE replies SET likes = ? WHERE id = ?").run(newLikes, id);

    return success(
        {
            likes: newLikes
        },
        "点赞成功"
    );
});
