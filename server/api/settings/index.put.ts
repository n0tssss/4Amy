import { getDb, findOne, findAll, now } from "~/server/utils/db";
import { success, requireAuth } from "~/server/utils/response";
import { ALLOWED_SETTING_KEYS } from "~/server/utils/settings";

interface DbSetting {
    key: string;
    value: string;
    updatedAt: string;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const body = await readBody(event);
    const db = getDb();

    // 更新设置
    for (const [key, value] of Object.entries(body)) {
        if (!ALLOWED_SETTING_KEYS.has(key) || !["string", "number", "boolean"].includes(typeof value)) {
            continue;
        }
        const existing = findOne<DbSetting>("settings", "key = ?", [key]);

        if (existing) {
            db.prepare(
                "UPDATE settings SET value = ?, updatedAt = ? WHERE key = ?"
            ).run(String(value), now(), key);
        } else {
            db.prepare(
                "INSERT INTO settings (key, value, updatedAt) VALUES (?, ?, ?)"
            ).run(key, String(value), now());
        }
    }

    // 返回更新后的所有设置
    const settingsList = findAll<DbSetting>("settings");
    const settings: Record<string, string> = {};
    for (const s of settingsList) {
        if (ALLOWED_SETTING_KEYS.has(s.key)) settings[s.key] = s.value;
    }

    return success(settings, "保存成功");
});
