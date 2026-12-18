import { getDb } from "~/server/utils/db";
import { success } from "~/server/utils/response";

interface DbCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isBuiltin: number;
    createdAt: string;
    updatedAt: string;
}

export default defineEventHandler(async () => {
    const db = getDb();

    // 获取所有公告分类，按排序顺序
    const categories = db
        .prepare("SELECT * FROM announcement_categories ORDER BY sortOrder ASC, createdAt ASC")
        .all() as DbCategory[];

    // 获取每个分类的公告数量
    const result = categories.map((cat) => {
        const countResult = db
            .prepare("SELECT COUNT(*) as count FROM announcements WHERE categoryId = ?")
            .get(cat.id) as { count: number };

        return {
            ...cat,
            isBuiltin: !!cat.isBuiltin,
            announcementCount: countResult.count
        };
    });

    return success(result);
});
