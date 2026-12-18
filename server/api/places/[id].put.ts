import { getDb, findById, now, toJson, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbPlace {
    id: string;
    name: string;
    description: string | null;
    category: string;
    image: string | null;
    location: string | null;
    status: string;
    plannedDate: string | null;
    visitedAt: string | null;
    review: string | null;
    rating: number | null;
    photos: string;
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
        name,
        description,
        category,
        image,
        location,
        status,
        plannedDate,
        visitedAt,
        review,
        rating,
        photos
    } = body;

    const place = findById<DbPlace>("places", id);

    if (!place) {
        return error("NOT_FOUND", "地点不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    // 如果状态变为已打卡，记录打卡时间
    const newVisitedAt =
        status === "visited" && place.status !== "visited"
            ? timestamp
            : visitedAt !== undefined
              ? visitedAt
              : place.visitedAt;

    db.prepare(
        `
    UPDATE places SET
      name = ?,
      description = ?,
      category = ?,
      image = ?,
      location = ?,
      status = ?,
      plannedDate = ?,
      visitedAt = ?,
      review = ?,
      rating = ?,
      photos = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        name !== undefined ? name.trim() : place.name,
        description !== undefined
            ? description?.trim() || null
            : place.description,
        category !== undefined ? category : place.category,
        image !== undefined ? image || null : place.image,
        location !== undefined ? location?.trim() || null : place.location,
        status !== undefined ? status : place.status,
        plannedDate !== undefined ? plannedDate || null : place.plannedDate,
        newVisitedAt,
        review !== undefined ? review?.trim() || null : place.review,
        rating !== undefined ? rating : place.rating,
        photos !== undefined ? toJson(photos) : place.photos,
        timestamp,
        id
    );

    const updated = findById<DbPlace>("places", id)!;
    const user = findById<DbUser>("users", updated.userId);

    return success(
        {
            ...updated,
            photos: parseJson(updated.photos, []),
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
