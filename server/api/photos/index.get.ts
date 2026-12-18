import { getDb, findById, parseJson } from "~/server/utils/db";
import { success } from "~/server/utils/response";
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
    album: string | null;
    albumId: string | null;
    likeCount: number;
    commentCount: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
}

interface DbAlbum {
    id: string;
    name: string;
    icon: string;
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const albumId = query.albumId as string | undefined;
    const album = query.album as string | undefined; // 兼容旧的分类筛选

    const db = getDb();

    let photos: DbPhoto[];
    if (albumId) {
        if (albumId === "uncategorized") {
            // 未分类的照片
            photos = db
                .prepare(
                    "SELECT * FROM photos WHERE albumId IS NULL ORDER BY COALESCE(takenAt, createdAt) DESC"
                )
                .all() as DbPhoto[];
        } else {
            photos = db
                .prepare(
                    "SELECT * FROM photos WHERE albumId = ? ORDER BY COALESCE(takenAt, createdAt) DESC"
                )
                .all(albumId) as DbPhoto[];
        }
    } else if (album) {
        // 兼容旧的分类筛选
        photos = db
            .prepare(
                "SELECT * FROM photos WHERE album = ? ORDER BY COALESCE(takenAt, createdAt) DESC"
            )
            .all(album) as DbPhoto[];
    } else {
        photos = db
            .prepare(
                "SELECT * FROM photos ORDER BY COALESCE(takenAt, createdAt) DESC"
            )
            .all() as DbPhoto[];
    }

    const user = getCurrentUser(event);
    const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 获取所有照片的点赞状态
    const photoIds = photos.map(p => p.id);
    let likedPhotoIds = new Set<string>();
    
    if (photoIds.length > 0) {
        if (user?.userId) {
            const likedPhotos = db.prepare(
                `SELECT targetId FROM likes WHERE targetType = 'photo' AND userId = ? AND targetId IN (${photoIds.map(() => "?").join(",")})`
            ).all(user.userId, ...photoIds) as { targetId: string }[];
            likedPhotoIds = new Set(likedPhotos.map(l => l.targetId));
        } else {
            const likedPhotos = db.prepare(
                `SELECT targetId FROM likes WHERE targetType = 'photo' AND ip = ? AND userId IS NULL AND targetId IN (${photoIds.map(() => "?").join(",")})`
            ).all(ip, ...photoIds) as { targetId: string }[];
            likedPhotoIds = new Set(likedPhotos.map(l => l.targetId));
        }
    }

    const result = photos.map((photo) => {
        const photoUser = findById<DbUser>("users", photo.userId);
        const albumInfo = photo.albumId
            ? findById<DbAlbum>("albums", photo.albumId)
            : null;

        return {
            ...photo,
            tags: parseJson(photo.tags, []),
            likeCount: photo.likeCount || 0,
            commentCount: photo.commentCount || 0,
            isLiked: likedPhotoIds.has(photo.id),
            albumInfo: albumInfo
                ? {
                      id: albumInfo.id,
                      name: albumInfo.name,
                      icon: albumInfo.icon
                  }
                : null,
            user: photoUser
                ? {
                      id: photoUser.id,
                      accountId: photoUser.accountId,
                      username: photoUser.username,
                      nickname: photoUser.nickname,
                      avatar: photoUser.avatar
                  }
                : null
        };
    });

    return success(result);
});
