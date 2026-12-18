import { getDb, findById } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";

interface DbCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isPublic: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

interface DbUser {
    id: string;
    accountId: string;
    nickname: string;
    avatar: string | null;
}

export default defineEventHandler(async (event) => {
    const user = getCurrentUser(event);
    const db = getDb();

    // 获取所有分类，按排序和创建时间排序
    const categories = db
        .prepare(
            "SELECT * FROM diary_categories ORDER BY sortOrder ASC, createdAt DESC"
        )
        .all() as DbCategory[];

    // 获取每个分类的日记数量
    const result = categories.map((category) => {
        const diaryCount = db
            .prepare(
                "SELECT COUNT(*) as count FROM diaries WHERE categoryId = ?"
            )
            .get(category.id) as { count: number };

        const categoryUser = findById<DbUser>("users", category.userId);

        return {
            ...category,
            isPublic: !!category.isPublic,
            diaryCount: diaryCount.count,
            user: categoryUser
                ? {
                      id: categoryUser.id,
                      accountId: categoryUser.accountId,
                      nickname: categoryUser.nickname,
                      avatar: categoryUser.avatar
                  }
                : null
        };
    });

    return success(result);
});
