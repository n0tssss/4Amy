import { clearAuthCookie } from "~/server/utils/jwt";
import { success } from "~/server/utils/response";

export default defineEventHandler(async (event) => {
    clearAuthCookie(event);
    return success(null, "已退出登录");
});
