import { getDb, generateId, now, toJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const body = await readBody(event);

    const { title, date, type, icon, description, isRecurring, memories } =
        body;

    if (!title?.trim()) {
        return error("INVALID_PARAMS", "请输入标题", 400);
    }
    if (!date) {
        return error("INVALID_PARAMS", "请选择日期", 400);
    }

    const db = getDb();
    const anniversaryId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO anniversaries (id, title, date, type, icon, description, isRecurring, memories, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        anniversaryId,
        title.trim(),
        date,
        type || "custom",
        icon || "🎂",
        description?.trim() || null,
        isRecurring ? 1 : 0,
        toJson(memories || []),
        timestamp,
        timestamp
    );

    return success(
        {
            id: anniversaryId,
            title: title.trim(),
            date,
            type: type || "custom",
            icon: icon || "🎂",
            description: description?.trim() || null,
            isRecurring: !!isRecurring,
            memories: memories || [],
            createdAt: timestamp,
            updatedAt: timestamp
        },
        "添加成功"
    );
});
