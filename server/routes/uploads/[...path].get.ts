import { createReadStream, existsSync, statSync } from "fs";
import { join, extname } from "path";
import { sendStream, setHeader, createError } from "h3";

/**
 * 用户上传文件服务路由
 * 
 * 服务 uploads 目录下的文件（用户上传的壁纸、贴纸等）
 * 内置资源（public 目录）由 Nitro 静态文件服务处理
 */
export default defineEventHandler(async (event) => {
    const path = event.context.params?.path;
    
    if (!path) {
        throw createError({
            statusCode: 400,
            statusMessage: "Bad Request",
            message: "缺少文件路径"
        });
    }

    // 构建文件路径
    const uploadsDir = join(process.cwd(), "uploads");
    const filePath = join(uploadsDir, path);

    // 安全检查：防止目录遍历攻击
    if (!filePath.startsWith(uploadsDir)) {
        throw createError({
            statusCode: 403,
            statusMessage: "Forbidden",
            message: "非法的文件路径"
        });
    }

    // 检查文件是否存在
    if (!existsSync(filePath)) {
        throw createError({
            statusCode: 404,
            statusMessage: "Not Found",
            message: "文件不存在"
        });
    }

    // 获取文件信息
    const stat = statSync(filePath);
    if (!stat.isFile()) {
        throw createError({
            statusCode: 404,
            statusMessage: "Not Found",
            message: "请求的路径不是文件"
        });
    }

    // 设置 Content-Type
    const ext = extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".gif": "image/gif",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
        ".bmp": "image/bmp",
        ".mp4": "video/mp4",
        ".webm": "video/webm",
        ".pdf": "application/pdf"
    };
    
    const contentType = mimeTypes[ext] || "application/octet-stream";
    setHeader(event, "Content-Type", contentType);
    setHeader(event, "Content-Length", stat.size);
    
    // 设置缓存头（用户上传的文件可以长期缓存）
    setHeader(event, "Cache-Control", "public, max-age=31536000, immutable");
    
    // 返回文件流
    const stream = createReadStream(filePath);
    return sendStream(event, stream);
});
