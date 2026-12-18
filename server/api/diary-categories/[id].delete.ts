import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const existing = findById("diary_categories", id);
    if (!existing) {
        return error("NOT_FOUND", "分类不存在", 404);
    }

    const db = getDb();

    // 检查是否有日记使用该分类
    const diaryCount = db
        .prepare("SELECT COUNT(*) as count FROM diaries WHERE categoryId = ?")
        .get(id) as { count: number };

    if (diaryCount.count > 0) {
        // 将使用该分类的日记的 categoryId 设为 null
        db.prepare("UPDATE diaries SET categoryId = NULL WHERE categoryId = ?").run(id);
    }

    // 删除分类
    db.prepare("DELETE FROM diary_categories WHERE id = ?").run(id);

    return success(null, "分类删除成功");
});
