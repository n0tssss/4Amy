import { getDb, generateId, now, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface CreateAnnouncementBody {
    title: string;
    content: string;
    summary?: string;
    categoryId?: string;
    isPublished?: boolean;
    isPinned?: boolean;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody<CreateAnnouncementBody>(event);

    if (!body.title?.trim()) {
        return error("INVALID_PARAMS", "标题不能为空", 400);
    }

    if (!body.content?.trim()) {
        return error("INVALID_PARAMS", "内容不能为空", 400);
    }

    // 验证分类是否存在
    if (body.categoryId) {
        const category = findById("announcement_categories", body.categoryId);
        if (!category) {
            return error("INVALID_PARAMS", "分类不存在", 400);
        }
    }

    const db = getDb();
    const timestamp = now();
    const id = generateId();

    // 自动生成摘要（取前100个字符，去除 Markdown 标记）
    const summary = body.summary || body.content.replace(/[#*`>\-\[\]()!]/g, '').slice(0, 100);

    db.prepare(`
        INSERT INTO announcements (id, title, content, summary, categoryId, isPublished, isPinned, viewCount, userId, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
    `).run(
        id,
        body.title.trim(),
        body.content,
        summary,
        body.categoryId || null,
        body.isPublished !== false ? 1 : 0,
        body.isPinned ? 1 : 0,
        user.userId,
        timestamp,
        timestamp
    );

    const announcement = db.prepare("SELECT * FROM announcements WHERE id = ?").get(id);

    return success(announcement, "公告创建成功");
});
