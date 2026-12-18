<template>
    <div class="floating-decos pointer-events-none">
        <!-- 星星装饰 -->
        <span
            v-for="(star, i) in stars"
            :key="`star-${i}`"
            class="deco-star"
            :style="{
                top: star.top,
                left: star.left,
                right: star.right,
                '--delay': `${star.delay}s`,
                fontSize: `${star.size}rem`
            }"
        >
            ✨
        </span>

        <!-- 爱心装饰 -->
        <span
            v-for="(heart, i) in hearts"
            :key="`heart-${i}`"
            class="deco-heart"
            :style="{
                top: heart.top,
                left: heart.left,
                right: heart.right,
                '--delay': `${heart.delay}s`,
                '--rotation': `${heart.rotation}deg`
            }"
        >
            💕
        </span>

        <!-- 自定义装饰 -->
        <slot />
    </div>
</template>

<script setup lang="ts">
interface DecoItem {
    top?: string;
    left?: string;
    right?: string;
    delay: number;
    size?: number;
    rotation?: number;
}

withDefaults(
    defineProps<{
        stars?: DecoItem[];
        hearts?: DecoItem[];
    }>(),
    {
        stars: () => [
            { top: "10%", left: "5%", delay: 0, size: 1.2 },
            { top: "20%", right: "8%", delay: 0.5, size: 1 },
            { top: "60%", left: "3%", delay: 1, size: 0.9 },
            { top: "80%", right: "5%", delay: 1.5, size: 1.1 }
        ],
        hearts: () => [
            { top: "15%", right: "3%", delay: 0.3, rotation: 10 },
            { top: "70%", left: "8%", delay: 0.8, rotation: -15 }
        ]
    }
);
</script>

<style scoped>
.floating-decos {
    @apply fixed inset-0 z-0 overflow-hidden;
}
</style>
