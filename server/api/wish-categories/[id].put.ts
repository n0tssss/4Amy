import { getDb, findById, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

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

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const body = await readBody(event);
    const { name, icon, color, sortOrder } = body;

    const category = findById<DbWishCategory>("wish_categories", id);
    if (!category) {
        return error("NOT_FOUND", "分类不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    db.prepare(
        `
    UPDATE wish_categories SET
      name = ?,
      icon = ?,
      color = ?,
      sortOrder = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        name !== undefined ? name.trim() : category.name,
        icon !== undefined ? icon : category.icon,
        color !== undefined ? color : category.color,
        sortOrder !== undefined ? sortOrder : category.sortOrder,
        timestamp,
        id
    );

    const updated = findById<DbWishCategory>("wish_categories", id)!;

    return success(
        {
            ...updated,
            isBuiltin: !!updated.isBuiltin
        },
        "更新成功"
    );
});
