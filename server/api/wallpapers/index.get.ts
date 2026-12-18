import { readdir } from "node:fs/promises";
import { join, extname } from "node:path";
import { existsSync } from "node:fs";
import { success, error } from "~/server/utils/response";

// 支持的图片格式
const SUPPORTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

// 递归读取目录下的所有图片
async function getAllImages(
    dir: string,
    urlPrefix: string,
    basePath: string = ""
): Promise<string[]> {
    const images: string[] = [];

    try {
        if (!existsSync(dir)) {
            return images;
        }

        const entries = await readdir(dir, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = join(dir, entry.name);
            const relativePath = basePath
                ? `${basePath}/${entry.name}`
                : entry.name;

            if (entry.isDirectory()) {
                // 递归进入子目录
                const subImages = await getAllImages(fullPath, urlPrefix, relativePath);
                images.push(...subImages);
            } else if (entry.isFile()) {
                const ext = extname(entry.name).toLowerCase();
                if (SUPPORTED_EXTENSIONS.includes(ext)) {
                    images.push(`${urlPrefix}/${relativePath}`);
                }
            }
        }
    } catch (e) {
        console.error("读取壁纸目录失败:", e);
    }

    return images;
}

export default defineEventHandler(async () => {
    try {
        const allImages: string[] = [];

        const builtinDir = join(process.cwd(), "public", "wallpaper");
        allImages.push(...await getAllImages(builtinDir, "/wallpaper"));

        const uploadsDir = join(process.cwd(), "uploads", "wallpaper");
        allImages.push(...await getAllImages(uploadsDir, "/uploads/wallpaper"));

        return success({
            wallpapers: allImages,
            total: allImages.length
        });
    } catch (e) {
        console.error("获取壁纸列表失败:", e);
        return error("WALLPAPER_LIST_FAILED", "获取壁纸列表失败");
    }
});
