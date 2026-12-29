/**
 * 全局数据刷新机制
 * 用于在数据变更后通知相关组件刷新数据
 */

// 数据类型定义
export type DataType =
    | "messages" // 留言
    | "photos" // 相册
    | "moods" // 心情
    | "wishes" // 待办/愿望
    | "places" // 想去哪
    | "bucket" // 小事清单
    | "anniversaries" // 纪念日
    | "orders" // 干饭记录
    | "wallpapers" // 壁纸
    | "stickers" // 贴纸/GIF
    | "showcase" // 首页展示数据
    | "announcements" // 公告
    | "all"; // 全部刷新

// 回调函数类型
type RefreshCallback = () => void | Promise<void>;

// 存储各类型的刷新回调
const refreshCallbacks = new Map<DataType, Set<RefreshCallback>>();

// 刷新版本号（用于触发响应式更新）
const refreshVersions = reactive<Record<DataType, number>>({
    messages: 0,
    photos: 0,
    moods: 0,
    wishes: 0,
    places: 0,
    bucket: 0,
    anniversaries: 0,
    orders: 0,
    wallpapers: 0,
    stickers: 0,
    showcase: 0,
    announcements: 0,
    all: 0
});

export function useDataRefresh() {
    /**
     * 注册刷新回调
     * @param types 要监听的数据类型（单个或数组）
     * @param callback 刷新时执行的回调
     */
    function onRefresh(
        types: DataType | DataType[],
        callback: RefreshCallback
    ) {
        // 服务端没有组件卸载生命周期；模块级 Map 跨请求共享，SSR 注册会永久持有回调及请求上下文。
        // 刷新交互只在客户端发生，因此服务端不注册，也避免未来其他页面重复引入泄漏。
        if (import.meta.server) return;

        const typeArray = Array.isArray(types) ? types : [types];

        typeArray.forEach((type) => {
            if (!refreshCallbacks.has(type)) {
                refreshCallbacks.set(type, new Set());
            }
            refreshCallbacks.get(type)!.add(callback);
        });

        // 组件卸载时自动清理
        onUnmounted(() => {
            typeArray.forEach((type) => {
                refreshCallbacks.get(type)?.delete(callback);
            });
        });
    }

    /**
     * 触发数据刷新
     * @param types 要刷新的数据类型（单个或数组）
     */
    async function triggerRefresh(types: DataType | DataType[]) {
        const typeArray = Array.isArray(types) ? types : [types];

        // 如果包含 'all'，则刷新所有类型
        const shouldRefreshAll = typeArray.includes("all");

        const typesToRefresh = shouldRefreshAll
            ? (Object.keys(refreshVersions) as DataType[])
            : typeArray;

        // 更新版本号
        typesToRefresh.forEach((type) => {
            refreshVersions[type]++;
        });

        // 收集所有需要执行的回调（去重）
        const callbacksToRun = new Set<RefreshCallback>();

        typesToRefresh.forEach((type) => {
            refreshCallbacks.get(type)?.forEach((cb) => callbacksToRun.add(cb));
        });

        // 如果刷新 all，也要执行监听 all 的回调
        if (!shouldRefreshAll) {
            refreshCallbacks.get("all")?.forEach((cb) => callbacksToRun.add(cb));
        }

        // 并行执行所有回调
        await Promise.all(
            Array.from(callbacksToRun).map((cb) => {
                try {
                    return cb();
                } catch (e) {
                    console.error("数据刷新回调执行失败:", e);
                }
            })
        );
    }

    /**
     * 获取刷新版本号（用于 watch 或 key）
     */
    function getRefreshVersion(type: DataType) {
        return computed(() => refreshVersions[type]);
    }

    return {
        onRefresh,
        triggerRefresh,
        getRefreshVersion,
        refreshVersions: readonly(refreshVersions)
    };
}
