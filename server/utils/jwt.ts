import jwt from "jsonwebtoken";
import type { H3Event } from "h3";
import type { SignOptions } from "jsonwebtoken";

export interface JwtPayload {
    userId: string;
    accountId: string;
    username: string;
    nickname: string;
}

export function jwtSecret(): string {
    const secret = useRuntimeConfig().jwtSecret;
    if (!secret) {
        throw new Error("请在 .env 中设置 JWT_SECRET（至少 32 个字符）");
    }
    return secret;
}

/**
 * 生成 JWT Token
 */
export function generateToken(payload: JwtPayload): string {
    return jwt.sign(payload, jwtSecret(), {
        expiresIn: useRuntimeConfig().jwtExpiresIn as SignOptions["expiresIn"]
    });
}

/**
 * 验证 JWT Token
 */
export function verifyToken(token: string): JwtPayload | null {
    try {
        return jwt.verify(token, jwtSecret()) as JwtPayload;
    } catch {
        return null;
    }
}

/**
 * 从请求中获取当前用户
 */
export function getCurrentUser(event: H3Event): JwtPayload | null {
    // 从 Cookie 获取
    const cookieToken = getCookie(event, "auth_token");
    if (cookieToken) {
        const payload = verifyToken(cookieToken);
        if (payload) return payload;
    }

    // 从 Header 获取
    const authHeader = getHeader(event, "authorization");
    if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.slice(7);
        return verifyToken(token);
    }

    return null;
}

/**
 * 设置认证 Cookie
 */
export function setAuthCookie(event: H3Event, token: string) {
    setCookie(event, "auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 天
        path: "/"
    });
}

/**
 * 清除认证 Cookie
 */
export function clearAuthCookie(event: H3Event) {
    deleteCookie(event, "auth_token", {
        path: "/"
    });
}
