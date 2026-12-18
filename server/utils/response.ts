import type { H3Event } from "h3";
import { getCurrentUser, type JwtPayload } from "./jwt";

/**
 * 成功响应
 */
export function success<T>(data: T, message?: string) {
    return {
        success: true,
        data,
        message: message || "success"
    };
}

/**
 * 错误响应
 */
export function error(code: string, message: string, statusCode?: number) {
    return {
        success: false,
        error: {
            code,
            message
        }
    };
}

/**
 * 要求登录的中间件
 * 如果未登录则抛出错误
 */
export function requireAuth(event: H3Event): JwtPayload {
    const user = getCurrentUser(event);
    if (!user) {
        throw createError({
            statusCode: 401,
            message: "请先登录"
        });
    }
    return user;
}
