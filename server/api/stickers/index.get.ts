import { readdirSync, statSync } from "fs";
import { join } from "path";
import { success } from "~/server/utils/response";

interface GifFile {
    name: string;
    path: string;
    category: "together" | "xiaobai" | "xiaojinmao";
    size: number;
}

export default defineEventHandler(async () => {
    const maltesePath = join(process.cwd(), "public", "maltese");
    const gifs: GifFile[] = [];

    // 读取根目录 GIF（一起）
    try {
        const rootFiles = readdirSync(maltesePath);
        for (const file of rootFiles) {
            const fullPath = join(maltesePath, file);
            if (
                statSync(fullPath).isFile() &&
                file.toLowerCase().endsWith(".gif")
            ) {
                gifs.push({
                    name: file.replace(".gif", ""),
                    path: `/maltese/${file}`,
                    category: "together",
                    size: statSync(fullPath).size
                });
            }
        }
    } catch (e) {
        console.error("读取 maltese 根目录失败:", e);
    }

    // 读取小白目录
    try {
        const xiaobaiPath = join(maltesePath, "xiaobai");
        const xiaobaiFiles = readdirSync(xiaobaiPath);
        for (const file of xiaobaiFiles) {
            const fullPath = join(xiaobaiPath, file);
            if (
                statSync(fullPath).isFile() &&
                file.toLowerCase().endsWith(".gif")
            ) {
                gifs.push({
                    name: file.replace(".gif", ""),
                    path: `/maltese/xiaobai/${file}`,
                    category: "xiaobai",
                    size: statSync(fullPath).size
                });
            }
        }
    } catch (e) {
        console.error("读取 xiaobai 目录失败:", e);
    }

    // 读取小金毛目录
    try {
        const xiaojinmaoPath = join(maltesePath, "xiaojinmao");
        const xiaojinmaoFiles = readdirSync(xiaojinmaoPath);
        for (const file of xiaojinmaoFiles) {
            const fullPath = join(xiaojinmaoPath, file);
            if (
                statSync(fullPath).isFile() &&
                file.toLowerCase().endsWith(".gif")
            ) {
                gifs.push({
                    name: file.replace(".gif", ""),
                    path: `/maltese/xiaojinmao/${file}`,
                    category: "xiaojinmao",
                    size: statSync(fullPath).size
                });
            }
        }
    } catch (e) {
        console.error("读取 xiaojinmao 目录失败:", e);
    }

    // 按名称排序
    gifs.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));

    return success(gifs);
});
