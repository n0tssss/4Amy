import { writeFile, existsSync, readdirSync, mkdirSync } from "fs";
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
    const nameField = formData.find((f) => f.name === "name");
    const categoryField = formData.find((f) => f.name === "category");

    if (!file || !file.data) {
        return error("INVALID_PARAMS", "无效的文件", 400);
    }

    // 检查文件类型
    if (!file.type || file.type !== "image/gif") {
        return error("INVALID_FILE_TYPE", "只支持 GIF 格式", 400);
    }

    // 检查文件大小 (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.data.length > maxSize) {
        return error("FILE_TOO_LARGE", "文件大小不能超过 5MB", 400);
    }

    // 获取名称
    const name = nameField?.data.toString().trim();
    if (!name) {
        return error("INVALID_PARAMS", "请输入GIF名称", 400);
    }

    // 验证名称格式（不能包含特殊字符）
    if (!/^[\u4e00-\u9fa5a-zA-Z0-9_-]+$/.test(name)) {
        return error(
            "INVALID_PARAMS",
            "名称只能包含中文、英文、数字、下划线和中划线",
            400
        );
    }

    // 获取分类
    const category = categoryField?.data.toString() || "together";
    if (!["together", "xiaobai", "xiaojinmao"].includes(category)) {
        return error("INVALID_PARAMS", "无效的分类", 400);
    }

    let maltesePath = join(process.cwd(), "public", "maltese");
    const urlPrefix = "/maltese";
    
    let targetDir = maltesePath;
    let urlPath = urlPrefix;

    if (category === "xiaobai") {
        targetDir = join(maltesePath, "xiaobai");
        urlPath = `${urlPrefix}/xiaobai`;
    } else if (category === "xiaojinmao") {
        targetDir = join(maltesePath, "xiaojinmao");
        urlPath = `${urlPrefix}/xiaojinmao`;
    }
    
    // 确保目录存在
    if (!existsSync(targetDir)) {
        mkdirSync(targetDir, { recursive: true });
    }

    const filename = `${name}.gif`;
    const filePath = join(targetDir, filename);

    // 检查文件是否已存在（查重）
    if (existsSync(filePath)) {
        return error("FILE_EXISTS", "该名称的GIF已存在", 400);
    }

    // 检查所有目录是否有同名文件
    const allDirs = [
        maltesePath,
        join(maltesePath, "xiaobai"),
        join(maltesePath, "xiaojinmao")
    ];
    for (const dir of allDirs) {
        try {
            if (existsSync(dir)) {
                const files = readdirSync(dir);
                if (files.includes(filename)) {
                    return error(
                        "FILE_EXISTS",
                        `名称「${name}」在其他分类中已存在`,
                        400
                    );
                }
            }
        } catch {
            // 目录不存在，跳过
        }
    }

    // 保存文件
    await writeFileAsync(filePath, file.data);

    const url = `${urlPath}/${filename}`;

    return success(
        {
            name,
            path: url,
            category,
            size: file.data.length
        },
        "上传成功"
    );
});
