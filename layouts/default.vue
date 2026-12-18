<template>
    <div class="page-container">
        <!-- 狗爪印背景 -->
        <PawPrints />

        <!-- 主布局区域 -->
        <div class="main-layout">
            <!-- 页面内容 - 主体 -->
            <div class="page-content">
                <slot />
            </div>

            <!-- 小组件区（PC在左侧，移动端在内容下方） -->
            <aside ref="sidebarRef" class="sidebar-side">
                <div class="sidebar-inner" :style="sidebarInnerStyle">
                    <ClientOnly>
                        <SidebarWidgets />
                    </ClientOnly>
                </div>
            </aside>
        </div>

        <!-- 底部导航 -->
        <ClientOnly>
            <DockNav />
        </ClientOnly>

        <!-- Toast 提示 -->
        <ClientOnly>
            <AppToast />
        </ClientOnly>

    </div>
</template>

<script setup lang="ts">
const route = useRoute();

// 侧边栏固定逻辑
const sidebarRef = ref<HTMLElement | null>(null);
const sidebarInnerStyle = ref<Record<string, string>>({});

function updateSidebarStyle() {
    if (!sidebarRef.value || window.innerWidth < 1024) {
        sidebarInnerStyle.value = {};
        return;
    }

    const sidebar = sidebarRef.value;
    const inner = sidebar.querySelector(".sidebar-inner") as HTMLElement;
    if (!inner) return;

    const sidebarHeight = inner.scrollHeight;
    const viewportHeight = window.innerHeight;
    const bottomPadding = 112; // 底部导航高度 + 间距
    const topPadding = 16;
    const availableHeight = viewportHeight - bottomPadding - topPadding;

    // 如果侧边栏内容比可视区域高，使用负的 top 值实现底部固定效果
    if (sidebarHeight > availableHeight) {
        const stickyTop = availableHeight - sidebarHeight;
        sidebarInnerStyle.value = {
            position: "sticky",
            top: `${stickyTop}px`
        };
    } else {
        sidebarInnerStyle.value = {
            position: "sticky",
            top: `${topPadding}px`
        };
    }
}

onMounted(() => {
    updateSidebarStyle();
    window.addEventListener("resize", updateSidebarStyle);

    // 监听内容变化
    const observer = new ResizeObserver(updateSidebarStyle);
    if (sidebarRef.value) {
        observer.observe(sidebarRef.value);
    }

    onUnmounted(() => {
        window.removeEventListener("resize", updateSidebarStyle);
        observer.disconnect();
    });
});

// 路由变化时重新计算
watch(
    () => route.path,
    () => {
        nextTick(updateSidebarStyle);
    }
);
</script>

<style scoped>
.page-container {
    min-height: 100vh;
    min-height: 100dvh;
    position: relative;
}

/* 主布局 - flex 布局，整体居中 */
.main-layout {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: 1rem;
    padding-top: 1.25rem;
    padding-bottom: 7rem;
    max-width: 1600px;
    margin: 0 auto;
}

/* 小组件区 - 移动端在内容下方 */
.sidebar-side {
    flex-shrink: 0;
    width: 100%;
}

.sidebar-inner {
    width: 100%;
}

/* 页面内容区 */
.page-content {
    min-width: 0;
    position: relative;
}

/* 大屏幕：左右布局，侧边栏在左 */
@media (min-width: 1024px) {
    .main-layout {
        flex-direction: row;
        align-items: flex-start;
    }

    /* PC端内容区填满剩余空间 */
    .page-content {
        flex: 1;
    }

    /* 使用 order 让侧边栏显示在左边 */
    .sidebar-side {
        order: -1;
        width: 280px;
    }
}

@media (min-width: 1280px) {
    .sidebar-side {
        width: 300px;
    }
}

@media (min-width: 1440px) {
    .sidebar-side {
        width: 320px;
    }
}
</style>
