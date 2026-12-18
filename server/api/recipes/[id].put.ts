import { getDb, findById, now, toJson, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbRecipe {
    id: string;
    name: string;
    description: string | null;
    category: string;
    categoryId: string | null;
    difficulty: number;
    cookTime: number | null;
    taste: string;
    ingredients: string;
    steps: string;
    image: string | null;
    images: string;
    rating: number | null;
    notes: string | null;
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

interface DbCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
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
        categoryId,
        difficulty,
        cookTime,
        taste,
        ingredients,
        steps,
        image,
        images,
        rating,
        notes
    } = body;

    const recipe = findById<DbRecipe>("recipes", id);

    if (!recipe) {
        return error("NOT_FOUND", "菜谱不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    // 处理分类：优先使用 categoryId
    const finalCategoryId = categoryId !== undefined ? categoryId : (category !== undefined ? category : recipe.categoryId);
    
    // 处理图片
    let finalImages: string[] | undefined;
    let finalImage: string | null | undefined;
    
    if (images !== undefined) {
        finalImages = images;
        finalImage = images.length > 0 ? images[0] : null;
    } else if (image !== undefined) {
        finalImage = image;
        finalImages = image ? [image] : [];
    }

    db.prepare(
        `
    UPDATE recipes SET
      name = ?,
      description = ?,
      category = ?,
      categoryId = ?,
      difficulty = ?,
      cookTime = ?,
      taste = ?,
      ingredients = ?,
      steps = ?,
      image = ?,
      images = ?,
      rating = ?,
      notes = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        name !== undefined ? name.trim() : recipe.name,
        description !== undefined
            ? description?.trim() || null
            : recipe.description,
        finalCategoryId || recipe.category,
        finalCategoryId,
        difficulty !== undefined ? difficulty : recipe.difficulty,
        cookTime !== undefined ? cookTime || null : recipe.cookTime,
        taste !== undefined ? toJson(taste) : recipe.taste,
        ingredients !== undefined ? toJson(ingredients) : recipe.ingredients,
        steps !== undefined ? toJson(steps) : recipe.steps,
        finalImage !== undefined ? finalImage : recipe.image,
        finalImages !== undefined ? toJson(finalImages) : recipe.images,
        rating !== undefined ? rating : recipe.rating,
        notes !== undefined ? notes?.trim() || null : recipe.notes,
        timestamp,
        id
    );

    const updated = findById<DbRecipe>("recipes", id)!;
    const user = findById<DbUser>("users", updated.userId);
    const categoryInfo = updated.categoryId 
        ? findById<DbCategory>("recipe_categories", updated.categoryId)
        : findById<DbCategory>("recipe_categories", updated.category);

    // 兼容处理：优先使用 images，如果为空则使用 image
    let resultImages = parseJson(updated.images, []) as string[];
    if (resultImages.length === 0 && updated.image) {
        resultImages = [updated.image];
    }

    return success(
        {
            ...updated,
            taste: parseJson(updated.taste, []),
            ingredients: parseJson(updated.ingredients, []),
            steps: parseJson(updated.steps, []),
            images: resultImages,
            categoryInfo: categoryInfo
                ? {
                      id: categoryInfo.id,
                      name: categoryInfo.name,
                      icon: categoryInfo.icon,
                      color: categoryInfo.color
                  }
                : null,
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
