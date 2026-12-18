import { fetchQQAvatar } from "~/server/utils/avatar";

export default defineEventHandler(async (event) => {
    const qq = getRouterParam(event, "qq") || "";
    const signal = AbortSignal.timeout(5000);
    try {
        if (!/^[1-9][0-9]{4,11}$/.test(qq)) {
            throw createError({ statusCode: 404, message: "头像不存在" });
        }
        setResponseHeader(event, "Cache-Control", "public, max-age=3600");
        return await fetchQQAvatar(qq, signal);
    } catch {
        setResponseHeader(event, "Cache-Control", "no-store");
        throw createError({ statusCode: 404, message: "头像不可用" });
    }
});
