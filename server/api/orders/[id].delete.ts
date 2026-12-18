import { getDb, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const db = getDb();

    const order = findById("orders", id);
    if (!order) {
        return error("NOT_FOUND", "订单不存在", 404);
    }

    db.prepare("DELETE FROM orders WHERE id = ?").run(id);

    return success(null, "删除成功");
});
