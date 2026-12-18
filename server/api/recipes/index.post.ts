import { getDb, generateId, now, findById, toJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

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
    const user = requireAuth(event);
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
        notes
    } = body;

    if (!name?.trim()) {
        return error("INVALID_PARAMS", "请输入菜名", 400);
    }
    
    // categoryId 或 category 至少有一个
    const finalCategoryId = categoryId || category;
    if (!finalCategoryId) {
        return error("INVALID_PARAMS", "请选择分类", 400);
    }

    const db = getDb();
    const recipeId = generateId();
    const timestamp = now();

    // 处理图片：优先使用 images，兼容 image
    const finalImages = images && images.length > 0 ? images : (image ? [image] : []);
    const finalImage = finalImages.length > 0 ? finalImages[0] : null;

    db.prepare(
        `
    INSERT INTO recipes (id, name, description, category, categoryId, difficulty, cookTime, taste, ingredients, steps, image, images, rating, notes, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    ).run(
        recipeId,
        name.trim(),
        description?.trim() || null,
        finalCategoryId, // 兼容旧字段
        finalCategoryId,
        difficulty || 1,
        cookTime || null,
        toJson(taste || []),
        toJson(ingredients || []),
        toJson(steps || []),
        finalImage,
        toJson(finalImages),
        null,
        notes?.trim() || null,
        user.userId,
        timestamp,
        timestamp
    );

    const dbUser = findById<DbUser>("users", user.userId);
    const categoryInfo = findById<DbCategory>("recipe_categories", finalCategoryId);

    return success(
        {
            id: recipeId,
            name: name.trim(),
            description: description?.trim() || null,
            category: finalCategoryId,
            categoryId: finalCategoryId,
            categoryInfo: categoryInfo
                ? {
                      id: categoryInfo.id,
                      name: categoryInfo.name,
                      icon: categoryInfo.icon,
                      color: categoryInfo.color
                  }
                : null,
            difficulty: difficulty || 1,
            cookTime: cookTime || null,
            taste: taste || [],
            ingredients: ingredients || [],
            steps: steps || [],
            image: finalImage,
            images: finalImages,
            rating: null,
            notes: notes?.trim() || null,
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
        "添加成功"
    );
});
