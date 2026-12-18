import { getDb, findById } from "~/server/utils/db";
import { success, error } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";
import { getRequestIP } from "h3";

interface DbPhoto {
    id: string;
    url: string;
    thumbnail: string | null;
    caption: string | null;
    takenAt: string | null;
    location: string | null;
    tags: string;
    albumId: string | null;
    likeCount: number;
    commentCount: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
    // EXIF
    cameraMake: string | null;
    cameraModel: string | null;
    lensModel: string | null;
    aperture: number | null;
    shutterSpeed: string | null;
    iso: number | null;
    focalLength: string | null;
}

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const photo = findById<DbPhoto>("photos", id);
    if (!photo) {
        return error("NOT_FOUND", "照片不存在", 404);
    }

    const db = getDb();
    const user = getCurrentUser(event);
    const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 检查当前用户是否已点赞
    let isLiked = false;
    if (user?.userId) {
        const like = db
            .prepare("SELECT id FROM likes WHERE targetType = 'photo' AND targetId = ? AND userId = ?")
            .get(id, user.userId);
        isLiked = !!like;
    } else {
        const like = db
            .prepare("SELECT id FROM likes WHERE targetType = 'photo' AND targetId = ? AND ip = ? AND userId IS NULL")
            .get(id, ip);
        isLiked = !!like;
    }

    // 获取评论数
    const commentCount = (db.prepare(
        "SELECT COUNT(*) as count FROM comments WHERE targetType = 'photo' AND targetId = ?"
    ).get(id) as { count: number }).count;

    // 获取用户信息
    const photoUser = db.prepare("SELECT id, nickname, avatar FROM users WHERE id = ?").get(photo.userId) as any;

    // 获取相册信息
    let albumInfo = null;
    if (photo.albumId) {
        albumInfo = db.prepare("SELECT id, name, icon FROM albums WHERE id = ?").get(photo.albumId);
    }

    return success({
        ...photo,
        likeCount: photo.likeCount || 0,
        commentCount,
        isLiked,
        user: photoUser,
        albumInfo
    });
});
