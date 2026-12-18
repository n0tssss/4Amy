<template>
    <div
        class="indoor-scene absolute inset-0 overflow-hidden pointer-events-none"
    >
        <!-- 墙壁背景 -->
        <div class="absolute inset-0">
            <!-- 上半部分墙壁（浅色） -->
            <div
                class="absolute top-0 left-0 right-0 h-[40%] bg-gradient-to-b from-amber-50 to-amber-100"
            ></div>
            <!-- 下半部分护墙板（绿色木板风格） -->
            <div class="absolute bottom-0 left-0 right-0 h-[60%] bg-[#5a8a5a]">
                <!-- 木板纹理线条 -->
                <div
                    class="absolute inset-0 flex flex-col justify-evenly opacity-20"
                >
                    <div class="h-px bg-green-900"></div>
                    <div class="h-px bg-green-900"></div>
                    <div class="h-px bg-green-900"></div>
                    <div class="h-px bg-green-900"></div>
                    <div class="h-px bg-green-900"></div>
                </div>
            </div>
            <!-- 墙裙分界线 -->
            <div
                class="absolute top-[40%] left-0 right-0 h-3 bg-[#4a7a4a] shadow-md"
            ></div>
        </div>

        <!-- 彩旗装饰 -->
        <svg
            class="absolute top-[5%] left-[10%] right-[10%] h-16"
            viewBox="0 0 800 60"
            preserveAspectRatio="none"
        >
            <!-- 绳子 -->
            <path
                d="M0,10 Q100,25 200,15 T400,20 T600,12 T800,18"
                stroke="#6b7280"
                stroke-width="2"
                fill="none"
            />
            <!-- 三角旗 -->
            <polygon
                points="80,15 100,50 60,50"
                fill="#86efac"
                stroke="#166534"
                stroke-width="1"
            />
            <polygon
                points="160,18 180,53 140,53"
                fill="#fef3c7"
                stroke="#854d0e"
                stroke-width="1"
            />
            <polygon
                points="240,14 260,49 220,49"
                fill="#a5f3fc"
                stroke="#0e7490"
                stroke-width="1"
            />
            <polygon
                points="320,17 340,52 300,52"
                fill="#86efac"
                stroke="#166534"
                stroke-width="1"
            />
            <polygon
                points="400,13 420,48 380,48"
                fill="#fecdd3"
                stroke="#9f1239"
                stroke-width="1"
            />
            <polygon
                points="480,16 500,51 460,51"
                fill="#a5f3fc"
                stroke="#0e7490"
                stroke-width="1"
            />
            <polygon
                points="560,12 580,47 540,47"
                fill="#fef3c7"
                stroke="#854d0e"
                stroke-width="1"
            />
            <polygon
                points="640,15 660,50 620,50"
                fill="#86efac"
                stroke="#166534"
                stroke-width="1"
            />
            <polygon
                points="720,14 740,49 700,49"
                fill="#fecdd3"
                stroke="#9f1239"
                stroke-width="1"
            />
        </svg>

        <!-- 吊灯 -->
        <svg
            class="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-24"
            viewBox="0 0 80 100"
        >
            <!-- 电线 -->
            <line
                x1="40"
                y1="0"
                x2="40"
                y2="40"
                stroke="#4b5563"
                stroke-width="2"
            />
            <!-- 灯罩 -->
            <path
                d="M20,40 Q20,30 40,30 Q60,30 60,40 L55,70 Q40,75 25,70 Z"
                fill="#86efac"
                stroke="#166534"
                stroke-width="2"
            />
            <!-- 灯罩条纹 -->
            <line
                x1="30"
                y1="35"
                x2="28"
                y2="65"
                stroke="#166534"
                stroke-width="1"
                opacity="0.5"
            />
            <line
                x1="40"
                y1="32"
                x2="40"
                y2="68"
                stroke="#166534"
                stroke-width="1"
                opacity="0.5"
            />
            <line
                x1="50"
                y1="35"
                x2="52"
                y2="65"
                stroke="#166534"
                stroke-width="1"
                opacity="0.5"
            />
        </svg>

        <!-- 架子装饰 -->
        <div class="absolute top-[45%] right-[8%] w-32">
            <!-- 架子 -->
            <div class="h-2 bg-[#4a7a4a] rounded shadow-md"></div>
            <!-- 书本 -->
            <svg class="absolute -top-8 left-2 w-24 h-10" viewBox="0 0 100 40">
                <rect
                    x="0"
                    y="10"
                    width="15"
                    height="30"
                    fill="#dc2626"
                    rx="1"
                />
                <rect
                    x="18"
                    y="5"
                    width="12"
                    height="35"
                    fill="#1d4ed8"
                    rx="1"
                />
                <rect
                    x="33"
                    y="12"
                    width="10"
                    height="28"
                    fill="#16a34a"
                    rx="1"
                />
                <rect
                    x="46"
                    y="8"
                    width="14"
                    height="32"
                    fill="#9333ea"
                    rx="1"
                />
            </svg>
        </div>

        <!-- 小盆栽（左） -->
        <svg
            class="absolute bottom-[5%] left-[5%] w-16 h-24"
            viewBox="0 0 60 90"
        >
            <!-- 花盆 -->
            <path d="M15,50 L20,85 L40,85 L45,50 Z" fill="#d97706" />
            <ellipse cx="30" cy="50" rx="18" ry="5" fill="#f59e0b" />
            <!-- 叶子 -->
            <ellipse cx="30" cy="35" rx="20" ry="18" fill="#22c55e" />
            <ellipse cx="18" cy="28" rx="12" ry="15" fill="#16a34a" />
            <ellipse cx="42" cy="30" rx="14" ry="16" fill="#16a34a" />
            <ellipse cx="30" cy="20" rx="10" ry="12" fill="#4ade80" />
        </svg>

        <!-- 小盆栽（右） -->
        <svg
            class="absolute bottom-[5%] right-[5%] w-20 h-32"
            viewBox="0 0 80 120"
        >
            <!-- 花盆 -->
            <path d="M25,70 L30,115 L50,115 L55,70 Z" fill="#78716c" />
            <ellipse cx="40" cy="70" rx="18" ry="5" fill="#a8a29e" />
            <!-- 大叶子 -->
            <path d="M40,65 Q20,40 25,10 Q40,25 40,65" fill="#22c55e" />
            <path d="M40,65 Q60,35 55,5 Q40,20 40,65" fill="#16a34a" />
            <path d="M40,65 Q10,50 5,25 Q30,35 40,65" fill="#4ade80" />
            <path d="M40,65 Q70,45 75,20 Q50,30 40,65" fill="#22c55e" />
        </svg>

        <!-- 地板 -->
        <div
            class="absolute bottom-0 left-0 right-0 h-[8%] bg-gradient-to-t from-amber-200 to-amber-100"
        >
            <!-- 地板纹理 -->
            <div class="absolute inset-0 flex opacity-30">
                <div class="flex-1 border-r border-amber-300"></div>
                <div class="flex-1 border-r border-amber-300"></div>
                <div class="flex-1 border-r border-amber-300"></div>
                <div class="flex-1 border-r border-amber-300"></div>
                <div class="flex-1 border-r border-amber-300"></div>
                <div class="flex-1 border-r border-amber-300"></div>
                <div class="flex-1"></div>
            </div>
        </div>

        <!-- 阳光投射效果 -->
        <div
            class="absolute top-0 left-[10%] w-[30%] h-full bg-gradient-to-br from-yellow-100/30 to-transparent pointer-events-none"
        ></div>
    </div>
</template>

<script setup lang="ts"></script>

<style scoped></style>
