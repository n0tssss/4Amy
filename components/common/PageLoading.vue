<template>
    <Teleport to="body">
        <Transition name="loading-fade">
            <div v-if="isLoading" class="page-loading">
                <!-- 背景 -->
                <div class="loading-bg"></div>

                <!-- 加载内容 -->
                <div class="loading-content">
                    <!-- 两只小狗动画 -->
                    <div class="loading-dogs">
                        <img
                            :src="settings.gif_loading_golden"
                            alt="小金毛"
                            class="dog dog-left"
                        />
                        <img
                            :src="settings.gif_loading_white"
                            alt="小白"
                            class="dog dog-right"
                        />
                    </div>

                    <!-- 加载文字 -->
                    <div class="loading-text">
                        <span class="dot">正</span>
                        <span class="dot">在</span>
                        <span class="dot">加</span>
                        <span class="dot">载</span>
                        <span class="dot dot-bounce">.</span>
                        <span
                            class="dot dot-bounce"
                            style="animation-delay: 0.1s"
                            >.</span
                        >
                        <span
                            class="dot dot-bounce"
                            style="animation-delay: 0.2s"
                            >.</span
                        >
                    </div>

                    <!-- 加载进度条 -->
                    <div class="loading-bar">
                        <div
                            class="loading-bar-fill"
                            :style="{ width: progress + '%' }"
                        ></div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
const { settings } = useSettings();

const props = defineProps<{
    minDuration?: number;
}>();

const isLoading = ref(true);
const progress = ref(0);

// 模拟加载进度
let progressInterval: NodeJS.Timeout | null = null;
let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;
let finished = false;

function onWindowLoad() {
    if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
    }
    hideTimer = setTimeout(finishLoading, props.minDuration || 300);
}

onMounted(() => {
    // 开始进度动画
    progressInterval = setInterval(() => {
        if (progress.value < 90) {
            progress.value += Math.random() * 15;
        }
    }, 200);

    // 监听页面加载完成
    if (document.readyState === "complete") {
        // 已经加载完成，但给一个最小显示时间
        hideTimer = setTimeout(finishLoading, props.minDuration || 800);
    } else {
        window.addEventListener("load", onWindowLoad, { once: true });
        // 大体积动画图片或外部字体不应让加载遮罩一直挡住页面。
        fallbackTimer = setTimeout(
            finishLoading,
            Math.max(props.minDuration || 800, 3000)
        );
    }
});

function finishLoading() {
    if (finished) return;
    finished = true;
    if (fallbackTimer) clearTimeout(fallbackTimer);
    if (progressInterval) {
        clearInterval(progressInterval);
    }
    progress.value = 100;

    hideTimer = setTimeout(() => {
        isLoading.value = false;
    }, 300);
}

onUnmounted(() => {
    if (fallbackTimer) clearTimeout(fallbackTimer);
    if (hideTimer) clearTimeout(hideTimer);
    if (progressInterval) {
        clearInterval(progressInterval);
    }
    window.removeEventListener("load", onWindowLoad);
});
</script>

<style scoped>
.page-loading {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
}

.loading-bg {
    position: absolute;
    inset: 0;
    background: linear-gradient(
        135deg,
        #fff8f0 0%,
        #f5e6d3 30%,
        #e8d4b8 60%,
        #ffd4d8 100%
    );
    background-size: 200% 200%;
    animation: gradient-shift 4s ease infinite;
}

@keyframes gradient-shift {
    0%,
    100% {
        background-position: 0% 50%;
    }
    50% {
        background-position: 100% 50%;
    }
}

.loading-content {
    position: relative;
    z-index: 1;
    text-align: center;
}

.loading-dogs {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 20px;
    margin-bottom: 30px;
}

.dog {
    width: 80px;
    height: 80px;
    filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.2));
}

.dog-left {
    animation: bounce-left 1s ease-in-out infinite;
}

.dog-right {
    animation: bounce-right 1s ease-in-out infinite;
    animation-delay: 0.5s;
}

@keyframes bounce-left {
    0%,
    100% {
        transform: translateY(0) rotate(-5deg);
    }
    50% {
        transform: translateY(-15px) rotate(5deg);
    }
}

@keyframes bounce-right {
    0%,
    100% {
        transform: translateY(0) rotate(5deg);
    }
    50% {
        transform: translateY(-15px) rotate(-5deg);
    }
}

.loading-text {
    font-size: 24px;
    font-weight: bold;
    color: #5d4e37;
    margin-bottom: 20px;
}

.dot {
    display: inline-block;
}

.dot-bounce {
    animation: dot-bounce 0.6s ease-in-out infinite;
}

@keyframes dot-bounce {
    0%,
    100% {
        transform: translateY(0);
    }
    50% {
        transform: translateY(-8px);
    }
}

.loading-bar {
    width: 200px;
    height: 6px;
    background: rgba(93, 78, 55, 0.15);
    border-radius: 3px;
    overflow: hidden;
    margin: 0 auto;
}

.loading-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #e8d4b8, #ffb5ba);
    border-radius: 3px;
    transition: width 0.3s ease;
    box-shadow: 0 0 10px rgba(232, 212, 184, 0.5);
}

/* 淡出动画 */
.loading-fade-enter-active,
.loading-fade-leave-active {
    transition: all 0.5s ease;
}

.loading-fade-enter-from,
.loading-fade-leave-to {
    opacity: 0;
}

.loading-fade-leave-to .loading-content {
    transform: scale(1.1);
    opacity: 0;
}
</style>
