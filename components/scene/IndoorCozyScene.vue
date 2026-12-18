<template>
    <div
        class="indoor-cozy-scene absolute inset-0 overflow-hidden pointer-events-none"
    >
        <!-- 墙壁背景 -->
        <div
            class="absolute inset-0 bg-gradient-to-b from-amber-50 via-orange-50 to-orange-100"
        ></div>

        <!-- 窗户光线 -->
        <div class="absolute top-[10%] left-[5%] w-[25%] h-[50%]">
            <!-- 窗框 -->
            <div
                class="absolute inset-0 border-4 border-amber-200 bg-gradient-to-br from-sky-100 to-sky-200 rounded-lg shadow-inner"
            >
                <!-- 窗格 -->
                <div
                    class="absolute top-1/2 left-0 right-0 h-1 bg-amber-200"
                ></div>
                <div
                    class="absolute left-1/2 top-0 bottom-0 w-1 bg-amber-200"
                ></div>
            </div>
            <!-- 阳光投射 -->
            <div
                class="absolute top-full left-1/2 w-[200%] h-[300%] bg-gradient-to-br from-yellow-100/40 via-yellow-50/20 to-transparent transform -translate-x-1/4 skew-x-12"
            ></div>
        </div>

        <!-- 盆栽装饰 -->
        <svg class="absolute top-[5%] left-[35%] w-14 h-20" viewBox="0 0 50 70">
            <!-- 花盆 -->
            <path d="M12,40 L15,65 L35,65 L38,40 Z" fill="#a3a3a3" />
            <ellipse cx="25" cy="40" rx="15" ry="4" fill="#d4d4d4" />
            <!-- 叶子 -->
            <ellipse cx="25" cy="28" rx="18" ry="15" fill="#22c55e" />
            <ellipse cx="15" cy="22" rx="10" ry="12" fill="#16a34a" />
            <ellipse cx="35" cy="24" rx="12" ry="14" fill="#16a34a" />
        </svg>

        <!-- 右侧盆栽 -->
        <svg
            class="absolute top-[8%] right-[8%] w-16 h-28"
            viewBox="0 0 60 100"
        >
            <!-- 花盆 -->
            <path d="M18,55 L22,95 L38,95 L42,55 Z" fill="#78716c" />
            <ellipse cx="30" cy="55" rx="14" ry="4" fill="#a8a29e" />
            <!-- 大叶子 -->
            <path d="M30,50 Q15,30 20,5 Q30,20 30,50" fill="#22c55e" />
            <path d="M30,50 Q45,25 40,0 Q30,15 30,50" fill="#16a34a" />
            <path d="M30,50 Q5,35 10,15 Q25,25 30,50" fill="#4ade80" />
            <path d="M30,50 Q55,30 50,10 Q35,20 30,50" fill="#22c55e" />
        </svg>

        <!-- 沙发 -->
        <svg
            class="absolute bottom-[15%] left-1/2 -translate-x-1/2 w-[60%] h-[40%]"
            viewBox="0 0 400 200"
            preserveAspectRatio="xMidYMax meet"
        >
            <!-- 沙发主体 -->
            <rect
                x="30"
                y="80"
                width="340"
                height="100"
                rx="20"
                fill="#f97316"
            />
            <!-- 沙发靠背 -->
            <rect
                x="40"
                y="50"
                width="320"
                height="50"
                rx="15"
                fill="#ea580c"
            />
            <!-- 沙发扶手 -->
            <rect x="10" y="70" width="40" height="90" rx="15" fill="#ea580c" />
            <rect
                x="350"
                y="70"
                width="40"
                height="90"
                rx="15"
                fill="#ea580c"
            />
            <!-- 坐垫分隔 -->
            <line
                x1="200"
                y1="90"
                x2="200"
                y2="170"
                stroke="#c2410c"
                stroke-width="3"
                opacity="0.3"
            />
            <!-- 靠垫 -->
            <ellipse cx="120" cy="100" rx="40" ry="35" fill="#fcd34d" />
            <ellipse cx="280" cy="100" rx="40" ry="35" fill="#86efac" />
            <!-- 毯子 -->
            <path
                d="M150,130 Q200,120 250,130 L260,180 Q200,190 140,180 Z"
                fill="#fbbf24"
                opacity="0.8"
            />
            <line
                x1="160"
                y1="140"
                x2="155"
                y2="175"
                stroke="#f59e0b"
                stroke-width="2"
            />
            <line
                x1="190"
                y1="135"
                x2="190"
                y2="175"
                stroke="#f59e0b"
                stroke-width="2"
            />
            <line
                x1="220"
                y1="135"
                x2="220"
                y2="175"
                stroke="#f59e0b"
                stroke-width="2"
            />
            <line
                x1="250"
                y1="140"
                x2="255"
                y2="175"
                stroke="#f59e0b"
                stroke-width="2"
            />
        </svg>

        <!-- 小茶几 -->
        <svg
            class="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-24 h-16"
            viewBox="0 0 100 60"
        >
            <!-- 桌面 -->
            <ellipse cx="50" cy="20" rx="45" ry="15" fill="#92400e" />
            <ellipse cx="50" cy="18" rx="42" ry="13" fill="#a16207" />
            <!-- 桌腿 -->
            <ellipse cx="50" cy="55" rx="30" ry="5" fill="#78350f" />
            <rect x="45" y="20" width="10" height="35" fill="#92400e" />
            <!-- 茶壶 -->
            <ellipse
                cx="35"
                cy="12"
                rx="12"
                ry="8"
                fill="white"
                stroke="#d4d4d4"
                stroke-width="1"
            />
            <rect
                x="33"
                y="4"
                width="4"
                height="5"
                fill="white"
                stroke="#d4d4d4"
                stroke-width="1"
            />
            <path
                d="M47,12 Q55,8 55,15"
                stroke="#d4d4d4"
                stroke-width="2"
                fill="none"
            />
            <!-- 茶杯 -->
            <rect
                x="60"
                y="10"
                width="8"
                height="10"
                rx="2"
                fill="white"
                stroke="#d4d4d4"
                stroke-width="1"
            />
            <rect
                x="75"
                y="10"
                width="8"
                height="10"
                rx="2"
                fill="white"
                stroke="#d4d4d4"
                stroke-width="1"
            />
        </svg>

        <!-- 地毯 -->
        <svg
            class="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[12%]"
            viewBox="0 0 500 60"
            preserveAspectRatio="none"
        >
            <ellipse cx="250" cy="30" rx="240" ry="25" fill="#fef3c7" />
            <ellipse
                cx="250"
                cy="30"
                rx="200"
                ry="20"
                fill="#fde68a"
                opacity="0.5"
            />
        </svg>

        <!-- 地板 -->
        <div class="absolute bottom-0 left-0 right-0 h-[5%] bg-amber-100">
            <div class="absolute inset-0 flex opacity-30">
                <div
                    v-for="i in 10"
                    :key="i"
                    class="flex-1 border-r border-amber-200"
                ></div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts"></script>

<style scoped></style>
