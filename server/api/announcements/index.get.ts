import { getDb, findById } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { getCurrentUser } from "~/server/utils/jwt";

interface DbAnnouncement {
    id: string;
    title: string;
    content: string;
    summary: string | null;
    categoryId: string | null;
    isPublished: number;
    isPinned: number;
    viewCount: number;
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
}

export default defineEventHandler(async (event) => {
    const user = getCurrentUser(event);
    const query = getQuery(event);
    const db = getDb();

    // 分页参数
    const page = parseInt(query.page as string) || 1;
    const pageSize = parseInt(query.pageSize as string) || 20;
    const offset = (page - 1) * pageSize;

    // 筛选参数
    const categoryId = query.categoryId as string;

    // 构建查询条件
    let whereClause = "1=1";
    const params: any[] = [];

    // 非登录用户只能看已发布的公告
    if (!user) {
        whereClause += " AND isPublished = 1";
    }

    // 分类筛选
    if (categoryId) {
        whereClause += " AND categoryId = ?";
        params.push(categoryId);
    }

    // 获取总数
    const countResult = db
        .prepare(`SELECT COUNT(*) as count FROM announcements WHERE ${whereClause}`)
        .get(...params) as { count: number };
    const total = countResult.count;

    // 获取公告列表（置顶优先，然后按创建时间倒序）
    const announcements = db
        .prepare(
            `SELECT * FROM announcements WHERE ${whereClause} ORDER BY isPinned DESC, createdAt DESC LIMIT ? OFFSET ?`
        )
        .all(...params, pageSize, offset) as DbAnnouncement[];

    // 处理公告数据
    const result = announcements.map((announcement) => {
        const announcementUser = findById<DbUser>("users", announcement.userId);
        let category = null;
        if (announcement.categoryId) {
            category = findById<DbCategory>("announcement_categories", announcement.categoryId);
        }

        return {
            ...announcement,
            isPublished: !!announcement.isPublished,
            isPinned: !!announcement.isPinned,
            user: announcementUser
                ? {
                      id: announcementUser.id,
                      accountId: announcementUser.accountId,
                      nickname: announcementUser.nickname,
                      avatar: announcementUser.avatar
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
