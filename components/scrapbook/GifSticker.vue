<template>
    <div
        class="gif-sticker"
        :class="[sizeClass, { 'float-gentle': float }]"
        :style="{ '--rotation': `${rotation}deg` }"
    >
        <div class="gif-inner">
            <img :src="src" :alt="alt" />
        </div>
        <!-- 装饰蝴蝶结 -->
        <span v-if="ribbon" class="ribbon">🎀</span>
    </div>
</template>

<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        src: string;
        alt?: string;
        size?: "sm" | "md" | "lg" | "xl";
        rotation?: number;
        float?: boolean;
        ribbon?: boolean;
    }>(),
    {
        alt: "GIF",
        size: "md",
        rotation: 0,
        float: true,
        ribbon: true
    }
);

const sizeClass = computed(() => `gif-${props.size}`);
</script>

<style scoped>
.gif-sticker {
    @apply relative inline-block;
    transform: rotate(var(--rotation, 0deg));
}

.gif-inner {
    @apply relative overflow-hidden;
    background: white;
    border: 3px solid var(--tape-pink);
    border-radius: 16px;
    box-shadow: var(--shadow-sticker);
}

.gif-inner img {
    @apply w-full h-full object-contain;
}

.ribbon {
    @apply absolute -top-2 -right-1 text-xl;
    filter: drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.1));
}

/* 尺寸 */
.gif-sm .gif-inner {
    @apply w-16 h-16 p-1;
}

.gif-md .gif-inner {
    @apply w-24 h-24 p-1.5;
}

.gif-lg .gif-inner {
    @apply w-32 h-32 p-2;
}

.gif-xl .gif-inner {
    @apply w-40 h-40 p-2;
}
</style>
