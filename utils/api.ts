/**
 * 统一 API 请求封装
 * 自动处理后端返回的 { success: false, error: {...} } 格式
 */

// 标准 API 响应格式
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: {
        code?: string;
        message: string;
    };
    message?: string;
}

// API 错误类
export class ApiError extends Error {
    code?: string;

    constructor(message: string, code?: string) {
        super(message);
        this.name = "ApiError";
        this.code = code;
    }
}

/**
 * 封装的 $fetch，自动处理业务错误
 * - HTTP 错误会被 $fetch 自动抛出
 * - HTTP 200 但 success: false 的情况会被转换为错误抛出
 */
export async function api<T>(
    url: string,
    options?: Parameters<typeof $fetch>[1]
): Promise<T> {
    try {
        // Server-side requests cannot reuse browser credentials.
        const response = await $fetch<ApiResponse<T>>(url, import.meta.client ? {
            ...options,
            credentials: "same-origin"
        } : options);

        // 检查业务逻辑错误
        if (!response?.success) {
            throw new ApiError(
                response?.error?.message || "请求失败",
                response?.error?.code
            );
        }

        // 返回数据部分
        return response.data as T;
    } catch (err: any) {
        // 如果已经是 ApiError，直接抛出
        if (err instanceof ApiError) {
            throw err;
        }

        // 处理 $fetch 的 HTTP 错误
        const message =
            err?.data?.error?.message || err?.message || "请求失败";
        const code = err?.data?.error?.code;

        throw new ApiError(message, code);
    }
}

/**
 * GET 请求
 */
export function apiGet<T>(
    url: string,
    options?: Omit<Parameters<typeof $fetch>[1], "method">
): Promise<T> {
    return api<T>(url, { ...options, method: "GET" });
}

/**
 * POST 请求
 */
export function apiPost<T>(
    url: string,
    body?: unknown,
    options?: Omit<Parameters<typeof $fetch>[1], "method" | "body">
): Promise<T> {
    return api<T>(url, { ...options, method: "POST", body: body as Record<string, unknown> | FormData | undefined });
}

/**
 * PUT 请求
 */
export function apiPut<T>(
    url: string,
    body?: unknown,
    options?: Omit<Parameters<typeof $fetch>[1], "method" | "body">
): Promise<T> {
    return api<T>(url, { ...options, method: "PUT", body: body as Record<string, unknown> | FormData | undefined });
}

/**
 * DELETE 请求
 */
export function apiDelete<T>(
    url: string,
    options?: Omit<Parameters<typeof $fetch>[1], "method">
): Promise<T> {
    return api<T>(url, { ...options, method: "DELETE" });
}
