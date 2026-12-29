/**
 * 清除旧版 Service Worker 留下的运行时缓存。
 *
 * 旧配置曾把 SSR HTML 和 API 响应写入 Cache Storage，既可能造成部署后
 * hydration 错配，也会让私密 API 数据留在浏览器缓存里。新版只预缓存
 * 版本化静态资源；这里在页面加载及 Service Worker 接管时主动清除旧运行缓存。
 */
export default defineNuxtPlugin(() => {
    if (!import.meta.client || !("serviceWorker" in navigator) || !("caches" in window)) return;

    const LEGACY_RUNTIME_CACHES = ["pages-cache", "api-cache", "image-cache"];
    const cleanup = async () => {
        try {
            await Promise.all(LEGACY_RUNTIME_CACHES.map(name => caches.delete(name)));
        } catch {
            // 某些隐私模式禁止 Cache Storage，不影响页面运行。
        }
    };

    void cleanup();
    navigator.serviceWorker.ready.then(cleanup).catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => void cleanup());
});
