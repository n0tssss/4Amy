import { getDb, findById } from "~/server/utils/db";
import { success, error } from "~/server/utils/response";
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
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const db = getDb();
    const announcement = findById<DbAnnouncement>("announcements", id);

    if (!announcement) {
        return error("NOT_FOUND", "公告不存在", 404);
    }

    // 非登录用户不能查看未发布的公告
    if (!user && !announcement.isPublished) {
        return error("NOT_FOUND", "公告不存在", 404);
    }

    // 增加浏览次数
    db.prepare("UPDATE announcements SET viewCount = viewCount + 1 WHERE id = ?").run(id);

    // 获取用户信息
    const announcementUser = findById<DbUser>("users", announcement.userId);

    // 获取分类信息
    let category = null;
    if (announcement.categoryId) {
        category = findById<DbCategory>("announcement_categories", announcement.categoryId);
    }

    return success({
        ...announcement,
        viewCount: announcement.viewCount + 1,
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
    });
});
