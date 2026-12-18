// Validate .env without spawning the server or logging secret values.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

const file = path.resolve(path.join(__dirname, '..', '.env'));
if (!fs.existsSync(file)) {
    console.error('请先复制 .env.example 为 .env，再运行 npm run config:generate。');
    process.exit(1);
}
const vars = {};
for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const entry = line.match(/^\s*([A-Z0-9_]+)\s*=(.*)$/);
    if (!entry) continue;
    let value = entry[2].trim();
    if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) value = value.slice(1, -1);
    vars[entry[1]] = value;
}
function good(value, min, max = Infinity) {
    return typeof value === 'string' && value.length >= min && value.length <= max &&
        /^[\x21-\x7e]+$/.test(value) &&
        !(/^(?:1+|x+|a+|0+)$/i.test(value) || /your-|replace|change-me|placeholder/i.test(value));
}
const generate = process.argv.includes('--generate-jwt');
const problems = [];
if (!generate && !good(vars.JWT_SECRET, 32)) problems.push('JWT_SECRET 需用 npm run config:generate 生成，或自设至少 32 个字符的随机内容。');
for (const name of ['GOLDEN_PASSWORD', 'WHITE_PASSWORD']) {
    if (!good(vars[name], 10, 128)) problems.push(`${name} 需自设 10–128 字符的无空格密码（不要用模板占位文字）。`);
}
if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
}
if (generate) {
    const content = fs.readFileSync(file, 'utf8');
    const secret = randomBytes(32).toString('hex');
    const updated = /^JWT_SECRET=.*$/m.test(content)
        ? content.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${secret}`)
        : `${content.trimEnd()}\nJWT_SECRET=${secret}\n`;
    fs.writeFileSync(file, updated, { mode: 0o600 });
    console.log('已生成新的 JWT_SECRET。请保留自己设置的两个登录密码，勿提交或分享 .env。');
} else {
    console.log('基础配置检查通过。');
}
