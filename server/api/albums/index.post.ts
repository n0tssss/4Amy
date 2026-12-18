import { getDb, generateId, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody(event);

    const { name, description, icon, cover } = body;

    if (!name?.trim()) {
        return error("INVALID_PARAMS", "相册名称不能为空", 400);
    }

    const db = getDb();
    const albumId = generateId();
    const timestamp = now();

    // 获取当前最大排序号
    const maxOrder = db
        .prepare("SELECT MAX(sortOrder) as max FROM albums")
        .get() as { max: number | null };
    const sortOrder = (maxOrder.max || 0) + 1;

    db.prepare(
        `
    INSERT INTO albums (id, name, description, cover, icon, sortOrder, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        albumId,
        name.trim(),
        description?.trim() || null,
        cover || null,
        icon || "📁",
        sortOrder,
        user.userId,
        timestamp,
        timestamp
    );

    return success(
        {
            id: albumId,
            name: name.trim(),
            description: description?.trim() || null,
            cover: cover || null,
            icon: icon || "📁",
            sortOrder,
            userId: user.userId,
            photoCount: 0,
            createdAt: timestamp,
            updatedAt: timestamp
        },
        "创建成功"
    );
});
