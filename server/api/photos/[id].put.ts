import { getDb, findById, now, toJson, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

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
    // EXIF 字段
    cameraMake: string | null;
    cameraModel: string | null;
    lensModel: string | null;
    aperture: number | null;
    shutterSpeed: string | null;
    iso: number | null;
    focalLength: string | null;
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

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const photoId = getRouterParam(event, "id");
    const body = await readBody(event);

    if (!photoId) {
        return error("INVALID_PARAMS", "照片ID不能为空", 400);
    }

    const db = getDb();
    const photo = findById<DbPhoto>("photos", photoId);

    if (!photo) {
        return error("NOT_FOUND", "照片不存在", 404);
    }

    const { caption, albumId, takenAt, location, tags } = body;
    const timestamp = now();

    db.prepare(
        `
    UPDATE photos SET 
      caption = ?,
      albumId = ?,
      takenAt = ?,
      location = ?,
      tags = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        caption?.trim() ?? photo.caption,
        albumId ?? photo.albumId,
        takenAt ?? photo.takenAt,
        location?.trim() ?? photo.location,
        tags ? toJson(tags) : photo.tags,
        timestamp,
        photoId
    );

    const updated = findById<DbPhoto>("photos", photoId)!;
    const user = findById<DbUser>("users", updated.userId);

    return success(
        {
            ...updated,
            tags: parseJson(updated.tags, []),
            user: user
                ? {
                      id: user.id,
                      accountId: user.accountId,
                      username: user.username,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null
        },
        "更新成功"
    );
});
