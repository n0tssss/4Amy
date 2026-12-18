interface Toast {
    id: string;
    message: string;
    type: "success" | "error" | "warning" | "info";
    duration: number;
}

const toasts = ref<Toast[]>([]);

export function useToast() {
    function show(
        message: string,
        type: Toast["type"] = "info",
        duration = 3000
    ) {
        const id = Math.random().toString(36).slice(2);
        const toast: Toast = { id, message, type, duration };

        toasts.value.push(toast);

        if (duration > 0) {
            setTimeout(() => {
                remove(id);
            }, duration);
        }

        return id;
    }

    function remove(id: string) {
        const index = toasts.value.findIndex((t) => t.id === id);
        if (index !== -1) {
            toasts.value.splice(index, 1);
        }
    }

    function success(message: string, duration = 3000) {
        return show(message, "success", duration);
    }

    function error(message: string, duration = 3000) {
        return show(message, "error", duration);
    }

    function warning(message: string, duration = 3000) {
        return show(message, "warning", duration);
    }

    function info(message: string, duration = 3000) {
        return show(message, "info", duration);
    }

    return {
        toasts: readonly(toasts),
        show,
        remove,
        removeToast: remove, // 别名，兼容 AppToast 组件
        success,
        error,
        warning,
        info
    };
}
