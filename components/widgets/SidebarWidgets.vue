<template>
    <div class="sidebar-widgets">
        <!-- 标题 - 仅移动端显示 -->
        <h2 class="widgets-title">
            <WashiTape color="mint" :rotation="-1">🎀 可爱的小组件</WashiTape>
        </h2>

        <!-- 公告组件 -->
        <WidgetAnnouncement />

        <!-- 壁纸组件 -->
        <WidgetWallpaper />

        <!-- 最新留言组件 -->
        <WidgetMessages />

        <!-- 日历组件 -->
        <WidgetCalendar />

        <!-- 版权信息 -->
        <WidgetFooter class="footer-widget" />
    </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.sidebar-widgets {
    display: grid;
    gap: 1rem;
    /* 移动端：自适应网格，最小280px */
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

/* 标题占满整行 */
.widgets-title {
    grid-column: 1 / -1;
    margin-bottom: 0.5rem;
}

/* 版权信息始终占满整行 */
.footer-widget {
    grid-column: 1 / -1;
}

/* PC端侧边栏：单列布局，隐藏标题 */
@media (min-width: 1024px) {
    .sidebar-widgets {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .widgets-title {
        display: none;
    }

    .footer-widget {
        grid-column: auto;
    }
}
</style>
