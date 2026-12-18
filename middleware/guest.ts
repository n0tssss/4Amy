export default defineNuxtRouteMiddleware(async (to) => {
    const { isLoggedIn, isLoading, initAuth } = useAuth();

    // 等待认证状态加载完成
    if (isLoading.value) {
        await initAuth();
    }

    // 已登录则跳转到 redirect 页面或后台首页
    if (isLoggedIn.value) {
        const redirect = to.query.redirect as string;
        return navigateTo(redirect || "/admin");
    }
});
