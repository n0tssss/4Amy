import { findById, remove } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";
import { deleteUploadedFile } from "~/server/utils/file";

interface DbRecipe {
    id: string;
    image: string | null;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const recipe = findById<DbRecipe>("recipes", id);

    if (!recipe) {
        return error("NOT_FOUND", "菜谱不存在", 404);
    }

    // 删除数据库记录
    remove("recipes", id);

    // 删除对应的图片文件
    if (recipe.image) {
        deleteUploadedFile(recipe.image);
    }

    return success(null, "删除成功");
});
