import { getDb, parseJson } from "~/server/utils/db";
import { success, requireAuth } from "~/server/utils/response";

interface DbAnniversary {
    id: string;
    title: string;
    date: string;
    type: string;
    icon: string | null;
    description: string | null;
    isRecurring: number;
    memories: string;
    createdAt: string;
    updatedAt: string;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const db = getDb();
    const anniversaries = db
        .prepare("SELECT * FROM anniversaries ORDER BY date ASC")
        .all() as DbAnniversary[];

    const result = anniversaries.map((a) => ({
        ...a,
        isRecurring: !!a.isRecurring,
        memories: parseJson(a.memories, [])
    }));

    return success(result);
});
