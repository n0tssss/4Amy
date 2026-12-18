/**
 * CORS 跨域中间件
 * 
 * 允许第三方前端跨域调用 4Amy API
 * 用户可以自己开发前端，调用 API 实现自定义主题
 */

export default defineEventHandler((event) => {
    const origin = getHeader(event, "origin");
    
    // 没有 origin 的请求（同域请求）直接放行
    if (!origin) return;
    
    // Cookie 登录仅允许同源请求；脚本使用 Bearer token 时可访问 API。
    const host = getHeader(event, "host");
    let sameOrigin = false;
    try {
        sameOrigin = host ? new URL(origin).host === host : false;
    } catch {
        // 非法 Origin 不授予凭据跨域权限。
    }
    if (!sameOrigin) return;

    setHeader(event, "Access-Control-Allow-Origin", origin);
    setHeader(event, "Vary", "Origin");
    setHeader(event, "Access-Control-Allow-Credentials", "true");
    setHeader(event, "Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    setHeader(event, "Access-Control-Allow-Headers", "Content-Type, Authorization");
    setHeader(event, "Access-Control-Max-Age", 86400); // 预检请求缓存24小时
    
    // 处理预检请求（OPTIONS）
    if (getMethod(event) === "OPTIONS") {
        event.node.res.statusCode = 204;
        return "";
    }
});
