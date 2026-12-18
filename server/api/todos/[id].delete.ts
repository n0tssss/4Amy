import { getDb, findById, remove } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const todo = findById("todos", id);

    if (!todo) {
        return error("NOT_FOUND", "待办不存在", 404);
    }

    remove("todos", id);

    return success(null, "删除成功");
});
