import { getDb } from "~/server/utils/db";
import { success } from "~/server/utils/response";

interface DbWishCategory {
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

    // 获取所有分类，并统计每个分类下的待办数量
    const categories = db
        .prepare(
            `
    SELECT 
      wc.*,
      COUNT(w.id) as wishCount
    FROM wish_categories wc
    LEFT JOIN wishes w ON w.categoryId = wc.id
    GROUP BY wc.id
    ORDER BY wc.sortOrder ASC, wc.createdAt ASC
  `
        )
        .all() as (DbWishCategory & { wishCount: number })[];

    return success(
        categories.map((cat) => ({
            ...cat,
            isBuiltin: !!cat.isBuiltin
        }))
    );
});
