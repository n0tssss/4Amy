import { getDb, findById, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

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

interface UpdateCategoryBody {
    name?: string;
    icon?: string;
    color?: string;
    sortOrder?: number;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const existing = findById<DbCategory>("recipe_categories", id);
    if (!existing) {
        return error("NOT_FOUND", "分类不存在", 404);
    }

    const body = await readBody<UpdateCategoryBody>(event);
    const db = getDb();
    const timestamp = now();

    const updates: string[] = [];
    const values: any[] = [];

    if (body.name !== undefined) {
        updates.push("name = ?");
        values.push(body.name.trim());
    }
    if (body.icon !== undefined) {
        updates.push("icon = ?");
        values.push(body.icon);
    }
    if (body.color !== undefined) {
        updates.push("color = ?");
        values.push(body.color);
    }
    if (body.sortOrder !== undefined) {
        updates.push("sortOrder = ?");
        values.push(body.sortOrder);
    }

    if (updates.length > 0) {
        updates.push("updatedAt = ?");
        values.push(timestamp);
        values.push(id);

        db.prepare(
            `UPDATE recipe_categories SET ${updates.join(", ")} WHERE id = ?`
        ).run(...values);
    }

    const category = db
        .prepare("SELECT * FROM recipe_categories WHERE id = ?")
        .get(id);

    return success(category, "分类更新成功");
});
