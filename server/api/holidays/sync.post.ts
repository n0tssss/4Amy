import { getDb, findOne, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbSetting {
    key: string;
    value: string;
    updatedAt: string;
}

interface AilccHoliday {
    holiday: boolean;
    name: string;
    wage: number;
    date: string;
    rest?: number;
}

interface AilccResponse {
    code: number;
    holiday: Record<string, AilccHoliday>;
}

interface HolidayItem {
    name: string;
    date: string;
    icon: string;
    type: "holiday" | "workday" | "festival";
}

// 节日图标映射
const HOLIDAY_ICONS: Record<string, string> = {
    元旦: "🎊",
    春节: "🧧",
    除夕: "🧨",
    元宵节: "🏮",
    清明节: "🌿",
    劳动节: "💪",
    端午节: "🐲",
    中秋节: "🥮",
    国庆节: "🇨🇳",
    情人节: "💝",
    七夕: "🎋",
    圣诞节: "🎄",
    妇女节: "👩",
    儿童节: "🧒",
    建军节: "🎖️",
    教师节: "📚",
    重阳节: "🌸",
    腊八节: "🥣"
};

// 非法定但常见的节日（固定日期）
const COMMON_FESTIVALS = [
    { name: "情人节", month: 2, day: 14, icon: "💝" },
    { name: "圣诞节", month: 12, day: 25, icon: "🎄" }
];

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const body = await readBody(event);
    const year = body?.year || new Date().getFullYear();

    try {
        // 从 ailcc API 获取节假日数据
        const response = await $fetch<AilccResponse>(
            `https://holiday.ailcc.com/api/holiday/year/${year}`
        );

        if (response.code !== 0 || !response.holiday) {
            return error("SYNC_FAILED", "获取节假日数据失败");
        }

        // 转换数据格式，只保留放假日（holiday=true）
        const holidayEntries = Object.values(response.holiday);
        
        // 按节日名称分组，只保留每个节日的第一天（避免重复）
        const seenNames = new Set<string>();
        const holidays: HolidayItem[] = holidayEntries
            .filter((h) => {
                if (!h.holiday) return false;
                // 去除"（休）"等后缀，获取纯节日名
                const pureName = h.name.replace(/[（(].*[）)]/, "").trim();
                if (seenNames.has(pureName)) return false;
                seenNames.add(pureName);
                return true;
            })
            .map((h) => {
                const pureName = h.name.replace(/[（(].*[）)]/, "").trim();
                return {
                    name: pureName,
                    date: h.date,
                    icon: HOLIDAY_ICONS[pureName] || "🎉",
                    type: "holiday" as const
                };
            });

        // 添加常见节日（如果不在法定节假日中）
        const existingDates = new Set(holidays.map((h) => h.date));
        COMMON_FESTIVALS.forEach((f) => {
            const date = `${year}-${String(f.month).padStart(2, "0")}-${String(f.day).padStart(2, "0")}`;
            if (!existingDates.has(date)) {
                holidays.push({
                    name: f.name,
                    date,
                    icon: f.icon,
                    type: "festival"
                });
            }
        });

        // 按日期排序
        holidays.sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        // 构建存储数据
        const holidayData = {
            [year]: holidays,
            updatedAt: now()
        };

        // 存入配置表
        const db = getDb();
        const key = "holidays_data";
        const existing = findOne<DbSetting>("settings", "key = ?", [key]);
        
        // 合并已有数据（保留其他年份）
        let mergedData = holidayData;
        if (existing?.value) {
            try {
                const existingData = JSON.parse(existing.value);
                mergedData = {
                    ...existingData,
                    ...holidayData
                };
            } catch {
                // 解析失败，使用新数据
            }
        }

        const value = JSON.stringify(mergedData);

        if (existing) {
            db.prepare(
                "UPDATE settings SET value = ?, updatedAt = ? WHERE key = ?"
            ).run(value, now(), key);
        } else {
            db.prepare(
                "INSERT INTO settings (key, value, updatedAt) VALUES (?, ?, ?)"
            ).run(key, value, now());
        }

        return success(
            {
                year,
                count: holidays.length,
                holidays
            },
            `成功同步 ${year} 年节假日数据，共 ${holidays.length} 条`
        );
    } catch (err: unknown) {
        console.error("同步节假日失败:", err);
        const message = err instanceof Error ? err.message : "未知错误";
        return error("SYNC_ERROR", `同步失败: ${message}`);
    }
});
