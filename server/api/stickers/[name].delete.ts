import { unlinkSync, existsSync } from "fs";
import { join } from "path";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const name = getRouterParam(event, "name");
    if (!name) {
        return error("INVALID_PARAMS", "无效的名称", 400);
    }

    const query = getQuery(event);
    const category = (query.category as string) || "together";

    if (!["together", "xiaobai", "xiaojinmao"].includes(category)) {
        return error("INVALID_PARAMS", "无效的分类", 400);
    }

    // 确定目标目录
    const maltesePath = join(process.cwd(), "public", "maltese");
    let targetDir = maltesePath;

    if (category === "xiaobai") {
        targetDir = join(maltesePath, "xiaobai");
    } else if (category === "xiaojinmao") {
        targetDir = join(maltesePath, "xiaojinmao");
    }

    const filename = `${decodeURIComponent(name)}.gif`;
    const filePath = join(targetDir, filename);

    // 检查文件是否存在
    if (!existsSync(filePath)) {
        return error("NOT_FOUND", "GIF不存在", 404);
    }

    // 删除文件
    try {
        unlinkSync(filePath);
        return success(null, "删除成功");
    } catch (e) {
        return error("DELETE_FAILED", "删除失败", 500);
    }
});
