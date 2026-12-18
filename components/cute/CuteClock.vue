<template>
    <div class="cute-clock">
        <!-- 左边睡觉的狗狗 -->
        <div class="clock-dog clock-dog-left">
            <img src="/maltese/睡觉.gif" alt="睡觉的狗狗" />
        </div>

        <!-- 时钟主体 -->
        <div class="clock-body">
            <div class="clock-time">
                <span class="time-hours">{{ hours }}</span>
                <span class="time-separator">{{ showColon ? "꩜" : "꩜" }}</span>
                <span class="time-minutes">{{ minutes }}</span>
            </div>
            <div class="clock-date">{{ month }}-{{ day }}　{{ weekday }}</div>
        </div>

        <!-- 右边睡觉的狗狗 -->
        <div class="clock-dog clock-dog-right">
            <img src="/maltese/躺.gif" alt="躺着的狗狗" />
        </div>
    </div>
</template>

<script setup lang="ts">
const now = ref(new Date());
const showColon = ref(true);

const hours = computed(() => String(now.value.getHours()).padStart(2, "0"));
const minutes = computed(() => String(now.value.getMinutes()).padStart(2, "0"));
const month = computed(() => String(now.value.getMonth() + 1).padStart(2, "0"));
const day = computed(() => String(now.value.getDate()).padStart(2, "0"));

const weekdays = [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六"
];
const weekday = computed(() => weekdays[now.value.getDay()]);

let timer: ReturnType<typeof setInterval>;

onMounted(() => {
    timer = setInterval(() => {
        now.value = new Date();
        showColon.value = !showColon.value;
    }, 1000);
});

onUnmounted(() => {
    clearInterval(timer);
});
</script>

<style scoped>
.cute-clock {
    @apply flex items-center justify-center gap-4;
}

.clock-body {
    @apply relative py-4 px-10 text-center;
    background: linear-gradient(135deg, #fff8e8 0%, #ffeed8 100%);
    border-radius: 40px;
    border: 3px solid rgba(255, 200, 150, 0.5);
    box-shadow:
        0 4px 20px rgba(200, 150, 100, 0.2),
        inset 0 2px 10px rgba(255, 255, 255, 0.8);
}

.clock-time {
    @apply flex items-center justify-center gap-1;
    font-family: "ZCOOL KuaiLe", cursive;
}

.time-hours,
.time-minutes {
    font-size: 3.5rem;
    font-weight: bold;
    color: #d4a574;
    text-shadow: 2px 2px 0 rgba(255, 220, 180, 0.8);
    line-height: 1;
}

.time-separator {
    font-size: 2rem;
    color: #e8b888;
    animation: blink 1s ease-in-out infinite;
    margin: 0 4px;
}

@keyframes blink {
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0.3;
    }
}

.clock-date {
    @apply text-sm mt-1;
    color: #a89078;
    letter-spacing: 2px;
}

.clock-dog {
    @apply relative;
}

.clock-dog img {
    width: 80px;
    height: auto;
    filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.1));
}

.clock-dog-left img {
    transform: scaleX(1);
}

.clock-dog-right img {
    transform: scaleX(-1);
}

/* 响应式 */
@media (max-width: 640px) {
    .clock-body {
        @apply py-3 px-6;
    }

    .time-hours,
    .time-minutes {
        font-size: 2.5rem;
    }

    .clock-dog img {
        width: 50px;
    }
}
</style>
