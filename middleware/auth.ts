export default defineNuxtRouteMiddleware(async (to) => {
    const { isLoggedIn, isLoading, initAuth } = useAuth();

    // 等待认证状态加载完成
    if (isLoading.value) {
        await initAuth();
    }

    // 未登录则跳转到登录页，并携带当前路径
    if (!isLoggedIn.value) {
        return navigateTo({
            path: "/login",
            query: { redirect: to.fullPath }
        });
    }
});
