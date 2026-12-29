import { findAll } from "~/server/utils/db";
import { success } from "~/server/utils/response";
import { ALLOWED_SETTING_KEYS } from "~/server/utils/settings";

interface DbSetting {
    key: string;
    value: string;
    updatedAt: string;
}

export default defineEventHandler(async () => {
    const settingsList = findAll<DbSetting>("settings");

    // 匿名页面也需要读取站点外观；这里只返回白名单中的展示设置，
    // 账号、授权及旧通知凭据不在白名单内。PUT 修改仍要求登录。
    const settings: Record<string, string> = {};
    for (const s of settingsList) {
        if (ALLOWED_SETTING_KEYS.has(s.key)) settings[s.key] = s.value;
    }

    return success(settings);
});
