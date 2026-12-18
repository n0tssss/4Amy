import type { User } from "~/types";
import { api, apiPost, apiPut } from "~/utils/api";

interface AuthState {
    user: User | null;
    isLoggedIn: boolean;
    isLoading: boolean;
}

const authState = reactive<AuthState>({
    user: null,
    isLoggedIn: false,
    isLoading: true
});

export function useAuth() {
    const router = useRouter();

    // 初始化认证状态
    async function initAuth() {
        authState.isLoading = true;
        try {
            const user = await api<User>("/api/auth/me");
            authState.user = user;
            authState.isLoggedIn = true;
        } catch {
            authState.user = null;
            authState.isLoggedIn = false;
        } finally {
            authState.isLoading = false;
        }
    }

    // 登录
    async function login(username: string, password: string) {
        const route = useRoute();

        const data = await apiPost<{ user: User; token: string }>(
            "/api/auth/login",
            { username, password }
        );

        authState.user = data.user;
        authState.isLoggedIn = true;

        // 如果有 redirect 参数，跳转到原页面，否则跳转到后台首页
        const redirect = route.query.redirect as string;
        await router.push(redirect || "/admin");

        return data;
    }

    // 登出
    async function logout() {
        await apiPost("/api/auth/logout");
        authState.user = null;
        authState.isLoggedIn = false;
        await router.push("/");
    }

    // 修改密码
    async function changePassword(oldPassword: string, newPassword: string) {
        return await apiPut("/api/auth/password", { oldPassword, newPassword });
    }

    // 修改个人资料
    async function updateProfile(profile: {
        username?: string;
        nickname?: string;
        avatar?: string;
    }) {
        const user = await apiPut<User>("/api/auth/profile", profile);
        authState.user = user;
        return user;
    }

    return {
        // 状态
        user: computed(() => authState.user),
        isLoggedIn: computed(() => authState.isLoggedIn),
        isLoading: computed(() => authState.isLoading),
        isGolden: computed(() => authState.user?.accountId === "golden"),
        isWhite: computed(() => authState.user?.accountId === "white"),

        // 方法
        initAuth,
        login,
        logout,
        changePassword,
        updateProfile
    };
}
