<template>
    <div class="widget-footer">
        <div class="footer-card">
            <!-- 版权信息 -->
            <div class="copyright">
                <span class="made-by">Made with 💕 by</span>
                <a
                    href="https://n0ts.top"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="author"
                    >N0ts</a
                >
            </div>

            <!-- 分隔线 -->
            <div class="divider"></div>

            <!-- 致谢 -->
            <div class="credits">
                <div class="credit-item">
                    <span class="credit-icon">🐕</span>
                    <span class="credit-label">素材来源：</span>
                    <a
                        href="https://weibo.com/u/7776232700"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="credit-link"
                    >
                        @Maltese线条小狗微博
                    </a>
                </div>
            </div>

            <!-- 年份与许可证 -->
            <div class="year">© {{ currentYear }} N0ts &amp; contributors · MIT License</div>
        </div>
    </div>
</template>

<script setup lang="ts">
const currentYear = new Date().getFullYear();
</script>

<style scoped>
.widget-footer {
    @apply w-full mt-auto;
}

.footer-card {
    @apply p-4 text-center;
    background: var(--bg-paper);
    border-radius: 16px;
    box-shadow: var(--shadow-sticker);
}

.copyright {
    @apply flex items-center justify-center gap-2;
}

.made-by {
    font-size: 0.8rem;
    color: var(--text-secondary);
}

.author {
    color: var(--text-pink);
    font-weight: bold;
    text-decoration: none;
    transition: all 0.2s;
}

.author:hover {
    text-decoration: underline;
}

.divider {
    @apply my-3;
    height: 1px;
    background: linear-gradient(
        90deg,
        transparent,
        var(--tape-pink),
        transparent
    );
}

.credits {
    @apply flex flex-col gap-2;
}

.credit-item {
    @apply flex items-center justify-center gap-1.5 flex-wrap;
    font-size: 0.75rem;
    color: var(--text-secondary);
}

.credit-icon {
    font-size: 0.9rem;
}

.credit-label {
    color: var(--text-light);
}

.credit-link {
    color: var(--text-pink);
    text-decoration: none;
    transition: all 0.2s;
}

.credit-link:hover {
    text-decoration: underline;
}

.year {
    @apply mt-3;
    font-size: 0.7rem;
    color: var(--text-light);
    opacity: 0.7;
}
</style>
