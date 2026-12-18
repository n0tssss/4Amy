<template>
    <ClientOnly>
        <div class="widget-wallpaper">
            <div class="widget-card">
                <!-- 壁纸轮播 -->
                <div
                    class="wallpaper-container"
                    @mouseenter="isHovering = true"
                    @mouseleave="isHovering = false"
                >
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
                        <span class="quote-text">{{ currentSweetWord }}</span>
                    </div>

                    <!-- 左右切换按钮 - 悬停显示 -->
                    <Transition name="fade">
                        <div
                            v-if="isHovering && wallpapers.length > 1"
                            class="nav-buttons"
                        >
                            <button class="nav-btn prev" @click="prev">
                                ‹
                            </button>
                            <button class="nav-btn next" @click="goNext">
                                ›
                            </button>
                        </div>
                    </Transition>

                    <!-- 进度条 -->
                    <div v-if="wallpapers.length > 1" class="progress-bar">
                        <div
                            class="progress-fill"
                            :class="{ 'is-animating': isAnimating }"
                            :style="progressStyle"
                        />
                    </div>
                </div>
            </div>
        </div>
    </ClientOnly>
</template>

<script setup lang="ts">
const { getRandomSweetWord } = useSettings();

// 壁纸列表
const wallpapers = ref<string[]>([]);
const currentIndex = ref(0);
const currentSweetWord = ref("");
const isHovering = ref(false);
const isAnimating = ref(false);
const progressKey = ref(0);

const INTERVAL = 5000; // 5秒

// 加载壁纸
async function loadWallpapers() {
    try {
        const res = await $fetch("/api/wallpapers");
        if (res?.success && res?.data?.wallpapers) {
            wallpapers.value = res.data.wallpapers;
        }
    } catch (e) {
        console.error("加载壁纸失败:", e);
        wallpapers.value = ["/wallpaper/划船.jpg"];
    }
}

// 切换到下一张
function goNext() {
    currentIndex.value = (currentIndex.value + 1) % wallpapers.value.length;
    refreshSweetWord();
    resetProgress();
}

// 切换到上一张
function prev() {
    currentIndex.value =
        (currentIndex.value - 1 + wallpapers.value.length) %
        wallpapers.value.length;
    refreshSweetWord();
    resetProgress();
}

// 刷新甜蜜话语
function refreshSweetWord() {
    currentSweetWord.value = getRandomSweetWord();
}

// 重置进度条
function resetProgress() {
    isAnimating.value = false;
    progressKey.value++;
    // 强制重新触发动画
    nextTick(() => {
        isAnimating.value = true;
    });
}

// 进度条样式
const progressStyle = computed(() => ({
    "--progress-key": progressKey.value,
    "--duration": `${INTERVAL}ms`
}));

// 自动轮播定时器
let timer: ReturnType<typeof setInterval> | null = null;

function startAutoplay() {
    if (wallpapers.value.length > 1) {
        stopAutoplay();
        isAnimating.value = true;
        timer = setInterval(goNext, INTERVAL);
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
</script>

<style scoped>
.widget-wallpaper {
    @apply w-full;
}

.widget-card {
    @apply relative overflow-hidden;
    background: var(--bg-paper);
    border-radius: 16px;
    box-shadow: var(--shadow-sticker);
}

.wallpaper-container {
    @apply relative;
    aspect-ratio: 1 / 1;
    border-radius: 16px;
    overflow: hidden;
}

.wallpaper-slide {
    @apply absolute inset-0;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

/* 壁纸切换动画 */
.wallpaper-fade-enter-active,
.wallpaper-fade-leave-active {
    transition: opacity 0.8s ease;
}

.wallpaper-fade-enter-from,
.wallpaper-fade-leave-to {
    opacity: 0;
}

/* 毛玻璃甜蜜话语 - 顶部位置 */
.glass-quote {
    @apply absolute z-10;
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    padding: 8px 20px;
    background: rgba(255, 255, 255, 0.35);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.5);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    white-space: nowrap;
    max-width: 90%;
}

.quote-text {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 1rem;
    color: rgba(80, 50, 50, 0.95);
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.9);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

/* 左右切换按钮 */
.nav-buttons {
    @apply absolute inset-0 z-20 flex items-center justify-between px-2 pointer-events-none;
}

.nav-btn {
    @apply w-8 h-8 rounded-full flex items-center justify-center text-xl text-white transition-all pointer-events-auto;
    background: rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(4px);
    border: none;
    cursor: pointer;
}

.nav-btn:hover {
    background: rgba(0, 0, 0, 0.5);
    transform: scale(1.1);
}

/* 进度条 */
.progress-bar {
    @apply absolute bottom-0 left-0 right-0 z-20;
    height: 4px;
    background: rgba(255, 255, 255, 0.3);
}

.progress-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(
        90deg,
        #ffb6c1 0%,
        #ff91a4 50%,
        #ffc0cb 100%
    );
    border-radius: 0 2px 2px 0;
    box-shadow: 0 0 8px rgba(255, 145, 164, 0.6);
}

.progress-fill.is-animating {
    animation: progress-grow var(--duration, 5000ms) linear forwards;
}

@keyframes progress-grow {
    from {
        width: 0%;
    }
    to {
        width: 100%;
    }
}

/* 淡入淡出 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
