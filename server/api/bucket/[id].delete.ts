import { remove } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";
import { requireOwned } from "~/server/utils/authz";

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    await requireOwned(event, "bucket_items", id, user, r => r.userId === user.userId);

    remove("bucket_items", id);

    return success(null, "删除成功");
});
