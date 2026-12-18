<template>
    <div
        class="outdoor-scene absolute inset-0 overflow-hidden pointer-events-none"
    >
        <!-- 天空渐变背景 -->
        <div
            class="absolute inset-0 bg-gradient-to-b from-sky-200 via-sky-100 to-sky-50"
        ></div>

        <!-- 远处的山脉层次 -->
        <svg
            class="absolute bottom-[30%] left-0 w-full h-[40%]"
            viewBox="0 0 1440 400"
            preserveAspectRatio="none"
        >
            <!-- 最远的山（最浅） -->
            <path
                d="M0,300 Q180,200 360,280 T720,250 T1080,290 T1440,260 L1440,400 L0,400 Z"
                fill="#c7d9c7"
                opacity="0.6"
            />
            <!-- 中间的山 -->
            <path
                d="M0,320 Q200,240 400,300 T800,270 T1200,310 T1440,280 L1440,400 L0,400 Z"
                fill="#a8c5a8"
                opacity="0.7"
            />
            <!-- 最近的山（最深） -->
            <path
                d="M0,340 Q240,280 480,330 T960,300 T1440,340 L1440,400 L0,400 Z"
                fill="#7eb07e"
                opacity="0.8"
            />
        </svg>

        <!-- 云朵 -->
        <div class="clouds">
            <svg
                v-for="(cloud, i) in clouds"
                :key="i"
                class="cloud-anim absolute"
                :style="{
                    top: cloud.top + '%',
                    animationDuration: cloud.duration + 's',
                    animationDelay: cloud.delay + 's',
                    width: cloud.size + 'px',
                    opacity: cloud.opacity
                }"
                viewBox="0 0 200 80"
            >
                <ellipse cx="60" cy="50" rx="50" ry="30" fill="white" />
                <ellipse cx="100" cy="40" rx="60" ry="35" fill="white" />
                <ellipse cx="150" cy="50" rx="45" ry="28" fill="white" />
            </svg>
        </div>

        <!-- 树木（左侧） -->
        <svg
            class="absolute left-[2%] bottom-[25%] w-24 h-40"
            viewBox="0 0 100 160"
        >
            <!-- 树干 -->
            <rect x="40" y="100" width="20" height="60" fill="#8B7355" />
            <!-- 树冠 -->
            <ellipse cx="50" cy="70" rx="45" ry="55" fill="#4a7c4a" />
            <ellipse cx="30" cy="90" rx="30" ry="35" fill="#5a8c5a" />
            <ellipse cx="70" cy="85" rx="28" ry="32" fill="#5a8c5a" />
        </svg>

        <!-- 树木（右侧） -->
        <svg
            class="absolute right-[5%] bottom-[28%] w-32 h-48"
            viewBox="0 0 120 180"
        >
            <!-- 树干 -->
            <path d="M50,180 L55,100 Q60,80 70,60 L65,180 Z" fill="#9B8465" />
            <path
                d="M55,120 Q80,110 90,130"
                stroke="#9B8465"
                stroke-width="8"
                fill="none"
            />
            <!-- 树冠 -->
            <ellipse cx="60" cy="50" rx="50" ry="45" fill="#4a8c4a" />
            <ellipse cx="90" cy="70" rx="35" ry="40" fill="#5a9c5a" />
        </svg>

        <!-- 小树丛（左） -->
        <svg
            class="absolute left-[8%] bottom-[22%] w-16 h-20"
            viewBox="0 0 60 80"
        >
            <ellipse cx="30" cy="40" rx="28" ry="35" fill="#6aa66a" />
            <ellipse cx="15" cy="55" rx="15" ry="20" fill="#5a965a" />
            <ellipse cx="45" cy="50" rx="18" ry="22" fill="#5a965a" />
        </svg>

        <!-- 草地基底 -->
        <div
            class="absolute bottom-0 left-0 right-0 h-[28%] bg-gradient-to-t from-green-400 via-green-300 to-green-200"
        ></div>

        <!-- 溪流河水 -->
        <svg
            class="absolute bottom-0 left-0 w-full h-[30%]"
            viewBox="0 0 1440 300"
            preserveAspectRatio="none"
        >
            <!-- 河流主体 -->
            <path
                d="M-100,150 Q200,100 400,160 T800,120 T1200,170 T1540,130 L1540,300 L-100,300 Z"
                fill="#7dd3e8"
                opacity="0.8"
            />
            <!-- 河流高光 -->
            <path
                d="M-100,160 Q200,120 400,170 T800,140 T1200,180 T1540,150 L1540,300 L-100,300 Z"
                fill="#a5e8f4"
                opacity="0.6"
            />
            <!-- 水流波纹动画 -->
            <g class="stream-waves">
                <path
                    d="M0,180 Q50,170 100,180 T200,175 T300,182 T400,178 T500,180 T600,176 T700,182 T800,178"
                    stroke="white"
                    stroke-width="2"
                    fill="none"
                    opacity="0.4"
                    class="wave-line"
                />
            </g>
        </svg>

        <!-- 石头群 -->
        <svg
            class="absolute bottom-[8%] left-[20%] w-full h-[20%]"
            viewBox="0 0 800 200"
        >
            <!-- 大石头 -->
            <ellipse cx="100" cy="150" rx="60" ry="35" fill="#9ca3af" />
            <ellipse cx="100" cy="145" rx="55" ry="30" fill="#b0b8c4" />
            <!-- 中石头 -->
            <ellipse cx="200" cy="160" rx="45" ry="28" fill="#8b939f" />
            <ellipse cx="200" cy="156" rx="40" ry="24" fill="#a0a8b4" />
            <!-- 小石头 -->
            <ellipse cx="280" cy="165" rx="30" ry="20" fill="#9098a4" />
            <ellipse cx="350" cy="155" rx="50" ry="30" fill="#858d99" />
            <ellipse cx="350" cy="150" rx="45" ry="26" fill="#959da9" />
            <ellipse cx="450" cy="162" rx="35" ry="22" fill="#8b939f" />
            <ellipse cx="520" cy="158" rx="42" ry="25" fill="#959da9" />
        </svg>

        <!-- 前景草丛 -->
        <svg
            class="absolute bottom-0 left-0 w-full h-[15%]"
            viewBox="0 0 1440 150"
            preserveAspectRatio="none"
        >
            <!-- 草丛波浪 -->
            <path
                d="M0,50 Q60,30 120,50 T240,45 T360,55 T480,40 T600,50 T720,45 T840,55 T960,40 T1080,50 T1200,45 T1320,55 T1440,45 L1440,150 L0,150 Z"
                fill="#4ade80"
            />
            <path
                d="M0,70 Q80,50 160,70 T320,65 T480,75 T640,60 T800,70 T960,65 T1120,75 T1280,60 T1440,70 L1440,150 L0,150 Z"
                fill="#22c55e"
            />
        </svg>

        <!-- 草叶装饰 -->
        <div class="grass-blades absolute bottom-[10%] left-[5%]">
            <svg class="w-8 h-16 grass-anim" viewBox="0 0 30 60">
                <path
                    d="M15,60 Q10,40 15,20 Q12,35 8,55"
                    stroke="#16a34a"
                    stroke-width="3"
                    fill="none"
                />
                <path
                    d="M15,60 Q20,35 18,15 Q22,30 25,50"
                    stroke="#16a34a"
                    stroke-width="3"
                    fill="none"
                />
            </svg>
        </div>
        <div class="grass-blades absolute bottom-[12%] right-[10%]">
            <svg
                class="w-10 h-20 grass-anim"
                style="animation-delay: 0.5s"
                viewBox="0 0 40 80"
            >
                <path
                    d="M20,80 Q12,50 18,20 Q14,45 8,70"
                    stroke="#16a34a"
                    stroke-width="3"
                    fill="none"
                />
                <path
                    d="M20,80 Q28,45 24,10 Q30,40 35,65"
                    stroke="#16a34a"
                    stroke-width="3"
                    fill="none"
                />
                <path
                    d="M20,80 Q20,55 20,30"
                    stroke="#15803d"
                    stroke-width="2"
                    fill="none"
                />
            </svg>
        </div>
    </div>
</template>

<script setup lang="ts">
// 云朵配置
const clouds = [
    { top: 5, duration: 60, delay: 0, size: 180, opacity: 0.9 },
    { top: 12, duration: 80, delay: 10, size: 220, opacity: 0.8 },
    { top: 8, duration: 70, delay: 25, size: 160, opacity: 0.85 },
    { top: 18, duration: 90, delay: 40, size: 200, opacity: 0.75 }
];
</script>

<style scoped>
.cloud-anim {
    animation: cloud-flow linear infinite;
}

@keyframes cloud-flow {
    from {
        transform: translateX(-300px);
    }
    to {
        transform: translateX(calc(100vw + 100px));
    }
}

.grass-anim {
    animation: grass-sway 3s ease-in-out infinite;
    transform-origin: bottom;
}

@keyframes grass-sway {
    0%,
    100% {
        transform: rotate(-2deg);
    }
    50% {
        transform: rotate(2deg);
    }
}

.wave-line {
    animation: wave-move 3s linear infinite;
}

@keyframes wave-move {
    from {
        transform: translateX(0);
    }
    to {
        transform: translateX(-100px);
    }
}
</style>
