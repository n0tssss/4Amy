// Local Git guard. It only inspects the current staged changes and does not
// rewrite history or replace secret scanning of the complete release.
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

function precommit(cwd) {
    const root = path.resolve(cwd);
    if (path.resolve(cwd) !== root) return;

    // Inspect only current additions/updates; deleting old files is not a leak.
    const staged = [...new Set(
        execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMRT', '-z', '--', '.'], {
            cwd,
            encoding: 'utf8',
        }).split('\0').filter(Boolean),
    )];

    const forbidden = [
        /(^|\/)\.env(?:$|\.(?!example$))/,
        /\.(?:pem|key|p12|pfx)$/i,
        /\.(?:db|sqlite\d*|db-wal|db-shm)$/i,
        /(^|\/)data\//,
        /^uploads\//,
        /^dist\//,
        /^node_modules\//,
    ];
    const blocked = staged.filter(name => forbidden.some(re => re.test(name)));
    if (blocked.length) {
        console.error('阻止暂存本地数据、环境文件、私钥、依赖或构建产物：\n' + blocked.map(name => '  ' + name).join('\n'));
        process.exit(1);
    }

    // Ignored-but-unignored sensitive files can still slip in through a forced add later.
    const fresh = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], {
        cwd,
        encoding: 'utf8',
    }).split('\0').filter(Boolean);
    const unsafe = fresh.filter(name =>
        /^\.env(?:\.|$)/.test(name) || /\.(?:pem|key|p12|pfx|sqlite\d*|db-wal|db-shm)$/i.test(name));
    if (unsafe.length) {
        console.error('发现未忽略的含凭据或数据风险的文件：\n' + unsafe.map(name => '  ' + name).join('\n'));
        process.exit(1);
    }

    const textFiles = staged.filter(name => {
        if (!/\.(?:ts|js|cjs|mjs|vue|json|yaml|yml|example)$/.test(name)) return false;
        try {
            const file = path.join(root, name);
            return fs.realpathSync(file) === fs.realpathSync(path.join(root, name)) && fs.lstatSync(file).isFile();
        } catch {
            return false;
        }
    });
    if (!textFiles.length) return;

    const patterns = [
        /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----/,
        /cgi-bin\/webhook\/send\?key=[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
        /(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,})/,
        /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
        /(?:api[_-]?token|ssh[_-]?(?:pass(?:word)?|key)|private[_ -]?key|password)\s*[:=]\s*['"][^'"\s]{10,}['"]/i,
    ];
    const addedLines = execFileSync('git', [
        'diff', '--cached', '--no-ext-diff', '--no-textconv', '--unified=0', '--',
        ...textFiles.map(name => ':(literal)' + name),
    ], { cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
        .split(/\r?\n/).filter(line => line.startsWith('+') && !line.startsWith('+++'));
    if (addedLines.some(line => patterns.some(re => re.test(line)))) {
        console.error('暂存差异中疑似有密钥或凭据。请删除真实凭据；如为示例，请改用占位符并人工复核。');
        process.exit(1);
    }
}

module.exports = { precommit };
if (require.main === module) {
    try {
        precommit(process.cwd());
    } catch (error) {
        console.error('预提交检查无法完成：' + error.message);
        process.exit(1);
    }
}
