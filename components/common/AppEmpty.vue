<template>
    <div class="empty-container">
        <StickerCard color="blue" :rotation="0" class="inline-block">
            <div class="empty-content">
                <GifSticker
                    :src="displayImage"
                    size="xl"
                    :rotation="0"
                    :ribbon="false"
                />
                <p class="empty-text">{{ text }}</p>
                <slot />
            </div>
        </StickerCard>
    </div>
</template>

<script setup lang="ts">
const { allGifs } = useStickers();

const props = withDefaults(
    defineProps<{
        text?: string;
        image?: string;
    }>(),
    {
        text: "这里空空如也~"
    }
);

// 随机选择一个表情包
const randomGif = ref("");

onMounted(() => {
    randomGif.value = allGifs[Math.floor(Math.random() * allGifs.length)];
});

const displayImage = computed(
    () => props.image || randomGif.value || allGifs[0]
);
</script>

<style scoped>
.empty-container {
    @apply text-center py-8;
}

.empty-content {
    @apply flex flex-col items-center gap-4 p-6;
}

.empty-text {
    @apply text-lg;
    color: var(--text-light);
}
</style>
