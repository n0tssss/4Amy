<template>
    <div class="wallpaper-carousel">
        <!-- 壁纸轮播 -->
        <div class="carousel-container">
            <transition-group name="wallpaper-fade">
                <div
                    v-for="(wallpaper, index) in wallpapers"
                    v-show="index === currentIndex"
                    :key="wallpaper"
                    class="wallpaper-slide"
                    :style="{ backgroundImage: `url(${wallpaper})` }"
                />
            </transition-group>

            <!-- 毛玻璃甜蜜话语 -->
            <div class="glass-quote">
                <div class="quote-inner">
                    <span class="quote-icon">💕</span>
                    <p class="quote-text">{{ currentSweetWord }}</p>
                    <span class="quote-icon">💕</span>
                </div>
            </div>

            <!-- 轮播指示器 -->
            <div v-if="wallpapers.length > 1" class="carousel-indicators">
                <button
                    v-for="(_, index) in wallpapers"
                    :key="index"
                    class="indicator"
                    :class="{ active: index === currentIndex }"
                    @click="goTo(index)"
                />
            </div>

            <!-- 导航按钮 -->
            <button
                v-if="wallpapers.length > 1"
                class="nav-btn prev"
                @click="prev"
            >
                ‹
            </button>
            <button
                v-if="wallpapers.length > 1"
                class="nav-btn next"
                @click="next"
            >
                ›
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        autoplay?: boolean;
        interval?: number;
    }>(),
    {
        autoplay: true,
        interval: 8000
    }
);

const { getRandomSweetWord } = useSettings();

// 壁纸列表
const wallpapers = ref<string[]>([]);
const currentIndex = ref(0);
const currentSweetWord = ref("");

// 加载壁纸
async function loadWallpapers() {
    try {
        const res = await $fetch("/api/wallpapers");
        if (res?.success && res?.data?.wallpapers) {
            wallpapers.value = res.data.wallpapers;
        }
    } catch (e) {
        console.error("加载壁纸失败:", e);
        // 默认壁纸
        wallpapers.value = ["/wallpaper/划船.jpg"];
    }
}

// 切换到下一张
function next() {
    currentIndex.value = (currentIndex.value + 1) % wallpapers.value.length;
    refreshSweetWord();
}

// 切换到上一张
function prev() {
    currentIndex.value =
        (currentIndex.value - 1 + wallpapers.value.length) %
        wallpapers.value.length;
    refreshSweetWord();
}

// 跳转到指定索引
function goTo(index: number) {
    currentIndex.value = index;
    refreshSweetWord();
}

// 刷新甜蜜话语
function refreshSweetWord() {
    currentSweetWord.value = getRandomSweetWord();
}

// 自动轮播
let timer: ReturnType<typeof setInterval> | null = null;

function startAutoplay() {
    if (props.autoplay && wallpapers.value.length > 1) {
        timer = setInterval(next, props.interval);
    }
}

function stopAutoplay() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

onMounted(async () => {
    await loadWallpapers();
    refreshSweetWord();
    startAutoplay();
});

onUnmounted(() => {
    stopAutoplay();
});

// 鼠标悬停时暂停
const onMouseEnter = () => stopAutoplay();
const onMouseLeave = () => startAutoplay();
</script>

<style scoped>
.wallpaper-carousel {
    @apply relative w-full h-full overflow-hidden;
    border-radius: 16px;
    box-shadow:
        0 8px 32px rgba(0, 0, 0, 0.15),
        inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.carousel-container {
    @apply relative w-full h-full;
}

/* 壁纸幻灯片 */
.wallpaper-slide {
    @apply absolute inset-0;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

/* 壁纸切换动画 */
.wallpaper-fade-enter-active,
.wallpaper-fade-leave-active {
    transition: opacity 1.2s ease;
}

.wallpaper-fade-enter-from,
.wallpaper-fade-leave-to {
    opacity: 0;
}

/* 毛玻璃甜蜜话语 - 底部位置 */
.glass-quote {
    @apply absolute z-10;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    padding: 12px 28px;
    background: rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-radius: 30px;
    border: 1px solid rgba(255, 255, 255, 0.5);
    box-shadow:
        0 4px 20px rgba(0, 0, 0, 0.1),
        inset 0 0 10px rgba(255, 255, 255, 0.2);
    white-space: nowrap;
    max-width: 90%;
}

.quote-inner {
    @apply flex items-center gap-2;
}

.quote-icon {
    font-size: 1rem;
    flex-shrink: 0;
    animation: pulse-love 2s ease-in-out infinite;
}

.quote-text {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 1.1rem;
    color: rgba(80, 50, 50, 0.95);
    text-shadow: 0 1px 3px rgba(255, 255, 255, 0.9);
    white-space: nowrap;
    letter-spacing: 0.08em;
}

/* 轮播指示器 */
.carousel-indicators {
    @apply absolute bottom-4 left-1/2 flex gap-2 z-20;
    transform: translateX(-50%);
}

.indicator {
    @apply w-2 h-2 rounded-full transition-all duration-300;
    background: rgba(255, 255, 255, 0.5);
    border: none;
    cursor: pointer;
}

.indicator.active {
    @apply w-6;
    background: rgba(255, 255, 255, 0.9);
}

.indicator:hover:not(.active) {
    background: rgba(255, 255, 255, 0.7);
}

/* 导航按钮 */
.nav-btn {
    @apply absolute top-1/2 z-20 w-10 h-10 flex items-center justify-center;
    transform: translateY(-50%);
    background: rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.4);
    border-radius: 50%;
    color: rgba(80, 50, 50, 0.8);
    font-size: 1.5rem;
    cursor: pointer;
    opacity: 0;
    transition: all 0.3s ease;
}

.wallpaper-carousel:hover .nav-btn {
    opacity: 1;
}

.nav-btn:hover {
    background: rgba(255, 255, 255, 0.5);
    transform: translateY(-50%) scale(1.1);
}

.nav-btn.prev {
    left: 12px;
}

.nav-btn.next {
    right: 12px;
}

/* 动画 */
@keyframes float-gentle {
    0%,
    100% {
        transform: translate(-50%, -50%) translateY(0);
    }
    50% {
        transform: translate(-50%, -50%) translateY(-8px);
    }
}

@keyframes pulse-love {
    0%,
    100% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.15);
    }
}

/* 响应式 */
@media (max-width: 768px) {
    .glass-quote {
        padding: 14px 24px;
        max-width: 90%;
    }

    .quote-text {
        font-size: 1rem;
    }

    .nav-btn {
        @apply w-8 h-8;
        font-size: 1.25rem;
    }
}
</style>
