import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbAlbum {
    id: string;
    name: string;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const albumId = getRouterParam(event, "id");

    if (!albumId) {
        return error("INVALID_PARAMS", "相册ID不能为空", 400);
    }

    const db = getDb();
    const album = findById<DbAlbum>("albums", albumId);

    if (!album) {
        return error("NOT_FOUND", "相册不存在", 404);
    }

    // 将该相册下的照片移到未分类
    db.prepare("UPDATE photos SET albumId = NULL WHERE albumId = ?").run(
        albumId
    );

    // 删除相册
    db.prepare("DELETE FROM albums WHERE id = ?").run(albumId);

    return success(null, "删除成功");
});
