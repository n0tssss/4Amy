import { findById, remove, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";
import { deleteUploadedFile, deleteUploadedFiles } from "~/server/utils/file";

interface DbPlace {
    id: string;
    image: string | null;
    photos: string; // JSON 数组字符串
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const place = findById<DbPlace>("places", id);

    if (!place) {
        return error("NOT_FOUND", "地点不存在", 404);
    }

    // 删除数据库记录
    remove("places", id);

    // 删除对应的图片文件
    if (place.image) {
        deleteUploadedFile(place.image);
    }
    // 删除打卡照片
    const photos = parseJson<string[]>(place.photos, []);
    if (photos.length > 0) {
        deleteUploadedFiles(photos);
    }

    return success(null, "删除成功");
});
