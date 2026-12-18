import { getDb } from "~/server/utils/db";
import { success } from "~/server/utils/response";

interface DbAnniversary {
    id: string;
    title: string;
    date: string;
    type: string;
    icon: string | null;
}

// 公开的纪念日列表（用于日历组件）
export default defineEventHandler(async () => {
    const db = getDb();
    const anniversaries = db
        .prepare(
            "SELECT id, title, date, type, icon FROM anniversaries ORDER BY date ASC"
        )
        .all() as DbAnniversary[];

    const result = anniversaries.map((a) => ({
        id: a.id,
        title: a.title,
        date: a.date,
        type: a.type,
        icon: a.icon || "🎂"
    }));

    return success(result);
});
