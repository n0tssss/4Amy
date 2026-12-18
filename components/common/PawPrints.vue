<template>
    <ClientOnly>
        <div class="paw-background">
            <div class="paw-container">
                <!-- 10 列脚印轨道，铺满全屏 -->
                <div
                    v-for="col in 10"
                    :key="col"
                    class="paw-track"
                    :style="{ '--col': col }"
                >
                    <!-- 每列交替的单个脚印 -->
                    <div
                        v-for="step in 30"
                        :key="step"
                        class="paw"
                        :class="step % 2 === 1 ? 'paw-left' : 'paw-right'"
                        :style="{
                            '--step': step,
                            '--delay': (col - 1) * 30 + (31 - step)
                        }"
                    ></div>
                </div>
            </div>
        </div>
    </ClientOnly>
</template>

<script setup lang="ts">
// 纯 CSS 动画组件
</script>

<style scoped>
.paw-background {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
}

.paw-container {
    position: absolute;
    top: -400px;
    left: -400px;
    right: -400px;
    bottom: -400px;
    transform: rotate(-40deg);
    transform-origin: center center;
}

.paw-track {
    position: absolute;
    top: 0;
    left: calc((var(--col) - 1) * 320px);
    width: 100px;
}

.paw {
    position: absolute;
    width: 32px;
    height: 32px;
    /* 每个脚印的垂直位置 */
    top: calc((var(--step) - 1) * 70px);
    opacity: 0;
    animation: paw-appear 5s ease-in-out infinite;
    animation-delay: calc(var(--delay) * 0.12s - 40s);
    background-image: url("/images/paw.png");
    background-size: contain;
    background-repeat: no-repeat;
}

/* 左脚 - 偏左 */
.paw-left {
    left: 0;
    transform: rotate(12deg);
}

/* 右脚 - 偏右 */
.paw-right {
    left: 35px;
    transform: rotate(-12deg);
}

@keyframes paw-appear {
    0%,
    55% {
        opacity: 0.09;
    }
    100% {
        opacity: 0;
    }
}
</style>
