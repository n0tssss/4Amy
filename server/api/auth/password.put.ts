import bcrypt from "bcryptjs";
import { getDb, findById, now } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbUser {
    id: string;
    password: string;
}

export default defineEventHandler(async (event) => {
    const user = requireAuth(event);
    const body = await readBody(event);

    const { oldPassword, newPassword } = body;

    if (!oldPassword || !newPassword) {
        return error("INVALID_PARAMS", "请输入旧密码和新密码", 400);
    }
    if (typeof oldPassword !== "string" || typeof newPassword !== "string") {
        return error("INVALID_PARAMS", "请输入旧密码和新密码", 400);
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
        return error("INVALID_PASSWORD", "新密码需为 8 至 128 个字符", 400);
    }

    const dbUser = findById<DbUser>("users", user.userId);

    if (!dbUser) {
        return error("USER_NOT_FOUND", "用户不存在", 404);
    }

    // 验证旧密码
    const isValid = await bcrypt.compare(oldPassword, dbUser.password);
    if (!isValid) {
        return error("INVALID_PASSWORD", "旧密码错误", 401);
    }

    // 更新密码
    const db = getDb();
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    db.prepare("UPDATE users SET password = ?, updatedAt = ? WHERE id = ?").run(
        hashedPassword,
        now(),
        user.userId
    );

    return success(null, "密码修改成功");
});
