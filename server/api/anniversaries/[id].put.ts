import { getDb, findById, now, toJson, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbAnniversary {
    id: string;
    title: string;
    date: string;
    type: string;
    icon: string | null;
    description: string | null;
    isRecurring: number;
    memories: string;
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
    const { title, date, type, icon, description, isRecurring, memories } =
        body;

    const anniversary = findById<DbAnniversary>("anniversaries", id);

    if (!anniversary) {
        return error("NOT_FOUND", "纪念日不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    db.prepare(
        `
    UPDATE anniversaries SET
      title = ?,
      date = ?,
      type = ?,
      icon = ?,
      description = ?,
      isRecurring = ?,
      memories = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        title !== undefined ? title.trim() : anniversary.title,
        date !== undefined ? date : anniversary.date,
        type !== undefined ? type : anniversary.type,
        icon !== undefined ? icon : anniversary.icon,
        description !== undefined
            ? description?.trim() || null
            : anniversary.description,
        isRecurring !== undefined
            ? isRecurring
                ? 1
                : 0
            : anniversary.isRecurring,
        memories !== undefined ? toJson(memories) : anniversary.memories,
        timestamp,
        id
    );

    const updated = findById<DbAnniversary>("anniversaries", id)!;

    return success(
        {
            ...updated,
            isRecurring: !!updated.isRecurring,
            memories: parseJson(updated.memories, [])
        },
        "更新成功"
    );
});
