import { findById, remove } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const anniversary = findById("anniversaries", id);

    if (!anniversary) {
        return error("NOT_FOUND", "纪念日不存在", 404);
    }

    remove("anniversaries", id);

    return success(null, "删除成功");
});
