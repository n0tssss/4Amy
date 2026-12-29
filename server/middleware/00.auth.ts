import { getCurrentUser } from "../utils/jwt";

// 公开浏览接口；其余 API 默认要求登录，未知路径同样失败关闭。
const publicGet = new Set([
    "/api/public/showcase",
    "/api/public/anniversaries",
    "/api/auth/me",
    "/api/settings",
    "/api/moods",
    "/api/stickers",
    "/api/wallpapers",
    "/api/albums",
    "/api/photos",
    "/api/diaries",
    "/api/messages",
    "/api/announcements",
    "/api/announcement-categories",
    "/api/comments",
    "/api/recipes",
    "/api/recipe-categories",
    "/api/todos",
    "/api/wish-categories",
    "/api/diary-categories",
    "/api/bucket",
]);
const publicDetailGet = /^\/api\/(?:photos|diaries|announcements)\/[^/]+$/;
const publicAvatarGet = /^\/api\/avatar\/[1-9][0-9]{4,11}$/;

// 访客可提交的轻量交互；具体处理函数仍做字段校验、权限判断和限流。
const publicPost = new Set([
    "/api/auth/login",
    "/api/auth/logout",
    "/api/comments",
    "/api/messages",
    "/api/likes",
]);
const publicPostAction = /^\/api\/(?:comments|diaries|messages|photos|replies)\/[^/]+\/(?:like|replies)$/;

export default defineEventHandler((event) => {
    const rawPath = (event.path || "/").split("?")[0];
    const path = rawPath.replace(/\/+$/, "") || "/";
    if (!path.startsWith("/api/")) return;

    if (event.method === "GET" && (publicGet.has(path) || publicDetailGet.test(path) || publicAvatarGet.test(path))) return;
    if (event.method === "POST" && (publicPost.has(path) || publicPostAction.test(path))) return;

    const user = getCurrentUser(event);
    if (!user) {
        throw createError({ statusCode: 401, message: "请先登录" });
    }
    event.context.authUser = user;
});
