import { getDb, generateId, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface CreateCategoryBody {
    name: string;
    icon?: string;
    color?: string;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody<CreateCategoryBody>(event);

    if (!body.name?.trim()) {
        return error("INVALID_PARAMS", "分类名称不能为空", 400);
    }

    const db = getDb();
    const timestamp = now();
    const id = generateId();

    // 获取最大排序值
    const maxOrder = db
        .prepare("SELECT MAX(sortOrder) as maxOrder FROM recipe_categories")
        .get() as { maxOrder: number | null };
    const sortOrder = (maxOrder.maxOrder || 0) + 1;

    db.prepare(`
        INSERT INTO recipe_categories (id, name, icon, color, sortOrder, isBuiltin, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
        id,
        body.name.trim(),
        body.icon || "🍽️",
        body.color || "pink",
        sortOrder,
        timestamp,
        timestamp
    );

    const category = db
        .prepare("SELECT * FROM recipe_categories WHERE id = ?")
        .get(id);

    return success(category, "分类创建成功");
});
