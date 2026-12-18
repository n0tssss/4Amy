import bcrypt from "bcryptjs";
import { getDb, findOne } from "~/server/utils/db";
import { generateToken, setAuthCookie } from "~/server/utils/jwt";
import { success, error } from "~/server/utils/response";

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
    password: string;
    createdAt: string;
    updatedAt: string;
}

export default defineEventHandler(async (event) => {
    const body = await readBody(event);

    const { username, password } = body;
    if (typeof username !== "string" || typeof password !== "string") {
        return error("INVALID_PARAMS", "请输入用户名和密码", 400);
    }

    // 验证参数
    if (!username || !password) {
        return error("INVALID_PARAMS", "请输入用户名和密码", 400);
    }

    // 查找用户
    const user = findOne<DbUser>("users", "username = ?", [username.trim()]);

    if (!user) {
        return error("USER_NOT_FOUND", "用户不存在", 404);
    }

    // 验证密码
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
        return error("INVALID_PASSWORD", "密码错误", 401);
    }

    // 生成 Token
    const token = generateToken({
        userId: user.id,
        accountId: user.accountId,
        username: user.username,
        nickname: user.nickname
    });

    // 设置 Cookie
    setAuthCookie(event, token);

    // 返回用户信息
    return success(
        {
            user: {
                id: user.id,
                accountId: user.accountId,
                username: user.username,
                nickname: user.nickname,
                avatar: user.avatar,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            },
            token
        },
        "登录成功"
    );
});
