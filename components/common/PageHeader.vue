<template>
    <StickerCard
        :color="color"
        :rotation="-1"
        tape
        :tape-color="tapeColor"
        class="mb-6"
    >
        <div class="header-wrapper">
            <div class="header-left">
                <!-- 返回按钮 -->
                <button
                    v-if="showBack"
                    @click="goBack"
                    class="back-btn-inline"
                    title="返回"
                >
                    ←
                </button>
                <span class="header-icon">{{ icon }}</span>
                <div class="header-text">
                    <h1 class="header-title">{{ title }}</h1>
                    <p v-if="subtitle" class="header-subtitle">
                        {{ subtitle }}
                    </p>
                </div>
            </div>
            <div class="header-actions">
                <slot name="actions" />
            </div>
        </div>
    </StickerCard>
</template>

<script setup lang="ts">
const router = useRouter();
const route = useRoute();

const props = withDefaults(
    defineProps<{
        title: string;
        subtitle?: string;
        icon?: string;
        color?: "pink" | "blue" | "yellow" | "mint" | "purple";
        tapeColor?: "pink" | "blue" | "yellow" | "mint" | "purple";
        showBack?: boolean;
    }>(),
    {
        icon: "📄",
        color: "blue",
        tapeColor: "pink",
        showBack: true
    }
);

// 是否显示返回按钮（非首页显示）
const shouldShowBack = computed(() => {
    if (!props.showBack) return false;
    return route.path !== "/" && route.path !== "/admin";
});

function goBack() {
    if (window.history.length > 1) {
        router.back();
    } else {
        router.push("/admin");
    }
}
</script>

<style scoped>
.header-wrapper {
    @apply flex items-center justify-between gap-2;
    flex-wrap: wrap;
}

.header-left {
    @apply flex items-center gap-2 min-w-0 flex-1;
}

.header-icon {
    @apply flex-shrink-0;
    font-size: 1.75rem;
}

.header-text {
    @apply min-w-0;
}

.header-title {
    @apply font-bold truncate;
    font-family: "Ma Shan Zheng", cursive;
    font-size: 1.25rem;
}

.header-subtitle {
    @apply text-xs opacity-70 truncate;
}

.header-actions {
    @apply flex gap-2 flex-shrink-0;
}

/* 移动端按钮只显示图标 */
.header-actions :deep(.btn-primary),
.header-actions :deep(.btn-secondary) {
    @apply px-3 py-2 text-sm;
}

@media (max-width: 480px) {
    .header-icon {
        font-size: 1.5rem;
    }

    .header-title {
        font-size: 1.1rem;
    }

    .header-subtitle {
        display: none;
    }

    .header-actions :deep(.btn-primary),
    .header-actions :deep(.btn-secondary) {
        @apply px-2.5 py-2;
        font-size: 0.85rem;
    }
}

.back-btn-inline {
    @apply w-8 h-8 flex items-center justify-center rounded-full transition-all text-base flex-shrink-0;
    background: rgba(255, 255, 255, 0.7);
    color: var(--text-primary);
    border: 2px solid transparent;
}

.back-btn-inline:hover {
    background: var(--sticker-pink);
    border-color: var(--tape-pink);
    transform: translateX(-2px);
}
</style>
