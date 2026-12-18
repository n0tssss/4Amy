<template>
    <ClientOnly>
        <div class="widget-calendar">
            <div class="widget-card">
                <!-- 今日日期 -->
                <div class="today-section">
                    <div class="today-date">
                        <span class="today-day">{{ todayDay }}</span>
                        <div class="today-info">
                            <span class="today-weekday">{{
                                todayWeekday
                            }}</span>
                            <span class="today-full">{{ todayFull }}</span>
                        </div>
                    </div>
                    <div class="love-badge">
                        <span class="love-icon">💕</span>
                        <span class="love-text">第 {{ daysTogether }} 天</span>
                    </div>
                </div>

                <!-- 分隔线 -->
                <div class="divider"></div>

                <!-- 近期重要日期 -->
                <div class="upcoming-section">
                    <div class="section-title">
                        <span class="title-icon">📅</span>
                        <span>近期日程</span>
                    </div>

                    <div v-if="upcomingEvents.length" class="events-list">
                        <div
                            v-for="event in upcomingEvents"
                            :key="event.id"
                            class="event-item"
                            :class="{ 'is-today': event.daysLeft === 0 }"
                        >
                            <span class="event-icon">{{ event.icon }}</span>
                            <div class="event-info">
                                <span class="event-name">{{ event.name }}</span>
                                <span class="event-date">{{
                                    event.dateText
                                }}</span>
                            </div>
                            <span
                                class="event-countdown"
                                :class="{ today: event.daysLeft === 0 }"
                            >
                                {{
                                    event.daysLeft === 0
                                        ? "今天"
                                        : `${event.daysLeft}天后`
                                }}
                            </span>
                        </div>
                    </div>

                    <div v-else class="no-events">
                        <span>近期没有重要日程</span>
                    </div>
                </div>
            </div>
        </div>
    </ClientOnly>
</template>

<script setup lang="ts">
const { settings, daysTogether, loadSettings } = useSettings();

const weekDays = [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六"
];

// 使用 ref 存储今日信息，避免 SSR 和 CSR 不一致
const todayDay = ref(1);
const todayWeekday = ref("星期一");
const todayFull = ref("2026年1月");
const isClient = ref(false);

// 初始化日期（仅在客户端）
function initDate() {
    const today = new Date();
    todayDay.value = today.getDate();
    todayWeekday.value = weekDays[today.getDay()];
    todayFull.value = `${today.getFullYear()}年${today.getMonth() + 1}月`;
    isClient.value = true;
}

// 节假日数据接口
interface HolidayItem {
    name: string;
    date: string;
    icon: string;
    type: "holiday" | "workday" | "festival";
}

// 默认节假日（作为备用）
const defaultHolidays = [
    { name: "元旦", month: 1, day: 1, icon: "🎊" },
    { name: "春节", month: 1, day: 29, icon: "🧧" },
    { name: "元宵节", month: 2, day: 12, icon: "🏮" },
    { name: "清明节", month: 4, day: 4, icon: "🌿" },
    { name: "劳动节", month: 5, day: 1, icon: "💪" },
    { name: "端午节", month: 5, day: 31, icon: "🐲" },
    { name: "中秋节", month: 9, day: 21, icon: "🥮" },
    { name: "国庆节", month: 10, day: 1, icon: "🇨🇳" },
    { name: "情人节", month: 2, day: 14, icon: "💝" },
    { name: "七夕", month: 8, day: 22, icon: "🎋" },
    { name: "圣诞节", month: 12, day: 25, icon: "🎄" }
];

// 从配置获取节假日数据
const holidays = computed(() => {
    const year = new Date().getFullYear();
    const holidaysData = settings.value.holidays_data;

    if (holidaysData) {
        try {
            const parsed = JSON.parse(holidaysData);
            const yearData = parsed[year] as HolidayItem[] | undefined;

            if (yearData && Array.isArray(yearData)) {
                // 将 API 格式转换为组件需要的格式
                return yearData.map((h) => {
                    const date = new Date(h.date);
                    return {
                        name: h.name,
                        month: date.getMonth() + 1,
                        day: date.getDate(),
                        icon: h.icon
                    };
                });
            }
        } catch {
            // 解析失败，使用默认值
        }
    }

    // 返回默认节假日
    return defaultHolidays;
});

// 纪念日
const anniversaries = ref<
    Array<{ id: number; title: string; date: string; icon?: string }>
>([]);

// 加载纪念日（使用公开 API）
async function loadAnniversaries() {
    try {
        const res = await $fetch("/api/public/anniversaries");
        if (res?.success && Array.isArray(res?.data)) {
            anniversaries.value = res.data;
        }
    } catch (e) {
        console.error("加载纪念日失败:", e);
    }
}

// 计算近期重要日期（30天内）
const upcomingEvents = computed(() => {
    // 只在客户端计算
    if (!isClient.value) return [];

    const events: Array<{
        id: string;
        name: string;
        icon: string;
        date: Date;
        dateText: string;
        daysLeft: number;
    }> = [];

    const now = new Date();
    const year = now.getFullYear();

    // 添加节假日
    holidays.value.forEach((h) => {
        const date = new Date(year, h.month - 1, h.day);
        // 如果今年的已经过了，看明年的
        if (date < now) {
            date.setFullYear(year + 1);
        }

        const daysLeft = Math.ceil(
            (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft <= 30 && daysLeft >= 0) {
            events.push({
                id: `holiday-${h.name}`,
                name: h.name,
                icon: h.icon,
                date,
                dateText: `${date.getMonth() + 1}月${date.getDate()}日`,
                daysLeft
            });
        }
    });

    // 添加纪念日（每年重复）
    anniversaries.value.forEach((a) => {
        const aDate = new Date(a.date);
        const date = new Date(year, aDate.getMonth(), aDate.getDate());

        if (date < now) {
            date.setFullYear(year + 1);
        }

        const daysLeft = Math.ceil(
            (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft <= 30 && daysLeft >= 0) {
            events.push({
                id: `anniversary-${a.id}`,
                name: a.title,
                icon: a.icon || "🎂",
                date,
                dateText: `${date.getMonth() + 1}月${date.getDate()}日`,
                daysLeft
            });
        }
    });

    // 按天数排序
    return events.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);
});

onMounted(async () => {
    initDate();
    await loadSettings();
    loadAnniversaries();
});
</script>

<style scoped>
.widget-calendar {
    @apply w-full;
}

.widget-card {
    @apply p-4;
    background: var(--bg-paper);
    border-radius: 16px;
    box-shadow: var(--shadow-sticker);
}

/* 今日区域 */
.today-section {
    @apply flex items-center justify-between;
}

.today-date {
    @apply flex items-center gap-3;
}

.today-day {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 2.5rem;
    line-height: 1;
    color: var(--text-pink);
    font-weight: bold;
}

.today-info {
    @apply flex flex-col;
}

.today-weekday {
    font-size: 0.9rem;
    color: var(--text-primary);
    font-weight: 500;
}

.today-full {
    font-size: 0.75rem;
    color: var(--text-secondary);
}

/* 恋爱天数徽章 */
.love-badge {
    @apply flex items-center gap-1 px-3 py-1.5 rounded-full;
    background: var(--sticker-pink);
}

.love-icon {
    font-size: 0.9rem;
}

.love-text {
    font-size: 0.75rem;
    color: var(--text-pink);
    font-weight: 500;
}

/* 分隔线 */
.divider {
    @apply my-3;
    height: 1px;
    background: linear-gradient(
        90deg,
        transparent,
        var(--tape-pink),
        transparent
    );
}

/* 近期日程 */
.upcoming-section {
    @apply mt-2;
}

.section-title {
    @apply flex items-center gap-1.5 mb-2;
    font-size: 0.85rem;
    color: var(--text-secondary);
}

.title-icon {
    font-size: 0.9rem;
}

.events-list {
    @apply flex flex-col gap-2;
}

.event-item {
    @apply flex items-center gap-2 p-2 rounded-lg transition-colors;
    background: rgba(255, 182, 193, 0.08);
}

.event-item:hover {
    background: rgba(255, 182, 193, 0.2);
}

.event-item.is-today {
    background: rgba(255, 182, 193, 0.25);
    border: 1px solid var(--tape-pink);
}

.event-icon {
    font-size: 1.1rem;
    flex-shrink: 0;
}

.event-info {
    @apply flex-1 min-w-0 flex flex-col;
}

.event-name {
    font-size: 0.85rem;
    color: var(--text-primary);
    font-weight: 500;
    @apply truncate;
}

.event-date {
    font-size: 0.7rem;
    color: var(--text-light);
}

.event-countdown {
    @apply flex-shrink-0 px-2 py-0.5 rounded-full text-xs;
    background: var(--sticker-yellow);
    color: var(--text-secondary);
}

.event-countdown.today {
    background: var(--tape-pink);
    color: white;
}

.no-events {
    @apply text-center py-4;
    font-size: 0.8rem;
    color: var(--text-light);
}
</style>
