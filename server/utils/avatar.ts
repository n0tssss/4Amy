// Guest avatar helpers. The browser never exposes a raw QQ avatar URL.
export function getGuestAvatar(qq: string | null): string | null {
    if (!qq || !/^[1-9][0-9]{4,11}$/.test(qq)) return null;
    return `/api/avatar/${qq}`;
}

export async function fetchQQAvatar(qq: string, signal: AbortSignal): Promise<Response> {
    const upstream = await fetch(`https://q1.qlogo.cn/g?b=qq&nk=${qq}&s=100`, { signal });
    const type = upstream.headers.get("content-type")?.split(";")[0].trim();
    if (!upstream.ok || !type || !["image/jpeg", "image/png", "image/gif", "image/webp"].includes(type)) {
        throw new Error("QQ avatar unavailable");
    }
    return new Response(await upstream.arrayBuffer(), {
        status: 200,
        headers: {
            "Content-Type": type,
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff"
        }
    });
}
