import { writeFile, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { promisify } from "util";
import { success, error, requireAuth } from "~/server/utils/response";

const writeFileAsync = promisify(writeFile);

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const formData = await readMultipartFormData(event);
    if (!formData || formData.length === 0) {
        return error("INVALID_PARAMS", "请选择文件", 400);
    }

    const file = formData.find((f) => f.name === "file");

    if (!file || !file.data) {
        return error("INVALID_PARAMS", "无效的文件", 400);
    }

    // 检查文件类型
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!file.type || !allowedTypes.includes(file.type)) {
        return error("INVALID_FILE_TYPE", "只支持 JPG、PNG、WebP 格式", 400);
    }

    // 检查文件大小 (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.data.length > maxSize) {
        return error("FILE_TOO_LARGE", "文件大小不能超过 10MB", 400);
    }

    // 用户上传的壁纸放在 uploads，public/wallpaper 保留给内置壁纸
    const wallpaperPath = join(process.cwd(), "uploads", "wallpaper");
    const urlPrefix = "/uploads/wallpaper";
    
    if (!existsSync(wallpaperPath)) {
        mkdirSync(wallpaperPath, { recursive: true });
    }

    // 生成随机文件名
    const ext =
        file.type === "image/png"
            ? "png"
            : file.type === "image/webp"
              ? "webp"
              : "jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filePath = join(wallpaperPath, filename);

    // 保存文件
    await writeFileAsync(filePath, file.data);

    const url = `${urlPrefix}/${filename}`;

    return success(
        {
            path: url,
            size: file.data.length
        },
        "上传成功"
    );
});
