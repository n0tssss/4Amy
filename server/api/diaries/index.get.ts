import { getDb, findById } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";

interface DbDiary {
    id: string;
    title: string;
    content: string;
    summary: string | null;
    coverImage: string | null;
    categoryId: string | null;
    isPublic: number;
    isPinned: number;
    viewCount: number;
    likeCount: number;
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

interface DbCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    isPublic: number;
}

export default defineEventHandler(async (event) => {
    const user = getCurrentUser(event);
    const query = getQuery(event);
    const db = getDb();

    // 分页参数
    const page = parseInt(query.page as string) || 1;
    const pageSize = parseInt(query.pageSize as string) || 30;
    const offset = (page - 1) * pageSize;

    // 筛选参数
    const categoryId = query.categoryId as string;
    const keyword = query.keyword as string;

    // 构建查询条件
    let whereClause = "1=1";
    const params: any[] = [];

    // 非登录用户只能看公开的日记，且分类也必须是公开的
    if (!user) {
        whereClause += " AND isPublic = 1";
        // 排除不公开分类下的日记（categoryId 为空或者分类公开）
        whereClause += " AND (categoryId IS NULL OR categoryId IN (SELECT id FROM diary_categories WHERE isPublic = 1))";
    }

    // 分类筛选
    if (categoryId) {
        whereClause += " AND categoryId = ?";
        params.push(categoryId);
    }

    // 关键词搜索
    if (keyword) {
        whereClause += " AND (title LIKE ? OR content LIKE ?)";
        params.push(`%${keyword}%`, `%${keyword}%`);
    }

    // 获取总数
    const countResult = db
        .prepare(`SELECT COUNT(*) as count FROM diaries WHERE ${whereClause}`)
        .get(...params) as { count: number };
    const total = countResult.count;

    // 获取日记列表（置顶优先，然后按创建时间倒序）
    const diaries = db
        .prepare(
            `SELECT * FROM diaries WHERE ${whereClause} ORDER BY isPinned DESC, createdAt DESC LIMIT ? OFFSET ?`
        )
        .all(...params, pageSize, offset) as DbDiary[];

    // 处理日记数据
    const result = diaries.map((diary) => {
        const diaryUser = findById<DbUser>("users", diary.userId);
        let category = null;
        if (diary.categoryId) {
            category = findById<DbCategory>("diary_categories", diary.categoryId);
        }

        // 获取评论数量
        const commentCount = db
            .prepare(
                "SELECT COUNT(*) as count FROM diary_comments WHERE diaryId = ?"
            )
            .get(diary.id) as { count: number };

        return {
            ...diary,
            isPublic: !!diary.isPublic,
            isPinned: !!diary.isPinned,
            commentCount: commentCount.count,
            user: diaryUser
                ? {
                      id: diaryUser.id,
                      accountId: diaryUser.accountId,
                      nickname: diaryUser.nickname,
                      avatar: diaryUser.avatar
                  }
                : null,
            category: category
                ? {
                      id: category.id,
                      name: category.name,
                      icon: category.icon,
                      color: category.color
                  }
                : null
        };
    });

    return success({
        items: result,
        pagination: {
            page,
            pageSize,
            total,
            totalPages: Math.ceil(total / pageSize)
        }
    });
});
