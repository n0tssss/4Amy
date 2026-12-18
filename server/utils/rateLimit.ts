import { H3Event, getRequestIP } from "h3";
import { getDb, generateId, now } from "./db";

interface RateLimitConfig {
    // 时间窗口内的最大请求数
    maxRequests: number;
    // 时间窗口（秒）
    windowSeconds: number;
    // 超过限制后封禁的时长（秒）
    banDurationSeconds: number;
}

// 默认配置：1分钟内最多10次请求，超过则封禁1天
const DEFAULT_CONFIG: RateLimitConfig = {
    maxRequests: 10,
    windowSeconds: 60,
    banDurationSeconds: 24 * 60 * 60 // 1天
};

/**
 * 检查 IP 是否被封禁
 */
export function isIpBanned(ip: string): {
    banned: boolean;
    reason?: string;
    until?: Date;
} {
    const db = getDb();
    const ban = db.prepare("SELECT * FROM ip_bans WHERE ip = ?").get(ip) as
        | {
              ip: string;
              reason: string;
              bannedUntil: string;
          }
        | undefined;

    if (!ban) {
        return { banned: false };
    }

    const bannedUntil = new Date(ban.bannedUntil);
    if (bannedUntil <= new Date()) {
        // 封禁已过期，删除记录
        db.prepare("DELETE FROM ip_bans WHERE ip = ?").run(ip);
        return { banned: false };
    }

    return { banned: true, reason: ban.reason, until: bannedUntil };
}

/**
 * 封禁 IP
 */
export function banIp(
    ip: string,
    durationSeconds: number,
    reason: string
): void {
    const db = getDb();
    const bannedUntil = new Date(
        Date.now() + durationSeconds * 1000
    ).toISOString();

    // 使用 INSERT OR REPLACE 来更新或插入
    db.prepare(
        `
    INSERT OR REPLACE INTO ip_bans (ip, reason, bannedUntil, createdAt)
    VALUES (?, ?, ?, ?)
  `
    ).run(ip, reason, bannedUntil, now());
}

/**
 * 记录请求
 */
export function recordRequest(ip: string, action: string): void {
    const db = getDb();
    db.prepare(
        "INSERT INTO rate_limits (id, ip, action, createdAt) VALUES (?, ?, ?, ?)"
    ).run(generateId(), ip, action, now());
}

/**
 * 获取时间窗口内的请求数
 */
export function getRequestCount(
    ip: string,
    action: string,
    windowSeconds: number
): number {
    const db = getDb();
    const since = new Date(Date.now() - windowSeconds * 1000).toISOString();

    const result = db
        .prepare(
            `
    SELECT COUNT(*) as count FROM rate_limits 
    WHERE ip = ? AND action = ? AND createdAt > ?
  `
        )
        .get(ip, action, since) as { count: number };

    return result.count;
}

/**
 * 清理过期的速率限制记录（可选，用于定期清理）
 */
export function cleanupOldRecords(maxAgeSeconds: number = 86400): void {
    const db = getDb();
    const cutoff = new Date(Date.now() - maxAgeSeconds * 1000).toISOString();
    db.prepare("DELETE FROM rate_limits WHERE createdAt < ?").run(cutoff);
}

/**
 * 速率限制检查结果
 */
export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetAt?: Date;
    banned?: boolean;
    bannedUntil?: Date;
    message?: string;
}

/**
 * 检查速率限制
 * @param event H3 事件
 * @param action 操作类型（如 'message', 'like' 等）
 * @param config 配置（可选）
 */
export function checkRateLimit(
    event: H3Event,
    action: string,
    config: Partial<RateLimitConfig> = {}
): RateLimitResult {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";

    // 检查是否被封禁
    const banStatus = isIpBanned(ip);
    if (banStatus.banned) {
        return {
            allowed: false,
            remaining: 0,
            banned: true,
            bannedUntil: banStatus.until,
            message: `操作过于频繁，已被限制至 ${banStatus.until?.toLocaleString("zh-CN")}`
        };
    }

    // 获取当前请求数
    const count = getRequestCount(ip, action, cfg.windowSeconds);
    const remaining = Math.max(0, cfg.maxRequests - count);

    if (count >= cfg.maxRequests) {
        // 超过限制，封禁 IP
        banIp(ip, cfg.banDurationSeconds, `${action} 操作过于频繁`);

        const bannedUntil = new Date(
            Date.now() + cfg.banDurationSeconds * 1000
        );
        return {
            allowed: false,
            remaining: 0,
            banned: true,
            bannedUntil,
            message: `操作过于频繁，已被限制至 ${bannedUntil.toLocaleString("zh-CN")}`
        };
    }

    // 记录本次请求
    recordRequest(ip, action);

    return {
        allowed: true,
        remaining: remaining - 1,
        resetAt: new Date(Date.now() + cfg.windowSeconds * 1000)
    };
}

/**
 * 速率限制中间件（用于需要限制的 API）
 */
export function requireRateLimit(
    event: H3Event,
    action: string,
    config?: Partial<RateLimitConfig>
): void {
    const result = checkRateLimit(event, action, config);

    if (!result.allowed) {
        throw createError({
            statusCode: 429,
            statusMessage: "Too Many Requests",
            message: result.message || "请求过于频繁，请稍后再试"
        });
    }
}
