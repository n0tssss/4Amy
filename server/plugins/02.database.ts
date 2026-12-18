import { getDb } from "../utils/db";

export default defineNitroPlugin(async () => {
    try {
        getDb();
    } catch (error) {
        // 不让自动重启工具反复暴露初始化错误或产生部分初始化状态。
        console.error(error instanceof Error ? error.message : "数据库初始化失败");
        process.exit(1);
    }
    console.log("✅ SQLite 数据库已初始化");
});
