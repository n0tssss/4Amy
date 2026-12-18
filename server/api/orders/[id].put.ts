import { getDb, findById, now, toJson, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbOrder {
    id: string;
    items: string;
    note: string | null;
    status: string;
    totalPrice: number;
    orderedAt: string | null;
    completedAt: string | null;
    rating: number | null;
    review: string | null;
    photos: string;
    userId: string;
    chefId: string | null;
    reviewerId: string | null;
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
    const user = requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const body = await readBody(event);
    const { items, note, status, rating, review, photos } = body;

    const order = findById<DbOrder>("orders", id);

    if (!order) {
        return error("NOT_FOUND", "订单不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    // 如果完成订单，记录完成时间和大厨（点击"开饭"的人）
    const isCompleting = status === "completed" && order.status !== "completed";
    const completedAt = isCompleting ? timestamp : order.completedAt;
    const chefId = isCompleting ? user.userId : order.chefId;

    // 如果提交评价，记录评价人
    const isRating = rating !== undefined && rating !== null;
    const reviewerId = isRating ? user.userId : (order as any).reviewerId;

    db.prepare(
        `
    UPDATE orders SET
      items = ?,
      note = ?,
      status = ?,
      completedAt = ?,
      chefId = ?,
      rating = ?,
      review = ?,
      photos = ?,
      reviewerId = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        items !== undefined ? toJson(items) : order.items,
        note !== undefined ? note?.trim() || null : order.note,
        status !== undefined ? status : order.status,
        completedAt,
        chefId,
        rating !== undefined ? rating : order.rating,
        review !== undefined ? review?.trim() || null : order.review,
        photos !== undefined ? toJson(photos) : order.photos,
        reviewerId,
        timestamp,
        id
    );

    const updated = findById<DbOrder>("orders", id)!;
    const orderUser = findById<DbUser>("users", updated.userId);
    const chef = updated.chefId ? findById<DbUser>("users", updated.chefId) : null;
    const reviewer = updated.reviewerId ? findById<DbUser>("users", updated.reviewerId) : null;

    return success(
        {
            ...updated,
            items: parseJson(updated.items, []),
            photos: parseJson(updated.photos, []),
            user: orderUser
                ? {
                      id: orderUser.id,
                      accountId: orderUser.accountId,
                      username: orderUser.username,
                      nickname: orderUser.nickname,
                      avatar: orderUser.avatar
                  }
                : null,
            chef: chef
                ? {
                      id: chef.id,
                      accountId: chef.accountId,
                      username: chef.username,
                      nickname: chef.nickname,
                      avatar: chef.avatar
                  }
                : null,
            reviewer: reviewer
                ? {
                      id: reviewer.id,
                      accountId: reviewer.accountId,
                      username: reviewer.username,
                      nickname: reviewer.nickname,
                      avatar: reviewer.avatar
                  }
                : null
        },
        "更新成功"
    );
});
