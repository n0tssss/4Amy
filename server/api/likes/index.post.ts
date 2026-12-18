import { getDb, generateId, now } from "~/server/utils/db";
import { success, error } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";
import { getRequestIP } from "h3";

// 支持的点赞目标类型
const VALID_TARGET_TYPES = ["message", "diary", "comment", "reply", "photo"];

// 目标类型对应的表名和字段（用于更新计数）
const TARGET_CONFIG: Record<string, { table: string; countField: string }> = {
    message: { table: "messages", countField: "likes" },
    diary: { table: "diaries", countField: "likeCount" },
    comment: { table: "comments", countField: "likes" },
    reply: { table: "replies", countField: "likes" },
    photo: { table: "photos", countField: "likeCount" }
};

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { targetType, targetId } = body;

    // 验证参数
    if (!targetType || !targetId) {
        return error("INVALID_PARAMS", "缺少 targetType 或 targetId", 400);
    }

    if (!VALID_TARGET_TYPES.includes(targetType)) {
        return error("INVALID_TARGET_TYPE", "无效的点赞类型", 400);
    }

    const db = getDb();
    const user = getCurrentUser(event);
    const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 检查目标是否存在
    const config = TARGET_CONFIG[targetType];
    const target = db.prepare(`SELECT id FROM ${config.table} WHERE id = ?`).get(targetId);
    if (!target) {
        return error("NOT_FOUND", "目标不存在", 404);
    }

    // 检查是否已点赞：登录用户用 userId，访客用 IP
    let existingLike;
    if (user?.userId) {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = ? AND targetId = ? AND userId = ?")
            .get(targetType, targetId, user.userId);
    } else {
        existingLike = db
            .prepare("SELECT * FROM likes WHERE targetType = ? AND targetId = ? AND ip = ? AND userId IS NULL")
            .get(targetType, targetId, ip);
    }

    if (existingLike) {
        return error("ALREADY_LIKED", "你已经点过赞了", 400);
    }

    // 记录点赞
    db.prepare(
        "INSERT INTO likes (id, targetType, targetId, userId, ip, createdAt) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
        generateId(),
        targetType,
        targetId,
        user?.userId || null,
        user?.userId ? null : ip,
        now()
    );

    // 更新目标的点赞计数
    const newLikeCount = (db.prepare(
        `SELECT COUNT(*) as count FROM likes WHERE targetType = ? AND targetId = ?`
    ).get(targetType, targetId) as { count: number }).count;

    db.prepare(
        `UPDATE ${config.table} SET ${config.countField} = ?, updatedAt = ? WHERE id = ?`
    ).run(newLikeCount, now(), targetId);

    return success({ likeCount: newLikeCount }, "点赞成功");
});
