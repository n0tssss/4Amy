import { getDb, findById, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";
import { requireOwned } from "~/server/utils/authz";

interface DbBucketItem {
    id: string;
    title: string;
    description: string | null;
    status: string;
    completedAt: string | null;
    completedNote: string | null;
    completedPhotos: string;
    sortOrder: number;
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
    const auth = requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const body = await readBody(event);
    const {
        title,
        description,
        status,
        completedNote,
        completedPhotos,
        sortOrder
    } = body;

    const item = await requireOwned<DbBucketItem>(event, "bucket_items", id, auth, r => r.userId === auth.userId);

    const db = getDb();
    const timestamp = now();

    const completedAt =
        status === "completed" && item.status !== "completed"
            ? timestamp
            : status === "pending"
              ? null
              : item.completedAt;

    db.prepare(
        `
    UPDATE bucket_items SET
      title = ?,
      description = ?,
      status = ?,
      completedAt = ?,
      completedNote = ?,
      completedPhotos = ?,
      sortOrder = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        title !== undefined ? title.trim() : item.title,
        description !== undefined ? description?.trim() || null : item.description,
        status !== undefined ? status : item.status,
        completedAt,
        completedNote !== undefined ? completedNote : item.completedNote,
        completedPhotos !== undefined ? JSON.stringify(completedPhotos) : item.completedPhotos,
        sortOrder !== undefined ? sortOrder : item.sortOrder,
        timestamp,
        id
    );

    const updated = findById<DbBucketItem>("bucket_items", id)!;
    const user = findById<DbUser>("users", updated.userId);

    return success(
        {
            ...updated,
            completedPhotos: JSON.parse(updated.completedPhotos || "[]"),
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
