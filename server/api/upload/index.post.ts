import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { success, error, requireAuth } from "~/server/utils/response";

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
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!file.type || !allowedTypes.includes(file.type)) {
        return error(
            "INVALID_FILE_TYPE",
            "只支持 JPG、PNG、GIF、WebP 格式",
            400
        );
    }

    // 检查文件大小 (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.data.length > maxSize) {
        return error("FILE_TOO_LARGE", "文件大小不能超过 10MB", 400);
    }

    // 生成文件名
    const ext = file.filename?.split(".").pop() || "jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    // 按年月分目录
    const now = new Date();
    const subDir = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;

    // 确保目录存在
    const uploadDir = join(process.cwd(), "uploads", subDir);
    if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
    }

    // 保存文件
    const filePath = join(uploadDir, filename);
    await writeFile(filePath, file.data);

    // 返回访问 URL
    const url = `/uploads/${subDir}/${filename}`;

    return success(
        {
            url,
            filename,
            size: file.data.length,
            type: file.type
        },
        "上传成功"
    );
});
