import { findAll } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { ALLOWED_SETTING_KEYS } from "~/server/utils/settings";

interface DbSetting {
    key: string;
    value: string;
    updatedAt: string;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);
    const settingsList = findAll<DbSetting>("settings");

    // 只返回站点外观与内容设置，不暴露账号或其它内部数据。
    const settings: Record<string, string> = {};
    for (const s of settingsList) {
        if (ALLOWED_SETTING_KEYS.has(s.key)) settings[s.key] = s.value;
    }

    return success(settings);
});
