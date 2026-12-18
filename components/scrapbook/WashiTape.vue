<template>
    <div
        class="washi-tape"
        :class="[`tape-${color}`, { striped: striped }]"
        :style="{ '--tape-rotation': `${rotation}deg` }"
    >
        <slot />
    </div>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        color?: "pink" | "blue" | "yellow" | "mint" | "purple";
        rotation?: number;
        striped?: boolean;
    }>(),
    {
        color: "pink",
        rotation: -2,
        striped: false
    }
);
</script>
