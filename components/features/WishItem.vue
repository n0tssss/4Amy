<template>
    <div class="flex items-start gap-4 group">
        <!-- 复选框 -->
        <button
            @click="$emit('toggle')"
            class="wish-check"
            :class="{ checked: wish.status === 'completed' }"
        >
            <svg
                v-if="wish.status === 'completed'"
                class="w-4 h-4 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="3"
                    d="M5 13l4 4L19 7"
                />
            </svg>
        </button>

        <!-- 内容 -->
        <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
                <h3
                    class="font-bold"
                    :class="{
                        'line-through opacity-60': wish.status === 'completed'
                    }"
                >
                    {{ wish.title }}
                </h3>
                <span v-if="wish.isMilestone" class="text-lg" title="里程碑"
                    >⭐</span
                >
            </div>

            <p
                v-if="wish.description"
                class="text-sm opacity-70 mb-2 line-clamp-2"
            >
                {{ wish.description }}
            </p>

            <div class="flex flex-wrap items-center gap-2 text-xs opacity-60">
                <!-- 分类 -->
                <span v-if="category" class="category-tag">
                    {{ category.icon }} {{ category.name }}
                </span>
                <span v-else-if="wish.category" class="category-tag">
                    {{ wish.category }}
                </span>

                <!-- 记录人和时间 -->
                <span class="flex items-center gap-1">
                    <img
                        v-if="wish.user?.avatar"
                        :src="wish.user.avatar"
                        class="w-4 h-4 rounded-full"
                    />
                    <span>{{ wish.user?.nickname || "未知" }}</span>
                    <span class="opacity-60">·</span>
                    <span>{{ formatDate(wish.createdAt) }}</span>
                </span>

                <!-- 完成时间 -->
                <span
                    v-if="wish.completedAt"
                    class="flex items-center gap-1 text-green-600"
                >
                    ✅ {{ formatDate(wish.completedAt) }} 完成
                </span>
            </div>

            <!-- 完成感想 -->
            <div
                v-if="wish.completedNote && wish.status === 'completed'"
                class="completed-note"
            >
                <p class="text-sm opacity-80">💭 {{ wish.completedNote }}</p>
            </div>
        </div>

        <!-- 操作 -->
        <div
            class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
            <button
                v-if="wish.status !== 'completed'"
                @click="$emit('complete')"
                class="action-btn success"
                title="完成"
            >
                ✅
            </button>
            <button @click="$emit('edit')" class="action-btn" title="编辑">
                ✏️
            </button>
            <button
                @click="$emit('delete')"
                class="action-btn danger"
                title="删除"
            >
                🗑️
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Wish } from "~/types";

interface WishCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
}

defineProps<{
    wish: Wish;
    category?: WishCategory | null;
}>();

defineEmits<{
    toggle: [];
    edit: [];
    delete: [];
    complete: [];
}>();

function formatDate(date: string) {
    return new Date(date).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}
</script>

<style scoped>
.wish-check {
    @apply flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all mt-1;
    border: 3px solid var(--tape-yellow);
}

.wish-check:hover {
    border-color: var(--tape-pink);
}

.wish-check.checked {
    background: #2ecc71;
    border-color: #2ecc71;
}

.category-tag {
    @apply px-2 py-0.5 rounded-full;
    background: var(--sticker-blue);
}

.completed-note {
    @apply mt-2 p-3 rounded-xl;
    background: rgba(46, 204, 113, 0.1);
}

.action-btn {
    @apply p-2 rounded-lg transition-all opacity-60;
}

.action-btn:hover {
    @apply opacity-100;
    background: rgba(255, 255, 255, 0.5);
}

.action-btn.success:hover {
    background: rgba(46, 204, 113, 0.2);
}

.action-btn.danger:hover {
    background: rgba(231, 76, 60, 0.2);
}
</style>
