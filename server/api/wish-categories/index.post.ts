import { getDb, generateId, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const body = await readBody(event);

    const { name, icon, color } = body;

    if (!name?.trim()) {
        return error("INVALID_PARAMS", "请输入分类名称", 400);
    }

    const db = getDb();
    const categoryId = generateId();
    const timestamp = now();

    // 获取最大排序号
    const maxOrder = db
        .prepare("SELECT MAX(sortOrder) as max FROM wish_categories")
        .get() as { max: number | null };
    const sortOrder = (maxOrder.max ?? -1) + 1;

    db.prepare(
        `
    INSERT INTO wish_categories (id, name, icon, color, sortOrder, isBuiltin, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, 0, ?, ?)
  `
    ).run(
        categoryId,
        name.trim(),
        icon || "📌",
        color || "pink",
        sortOrder,
        timestamp,
        timestamp
    );

    return success(
        {
            id: categoryId,
            name: name.trim(),
            icon: icon || "📌",
            color: color || "pink",
            sortOrder,
            isBuiltin: false,
            createdAt: timestamp,
            updatedAt: timestamp
        },
        "添加成功"
    );
});
