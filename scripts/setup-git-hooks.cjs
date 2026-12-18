const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

// Do not modify the user's global Git configuration.
const root = path.resolve(__dirname, '..');
const hooks = path.join(root, '.git', 'hooks');
fs.mkdirSync(hooks, { recursive: true });
const file = path.join(hooks, 'pre-commit');
const hook = [
    '#!/bin/sh',
    'exec node "$(dirname "$0")/../../scripts/open-source-hook.cjs"',
    '',
].join('\n').replace(/\n/g, '\r\n');
if (fs.existsSync(file) && !fs.readFileSync(file, 'utf8').includes('scripts/open-source-hook.cjs')) {
    console.error('已有自定义 pre-commit hook；未覆盖。请手动接入 scripts/open-source-hook.cjs。');
    process.exit(1);
}
fs.writeFileSync(file, hook, { mode: 0o755 });
console.log('已安装本地 pre-commit 检查。');
