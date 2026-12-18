<template>
    <div class="polaroid" :style="{ '--rotation': `${rotation}deg` }">
        <img :src="src" :alt="caption" class="polaroid-image" />
        <p v-if="caption" class="polaroid-caption">{{ caption }}</p>
        <slot />
    </div>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        src: string;
        caption?: string;
        rotation?: number;
    }>(),
    {
        rotation: -2
    }
);
</script>
