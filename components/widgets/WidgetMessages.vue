<template>
    <div class="widget-messages">
        <div class="widget-card">
            <!-- 标题 -->
            <div class="widget-header">
                <span class="widget-icon">💌</span>
                <span class="widget-title">最新留言</span>
                <NuxtLink to="/messages" class="view-all">查看全部</NuxtLink>
            </div>

            <!-- 留言列表 -->
            <div v-if="messages.length" class="messages-list">
                <div
                    v-for="message in messages"
                    :key="message.id"
                    class="message-item"
                    @click="goToMessage(message.id)"
                >
                    <img
                        v-if="message.user?.avatar"
                        :src="message.user.avatar"
                        class="message-avatar"
                    />
                    <div class="message-content">
                        <div class="message-text">{{ message.content }}</div>
                        <div class="message-meta">
                            <span class="message-author">{{
                                message.user?.nickname || "匿名"
                            }}</span>
                            <span class="message-time">{{
                                formatTime(message.createdAt)
                            }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 空状态 -->
            <div v-else class="empty-state">
                <span class="empty-icon">💭</span>
                <span class="empty-text">还没有留言哦~</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
interface Message {
    id: number;
    content: string;
    createdAt: string;
    user?: {
        nickname: string;
        avatar: string;
    };
}

const { onRefresh } = useDataRefresh();
const messages = ref<Message[]>([]);

// 加载最新留言
async function loadMessages() {
    try {
        const res = await $fetch("/api/messages");
        if (res?.success && Array.isArray(res?.data)) {
            messages.value = res.data.slice(0, 5);
        }
    } catch (e) {
        console.error("加载留言失败:", e);
    }
}

// 跳转到留言页面并高亮
function goToMessage(id: number) {
    navigateTo(`/messages?highlight=${id}`);
}

function formatTime(dateStr: string) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
    return date.toLocaleDateString("zh-CN");
}

// 监听留言数据刷新
onRefresh(["messages", "showcase"], loadMessages);

onMounted(() => {
    loadMessages();
});
</script>

<style scoped>
.widget-messages {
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

/* 留言列表 */
.messages-list {
    @apply flex flex-col gap-3;
}

.message-item {
    @apply flex gap-3 p-2 rounded-lg transition-colors cursor-pointer;
}

.message-item:hover {
    background: rgba(255, 182, 193, 0.15);
}

.message-avatar {
    @apply w-9 h-9 rounded-full flex-shrink-0;
    border: 2px solid var(--tape-pink);
}

.message-content {
    @apply flex-1 min-w-0;
}

.message-text {
    @apply text-sm line-clamp-2 mb-1;
    color: var(--text-primary);
    line-height: 1.4;
}

.message-meta {
    @apply flex items-center gap-2 text-xs;
    color: var(--text-light);
}

.message-author {
    color: var(--text-secondary);
    font-weight: 500;
}

.message-time {
    @apply ml-auto;
    opacity: 0.7;
}

/* 空状态 */
.empty-state {
    @apply flex flex-col items-center justify-center py-6;
}

.empty-icon {
    font-size: 2rem;
    margin-bottom: 0.5rem;
    opacity: 0.5;
}

.empty-text {
    font-size: 0.85rem;
    color: var(--text-light);
}
</style>
