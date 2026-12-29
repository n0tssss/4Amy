import type { User } from "~/types";
import { api, apiPost, apiPut } from "~/utils/api";

interface AuthState {
    user: User | null;
    isLoggedIn: boolean;
    isLoading: boolean;
}

export function useAuth() {
    const router = useRouter();
    // Nuxt state is scoped per SSR request and serialized into the hydration
    // payload, so server and client render the same authentication state.
    const authState = useState<AuthState>("auth", () => ({
        user: null,
        isLoggedIn: false,
        isLoading: true
    }));

    // 初始化认证状态
    async function initAuth() {
        authState.value.isLoading = true;
        try {
            // On SSR the internal API request must receive the browser's cookie;
            // otherwise protected pages redirect to /login on every hard reload.
            const headers = import.meta.server
                ? useRequestHeaders(["cookie"])
                : undefined;
            // /api/auth/me returns success(null) for visitors without a session.
            const user = await api<User | null>(
                "/api/auth/me",
                headers ? { headers } : undefined
            );
            authState.value.user = user?.id ? user : null;
            authState.value.isLoggedIn = Boolean(user?.id);
        } catch {
            authState.value.user = null;
            authState.value.isLoggedIn = false;
        } finally {
            authState.value.isLoading = false;
        }
    }

    // 登录
    async function login(username: string, password: string) {
        const route = useRoute();

        const data = await apiPost<{ user: User; token: string }>(
            "/api/auth/login",
            { username, password }
        );

        authState.value.user = data.user;
        authState.value.isLoggedIn = true;

        // 如果有 redirect 参数，跳转到原页面，否则跳转到后台首页
        const redirect = route.query.redirect as string;
        await router.push(redirect || "/admin");

        return data;
    }

    // 登出
    async function logout() {
        await apiPost("/api/auth/logout");
        authState.value.user = null;
        authState.value.isLoggedIn = false;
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
        authState.value.user = user;
        return user;
    }

    return {
        // 状态
        user: computed(() => authState.value.user),
        isLoggedIn: computed(() => authState.value.isLoggedIn),
        isLoading: computed(() => authState.value.isLoading),
        isGolden: computed(() => authState.value.user?.accountId === "golden"),
        isWhite: computed(() => authState.value.user?.accountId === "white"),

        // 方法
        initAuth,
        login,
        logout,
        changePassword,
        updateProfile
    };
}
