<template>
    <div
        class="sticker-card"
        :class="[colorClass, { 'float-gentle': float }]"
        :style="{ '--rotation': `${rotation}deg` }"
    >
        <!-- 图钉装饰 -->
        <div
            v-if="pin"
            class="push-pin -top-2 left-1/2 -translate-x-1/2"
            :class="`pin-${pinColor}`"
        ></div>

        <!-- 多个小胶带装饰 -->
        <template v-if="tape">
            <div
                v-for="t in tapeDecos"
                :key="t.id"
                class="mini-tape"
                :class="`tape-${t.color}`"
                :style="{
                    top: t.top,
                    left: t.left,
                    right: t.right,
                    bottom: t.bottom,
                    transform: `rotate(${t.rotation}deg)`,
                    width: t.width
                }"
            ></div>
        </template>

        <!-- 回形针装饰 -->
        <div
            v-if="clip"
            class="paper-clip -top-4 -right-1"
            :style="{ '--clip-rotation': `${clipRotation}deg` }"
        ></div>

        <slot />
    </div>
</template>

<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        color?:
            | "pink"
            | "blue"
            | "yellow"
            | "green"
            | "mint"
            | "purple"
            | "orange"
            | "white";
        rotation?: number;
        pin?: boolean;
        pinColor?: "red" | "yellow" | "blue" | "green";
        tape?: boolean;
        tapeColor?: "pink" | "blue" | "yellow" | "mint" | "purple";
        tapeText?: string;
        clip?: boolean;
        clipRotation?: number;
        float?: boolean;
    }>(),
    {
        color: "white",
        rotation: 0,
        pinColor: "red",
        tapeColor: "pink",
        clipRotation: 15,
        float: false
    }
);

const colorClass = computed(() => {
    if (props.color === "white") return "";
    return `sticker-${props.color}`;
});

// 固定的胶带装饰（避免 hydration mismatch）
const tapeDecos = computed(() => {
    const decos = [];

    // 左上角
    decos.push({
        id: "tl",
        top: "-6px",
        left: "10%",
        right: "auto",
        bottom: "auto",
        rotation: -25,
        width: "40px",
        color: props.tapeColor || "mint"
    });
    // 右上角
    decos.push({
        id: "tr",
        top: "-6px",
        left: "auto",
        right: "10%",
        bottom: "auto",
        rotation: 30,
        width: "40px",
        color: "pink"
    });

    return decos;
});
</script>

<style scoped>
/* sticker-card 样式在 main.css 全局定义 */

.mini-tape {
    @apply absolute h-3;
    z-index: 10;
    opacity: 0.85;
}

.mini-tape.tape-pink {
    background: linear-gradient(90deg, #ffb6c1 0%, #ffc0cb 50%, #ffb6c1 100%);
}

.mini-tape.tape-mint {
    background: linear-gradient(90deg, #98d8c8 0%, #a8e6cf 50%, #98d8c8 100%);
}

.mini-tape.tape-yellow {
    background: linear-gradient(90deg, #ffe066 0%, #fff3b0 50%, #ffe066 100%);
}

.mini-tape.tape-blue {
    background: linear-gradient(90deg, #87ceeb 0%, #b0e0e6 50%, #87ceeb 100%);
}

.mini-tape.tape-purple {
    background: linear-gradient(90deg, #dda0dd 0%, #e6e6fa 50%, #dda0dd 100%);
}

/* 胶带的锯齿边缘效果 */
.mini-tape::before,
.mini-tape::after {
    content: "";
    @apply absolute top-0 bottom-0 w-1;
    background: inherit;
}

.mini-tape::before {
    left: -2px;
    clip-path: polygon(100% 0, 100% 100%, 0 80%, 0 20%);
}

.mini-tape::after {
    right: -2px;
    clip-path: polygon(0 0, 0 100%, 100% 80%, 100% 20%);
}
</style>
