import { getDb, findById, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbWish {
    id: string;
    title: string;
    description: string | null;
    category: string | null;
    categoryId: string | null;
    isMilestone: number;
    priority: number;
    status: string;
    targetDate: string | null;
    completedAt: string | null;
    completedNote: string | null;
    image: string | null;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const body = await readBody(event);
    const {
        title,
        description,
        category,
        categoryId,
        isMilestone,
        priority,
        status,
        targetDate,
        completedNote,
        image
    } = body;

    const wish = findById<DbWish>("wishes", id);

    if (!wish) {
        return error("NOT_FOUND", "待办不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    // 如果状态变为完成，记录完成时间
    const completedAt =
        status === "completed" && wish.status !== "completed"
            ? timestamp
            : wish.completedAt;

    db.prepare(
        `
    UPDATE wishes SET
      title = ?,
      description = ?,
      category = ?,
      categoryId = ?,
      isMilestone = ?,
      priority = ?,
      status = ?,
      targetDate = ?,
      completedAt = ?,
      completedNote = ?,
      image = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        title !== undefined ? title.trim() : wish.title,
        description !== undefined
            ? description?.trim() || null
            : wish.description,
        category !== undefined ? category || null : wish.category,
        categoryId !== undefined ? categoryId || null : wish.categoryId,
        isMilestone !== undefined ? (isMilestone ? 1 : 0) : wish.isMilestone,
        priority !== undefined ? priority : wish.priority,
        status !== undefined ? status : wish.status,
        targetDate !== undefined ? targetDate || null : wish.targetDate,
        completedAt,
        completedNote !== undefined ? completedNote : wish.completedNote,
        image !== undefined ? image || null : wish.image,
        timestamp,
        id
    );

    const updated = findById<DbWish>("wishes", id)!;
    const user = findById<DbUser>("users", updated.userId);

    return success(
        {
            ...updated,
            isMilestone: !!updated.isMilestone,
            user: user
                ? {
                      id: user.id,
                      accountId: user.accountId,
                      username: user.username,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null
        },
        "更新成功"
    );
});
