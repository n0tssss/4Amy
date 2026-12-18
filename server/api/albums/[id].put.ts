import { getDb, findById, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbAlbum {
    id: string;
    name: string;
    description: string | null;
    cover: string | null;
    icon: string;
    sortOrder: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const albumId = getRouterParam(event, "id");
    const body = await readBody(event);

    if (!albumId) {
        return error("INVALID_PARAMS", "相册ID不能为空", 400);
    }

    const db = getDb();
    const album = findById<DbAlbum>("albums", albumId);

    if (!album) {
        return error("NOT_FOUND", "相册不存在", 404);
    }

    const { name, description, icon, cover, sortOrder } = body;
    const timestamp = now();

    db.prepare(
        `
    UPDATE albums SET 
      name = COALESCE(?, name),
      description = ?,
      icon = COALESCE(?, icon),
      cover = ?,
      sortOrder = COALESCE(?, sortOrder),
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        name?.trim() || null,
        description?.trim() || null,
        icon || null,
        cover || null,
        sortOrder ?? null,
        timestamp,
        albumId
    );

    const updated = findById<DbAlbum>("albums", albumId);
    const photoCount = db
        .prepare("SELECT COUNT(*) as count FROM photos WHERE albumId = ?")
        .get(albumId) as { count: number };

    return success(
        {
            ...updated,
            photoCount: photoCount.count
        },
        "更新成功"
    );
});
