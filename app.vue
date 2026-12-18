<template>
    <PageLoading :min-duration="800" />

    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>
</template>

<script setup lang="ts">
// 全局初始化
const { initAuth } = useAuth();
const { initGlassEffects } = useGlassEffect();

onMounted(() => {
    initAuth();
    initGlassEffects();
});
</script>
