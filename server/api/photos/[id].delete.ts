import { findById, remove } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";
import { deleteUploadedFile } from "~/server/utils/file";

interface DbPhoto {
    id: string;
    url: string;
    thumbnail: string | null;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const photo = findById<DbPhoto>("photos", id);

    if (!photo) {
        return error("NOT_FOUND", "照片不存在", 404);
    }

    // 删除数据库记录
    remove("photos", id);

    // 删除对应的图片文件
    deleteUploadedFile(photo.url);
    if (photo.thumbnail) {
        deleteUploadedFile(photo.thumbnail);
    }

    return success(null, "删除成功");
});
