import { getDb, findById, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface UpdateAnnouncementBody {
    title?: string;
    content?: string;
    summary?: string;
    categoryId?: string | null;
    isPublished?: boolean;
    isPinned?: boolean;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const id = getRouterParam(event, "id");

    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const existing = findById<{ userId: string }>("announcements", id);
    if (!existing) {
        return error("NOT_FOUND", "公告不存在", 404);
    }

    // 只有作者可以编辑
    if (existing.userId !== user.userId) {
        return error("FORBIDDEN", "无权编辑此公告", 403);
    }

    const body = await readBody<UpdateAnnouncementBody>(event);
    const db = getDb();
    const timestamp = now();

    const updates: string[] = [];
    const values: any[] = [];

    if (body.title !== undefined) {
        updates.push("title = ?");
        values.push(body.title.trim());
    }
    if (body.content !== undefined) {
        updates.push("content = ?");
        values.push(body.content);
        // 自动更新摘要
        if (!body.summary) {
            updates.push("summary = ?");
            values.push(body.content.replace(/[#*`>\-\[\]()!]/g, '').slice(0, 100));
        }
    }
    if (body.summary !== undefined) {
        updates.push("summary = ?");
        values.push(body.summary);
    }
    if (body.categoryId !== undefined) {
        updates.push("categoryId = ?");
        values.push(body.categoryId || null);
    }
    if (body.isPublished !== undefined) {
        updates.push("isPublished = ?");
        values.push(body.isPublished ? 1 : 0);
    }
    if (body.isPinned !== undefined) {
        updates.push("isPinned = ?");
        values.push(body.isPinned ? 1 : 0);
    }

    if (updates.length > 0) {
        updates.push("updatedAt = ?");
        values.push(timestamp);
        values.push(id);

        db.prepare(`UPDATE announcements SET ${updates.join(", ")} WHERE id = ?`).run(
            ...values
        );
    }

    const announcement = db.prepare("SELECT * FROM announcements WHERE id = ?").get(id);

    return success(announcement, "公告更新成功");
});
