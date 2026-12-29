export default defineNitroPlugin(() => {
    // Also cover direct `node .output/server/index.mjs` launches. Explicit TZ wins.
    if (!process.env.TZ) process.env.TZ = "Asia/Shanghai";
});
