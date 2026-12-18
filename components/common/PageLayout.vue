<template>
    <div class="page-layout">
        <!-- 页面标题 -->
        <PageHeader
            v-if="title"
            :title="title"
            :subtitle="subtitle"
            :icon="icon"
            :color="color"
            :tape-color="tapeColor"
            :show-back="showBack"
        >
            <template #actions>
                <slot name="actions" />
            </template>
        </PageHeader>

        <!-- 页面内容 -->
        <div class="page-content">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        title?: string;
        subtitle?: string;
        icon?: string;
        color?: "pink" | "blue" | "yellow" | "mint" | "purple";
        tapeColor?: "pink" | "blue" | "yellow" | "mint" | "purple";
        showBack?: boolean;
    }>(),
    {
        icon: "📄",
        color: "pink",
        tapeColor: "mint",
        showBack: true
    }
);
</script>

<style scoped>
.page-layout {
    @apply w-full;
}

.page-content {
    @apply w-full;
}
</style>
