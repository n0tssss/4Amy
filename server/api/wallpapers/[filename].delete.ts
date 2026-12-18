import { unlinkSync, existsSync } from "fs";
import { join } from "path";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const filename = getRouterParam(event, "filename");
    if (!filename) {
        return error("INVALID_PARAMS", "无效的文件名", 400);
    }

    const decodedFilename = decodeURIComponent(filename);

    // 只能删除 uploads 目录下的用户上传壁纸
    const wallpaperPath = join(process.cwd(), "uploads", "wallpaper");

    const filePath = join(wallpaperPath, decodedFilename);

    // 安全检查：确保文件在允许的目录内
    if (!filePath.startsWith(wallpaperPath)) {
        return error("INVALID_PARAMS", "无效的文件路径", 400);
    }

    // 检查文件是否存在
    if (!existsSync(filePath)) {
        return error("NOT_FOUND", "壁纸不存在或为内置壁纸（不可删除）", 404);
    }

    // 删除文件
    try {
        unlinkSync(filePath);
        return success(null, "删除成功");
    } catch (e) {
        return error("DELETE_FAILED", "删除失败", 500);
    }
});
