import { getDb, findById, generateId, now } from "~/server/utils/db";
import { success, error } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";
import { getRequestIP } from "h3";

interface DbDiary {
    id: string;
    likeCount: number;
}

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const diary = findById<DbDiary>("diaries", id);
    if (!diary) {
        return error("NOT_FOUND", "日记不存在", 404);
    }

    const user = getCurrentUser(event);
    const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";
    const db = getDb();

    // 检查是否已点赞：登录用户用 userId，访客用 IP（使用统一 likes 表）
    let existingLike;
    if (user?.userId) {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'diary' AND targetId = ? AND userId = ?")
            .get(id, user.userId);
    } else {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = 'diary' AND targetId = ? AND ip = ? AND userId IS NULL")
            .get(id, ip);
    }

    if (existingLike) {
        return error("ALREADY_LIKED", "你已经点过赞了", 400);
    }

    // 记录点赞（使用统一 likes 表）
    db.prepare(
        "INSERT INTO likes (id, targetType, targetId, userId, ip, createdAt) VALUES (?, 'diary', ?, ?, ?, ?)"
    ).run(generateId(), id, user?.userId || null, user?.userId ? null : ip, now());

    // 更新点赞数
    const newLikeCount = (db.prepare(
        "SELECT COUNT(*) as count FROM likes WHERE targetType = 'diary' AND targetId = ?"
    ).get(id) as { count: number }).count;
    
    db.prepare("UPDATE diaries SET likeCount = ?, updatedAt = ? WHERE id = ?").run(
        newLikeCount,
        now(),
        id
    );

    return success({ likeCount: newLikeCount }, "点赞成功");
});
