import type { H3Event } from "h3";
import { error } from "./response";
import { findById } from "./db";
import type { JwtPayload } from "./jwt";

/**
 * 验证资源存在且属于当前登录用户，否则抛出 404 / 403。
 */
export async function requireOwned<T extends { userId?: string | null }>(
    event: H3Event,
    table: string,
    id: string,
    user: JwtPayload,
    ownerCheck: (row: T) => boolean
): Promise<T> {
    const row = findById<T>(table, id);
    if (!row) {
        throw createError({
            statusCode: 404,
            statusMessage: "Not Found",
            data: error("NOT_FOUND", "资源不存在", 404)
        });
    }
    if (!ownerCheck(row)) {
        throw createError({
            statusCode: 403,
            statusMessage: "Forbidden",
            data: error("FORBIDDEN", "无权访问此资源", 403)
        });
    }
    return row;
}
