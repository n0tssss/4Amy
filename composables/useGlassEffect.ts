/**
 * 毛玻璃鼠标跟随高亮效果
 * 为元素添加鼠标位置变量，实现光标跟随高亮
 */
export function useGlassEffect() {
    const handleMouseMove = (e: MouseEvent) => {
        const target = e.currentTarget as HTMLElement;
        if (!target) return;

        const rect = target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        target.style.setProperty("--mouse-x", `${x}px`);
        target.style.setProperty("--mouse-y", `${y}px`);
    };

    // 自动为所有毛玻璃元素添加事件
    const initGlassEffects = () => {
        if (typeof window === "undefined") return;

        const observer = new MutationObserver(() => {
            attachListeners();
        });

        const attachListeners = () => {
            const elements = document.querySelectorAll(
                ".glass-card, .glass-card-solid, .glass-btn, .glass-btn-solid, .glass-btn-primary"
            );
            elements.forEach((el) => {
                if (!el.hasAttribute("data-glass-init")) {
                    el.setAttribute("data-glass-init", "true");
                    el.addEventListener(
                        "mousemove",
                        handleMouseMove as EventListener
                    );
                }
            });
        };

        // 初始绑定
        attachListeners();

        // 监听 DOM 变化
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // 返回清理函数
        return () => {
            observer.disconnect();
        };
    };

    return {
        handleMouseMove,
        initGlassEffects
    };
}
