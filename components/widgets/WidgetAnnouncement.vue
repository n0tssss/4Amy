<template>
    <div class="widget-announcement">
        <div class="widget-card">
            <!-- 标题 -->
            <div class="widget-header">
                <span class="widget-icon">📢</span>
                <span class="widget-title">最新公告</span>
                <NuxtLink to="/announcements" class="view-all">查看全部</NuxtLink>
            </div>

            <!-- 公告列表 -->
            <div v-if="announcements.length" class="announcements-list">
                <div
                    v-for="announcement in announcements"
                    :key="announcement.id"
                    class="announcement-item"
                    @click="goToAnnouncement(announcement.id)"
                >
                    <!-- 置顶图钉 - 右上角 -->
                    <span v-if="announcement.isPinned" class="pin-icon">📌</span>
                    <div class="announcement-meta">
                        <span v-if="announcement.category" class="announcement-category">
                            {{ announcement.category.icon }}
                        </span>
                    </div>
                    <div class="announcement-content">
                        <div class="announcement-title">{{ announcement.title }}</div>
                        <div class="announcement-info">
                            <span class="announcement-date">{{ formatTime(announcement.createdAt) }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 空状态 -->
            <div v-else class="empty-state">
                <span class="empty-icon">📭</span>
                <span class="empty-text">暂无公告</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
interface Announcement {
    id: string;
    title: string;
    createdAt: string;
    isPinned: boolean;
    category?: {
        icon: string;
        name: string;
    } | null;
}

const { onRefresh } = useDataRefresh();
const announcements = ref<Announcement[]>([]);

// 加载最新公告
async function loadAnnouncements() {
    try {
        const res = await $fetch("/api/announcements", {
            params: { pageSize: 3 }
        });
        if (res?.success && res?.data?.items) {
            announcements.value = res.data.items;
        }
    } catch (e) {
        console.error("加载公告失败:", e);
    }
}

// 跳转到公告页面
function goToAnnouncement(id: string) {
    navigateTo(`/announcements?id=${id}`);
}

function formatTime(dateStr: string) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
    return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}

// 监听公告数据刷新
onRefresh("announcements", loadAnnouncements);

onMounted(() => {
    loadAnnouncements();
});
</script>

<style scoped>
.widget-announcement {
    @apply w-full;
}

.widget-card {
    @apply p-4;
    background: var(--bg-paper);
    border-radius: 16px;
    box-shadow: var(--shadow-sticker);
}

.widget-header {
    @apply flex items-center gap-2 mb-3;
}

.widget-icon {
    font-size: 1.1rem;
}

.widget-title {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 1.1rem;
    color: var(--text-primary);
}

.view-all {
    @apply ml-auto text-xs px-2 py-1 rounded-full transition-all;
    color: var(--text-pink);
    background: var(--sticker-pink);
}

.view-all:hover {
    transform: translateX(2px);
}

/* 公告列表 */
.announcements-list {
    @apply flex flex-col gap-2;
}

.announcement-item {
    @apply relative flex gap-2 p-2 rounded-lg transition-colors cursor-pointer;
}

.announcement-item:hover {
    background: rgba(100, 180, 246, 0.15);
}

.pin-icon {
    @apply absolute top-1 right-1;
    font-size: 0.7rem;
}

.announcement-meta {
    @apply flex flex-col items-center gap-1 flex-shrink-0;
    width: 24px;
}

.announcement-category {
    font-size: 1rem;
}

.announcement-content {
    @apply flex-1 min-w-0;
}

.announcement-title {
    @apply text-sm line-clamp-1 mb-1 font-medium;
    color: var(--text-primary);
}

.announcement-info {
    @apply flex items-center gap-2 text-xs;
    color: var(--text-light);
}

/* 空状态 */
.empty-state {
    @apply flex flex-col items-center justify-center py-4;
}

.empty-icon {
    font-size: 1.5rem;
    margin-bottom: 0.25rem;
    opacity: 0.5;
}

.empty-text {
    font-size: 0.8rem;
    color: var(--text-light);
}
</style>
