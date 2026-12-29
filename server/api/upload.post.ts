import { existsSync, mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { v4 as uuid } from "uuid";
import { success, error, requireAuth } from "~/server/utils/response";

// 允许的分类目录
const ALLOWED_CATEGORIES = [
    "photos",
    "recipes",
    "messages",
    "places",
    "orders",
    "bucket",
    "common"
];

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const config = useRuntimeConfig();

    const form = await readMultipartFormData(event);
    if (!form || form.length === 0) {
        return error("INVALID_PARAMS", "请选择文件", 400);
    }

    const file = form.find((f) => f.name === "file");
    if (!file || !file.data) {
        return error("INVALID_PARAMS", "请选择文件", 400);
    }

    // 获取分类目录（可选）
    const categoryField = form.find((f) => f.name === "category");
    let category = categoryField?.data?.toString() || "common";

    // 验证分类
    if (!ALLOWED_CATEGORIES.includes(category)) {
        category = "common";
    }

    // 检查文件大小
    if (file.data.length > config.uploadMaxSize) {
        return error("FILE_TOO_LARGE", "文件过大", 400);
    }

    // 检查文件类型
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!file.type || !allowedTypes.includes(file.type)) {
        return error("INVALID_FILE_TYPE", "不支持的文件类型", 400);
    }

    const baseDir = join(process.cwd(), "uploads");
    const urlPrefix = "/uploads";
    // 对用户提供的图片扩展名白名单；由服务端响应类型与 nosniff 防止同域脚本执行。
    const imageExt = { "image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif", "image/webp": ".webp" }[file.type];
    
    if (!existsSync(baseDir)) {
        mkdirSync(baseDir, { recursive: true });
    }

    // 按分类和日期创建子目录
    const date = new Date();
    const dateDir = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}`;
    const fullDir = join(baseDir, category, dateDir);
    if (!existsSync(fullDir)) {
        mkdirSync(fullDir, { recursive: true });
    }

    // 生成文件名
    const filename = `${uuid()}${imageExt}`;
    const filepath = join(fullDir, filename);

    // 写入文件
    writeFileSync(filepath, file.data);

    // 返回访问 URL
    const url = `${urlPrefix}/${category}/${dateDir}/${filename}`;

    return success(
        {
            url,
            filename,
            size: file.data.length,
            type: file.type,
            category
        },
        "上传成功"
    );
});
