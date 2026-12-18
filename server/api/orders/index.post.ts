import { getDb, generateId, now, findById, toJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody(event);

    const { items, note, totalPrice } = body;

    if (!items?.length) {
        return error("INVALID_PARAMS", "请选择菜品", 400);
    }

    const db = getDb();
    const orderId = generateId();
    const timestamp = now();

    db.prepare(
        `
    INSERT INTO orders (id, items, note, status, totalPrice, orderedAt, completedAt, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        orderId,
        toJson(items),
        note?.trim() || null,
        "pending",
        totalPrice || 0,
        timestamp,
        null,
        user.userId,
        timestamp,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);

    return success(
        {
            id: orderId,
            items,
            note: note?.trim() || null,
            status: "pending",
            totalPrice: totalPrice || 0,
            orderedAt: timestamp,
            completedAt: null,
            userId: user.userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            user: dbUser
                ? {
                      id: dbUser.id,
                      accountId: dbUser.accountId,
                      username: dbUser.username,
                      nickname: dbUser.nickname,
                      avatar: dbUser.avatar
                  }
                : null
        },
        "下单成功"
    );
});
