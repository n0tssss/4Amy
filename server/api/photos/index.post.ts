import { getDb, generateId, now, findById, toJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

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
    const user = requireAuth(event);
    const body = await readBody(event);

    const { 
        url, thumbnail, caption, album, albumId, takenAt, location, tags,
        // EXIF 字段
        cameraMake, cameraModel, lensModel, aperture, shutterSpeed, iso, focalLength
    } = body;

    if (!url) {
        return error("INVALID_PARAMS", "请上传图片", 400);
    }

    const db = getDb();
    const photoId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO photos (id, url, thumbnail, caption, takenAt, location, tags, album, albumId, 
      cameraMake, cameraModel, lensModel, aperture, shutterSpeed, iso, focalLength,
      userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        photoId,
        url,
        thumbnail || null,
        caption?.trim() || null,
        takenAt || null,
        location?.trim() || null,
        toJson(tags || []),
        album || null,
        albumId || null,
        cameraMake || null,
        cameraModel || null,
        lensModel || null,
        aperture || null,
        shutterSpeed || null,
        iso || null,
        focalLength || null,
        user.userId,
        timestamp,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);
    const albumInfo = albumId ? findById<DbAlbum>("albums", albumId) : null;

    return success(
        {
            id: photoId,
            url,
            thumbnail: thumbnail || null,
            caption: caption?.trim() || null,
            takenAt: takenAt || null,
            location: location?.trim() || null,
            tags: tags || [],
            album: album || null,
            albumId: albumId || null,
            // EXIF 信息
            cameraMake: cameraMake || null,
            cameraModel: cameraModel || null,
            lensModel: lensModel || null,
            aperture: aperture || null,
            shutterSpeed: shutterSpeed || null,
            iso: iso || null,
            focalLength: focalLength || null,
            albumInfo: albumInfo
                ? {
                      id: albumInfo.id,
                      name: albumInfo.name,
                      icon: albumInfo.icon
                  }
                : null,
            userId: user.userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            user: dbUser
                ? {
                      id: dbUser.id,
                      accountId: dbUser.accountId,
                      username: dbUser.username,
                      nickname: dbUser.nickname,
                      avatar: dbUser.avatar
                  }
                : null
        },
        "上传成功"
    );
});
