import { getDb, generateId, now, findById } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface CreateDiaryBody {
    title: string;
    content: string;
    summary?: string;
    coverImage?: string;
    categoryId?: string;
    isPublic?: boolean;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody<CreateDiaryBody>(event);

    if (!body.title?.trim()) {
        return error("INVALID_PARAMS", "标题不能为空", 400);
    }

    if (!body.content?.trim()) {
        return error("INVALID_PARAMS", "内容不能为空", 400);
    }

    // 验证分类是否存在
    if (body.categoryId) {
        const category = findById("diary_categories", body.categoryId);
        if (!category) {
            return error("INVALID_PARAMS", "分类不存在", 400);
        }
    }

    const db = getDb();
    const timestamp = now();
    const id = generateId();

    // 自动生成摘要（取前100个字符）
    const summary = body.summary || body.content.replace(/[#*`>\-\[\]()!]/g, '').slice(0, 100);

    db.prepare(`
        INSERT INTO diaries (id, title, content, summary, coverImage, categoryId, isPublic, isPinned, viewCount, likeCount, userId, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, ?)
    `).run(
        id,
        body.title.trim(),
        body.content,
        summary,
        body.coverImage || null,
        body.categoryId || null,
        body.isPublic !== false ? 1 : 0,
        user.userId,
        timestamp,
        timestamp
    );

    const diary = db.prepare("SELECT * FROM diaries WHERE id = ?").get(id);

    return success(diary, "日记创建成功");
});
