<template>
    <div
        class="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-[100]"
    >
        <div class="flex flex-col items-center gap-4">
            <img :src="action.jump" alt="加载中" class="w-20 h-20" />
            <p class="text-slate-500 text-sm">{{ text || "加载中..." }}</p>
        </div>
    </div>
</template>

<script setup lang="ts">
const { action } = useStickers();

defineProps<{
    text?: string;
}>();
</script>
