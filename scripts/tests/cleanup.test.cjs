const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

const scripts = path.resolve(__dirname, '..');

test('local Git guard blocks sensitive files and credential-shaped staged text', () => {
    const fixture = fs.mkdtempSync(path.join(os.tmpdir(), '4amy-guard-'));
    const git = (...args) => spawnSync('git', ['-C', fixture, ...args], {
        cwd: path.resolve(scripts, '..'),
        encoding: 'utf8',
        timeout: 10000,
    });
    try {
        fs.mkdirSync(path.join(fixture, 'scripts'));
        for (const name of ['open-source-hook.cjs', 'setup-git-hooks.cjs']) {
            fs.copyFileSync(path.join(scripts, name), path.join(fixture, 'scripts', name));
        }
        assert.equal(git('init', '-q').status, 0);
        assert.equal(git('config', '--local', 'user.name', 'Fixture').status, 0);
        assert.equal(git('config', '--local', 'user.email', 'fixture@example.invalid').status, 0);

        const installed = spawnSync(process.execPath, [path.join(fixture, 'scripts', 'setup-git-hooks.cjs')], {
            cwd: fixture,
            encoding: 'utf8',
            timeout: 10000,
        });
        assert.equal(installed.status, 0, installed.stderr);
        assert.ok(fs.existsSync(path.join(fixture, '.git', 'hooks', 'pre-commit')));

        // The public template is not treated as a private environment file.
        fs.writeFileSync(path.join(fixture, '.env.example'), 'JWT_SECRET=your-example-value\n');
        assert.equal(git('add', '.env.example').status, 0);
        const initial = git('commit', '-m', 'fixture baseline');
        assert.equal(initial.status, 0, initial.stderr || initial.stdout);
        const head = git('rev-parse', 'HEAD').stdout.trim();

        for (const sensitive of ['.env', '.env.local', 'config.key', 'uploads/p.jpg', 'data/app.db', 'dist/private.zip']) {
            const file = path.join(fixture, sensitive);
            const dir = path.dirname(file);
            try {
                fs.mkdirSync(dir, { recursive: true });
                fs.writeFileSync(file, 'synthetic fixture only');
                const added = git('add', '-f', sensitive);
                assert.equal(added.status, 0, added.stderr);
                const blocked = git('commit', '-m', 'fixture');
                assert.match(blocked.stderr, /阻止暂存/, sensitive + ' was not blocked');
                assert.equal(git('rev-parse', 'HEAD').stdout.trim(), head);
                git('reset', '--quiet');
            } finally {
                fs.rmSync(dir === fixture ? file : dir, { recursive: true, force: true });
            }
        }

        const marker = ['-----BEGIN ', 'OPENSSH PRIVATE KEY-----'].join('');
        const example = path.join(fixture, 'example.js');
        fs.writeFileSync(example, 'const fixtureValue = ' + JSON.stringify(marker) + ';\n');
        try {
            assert.equal(git('add', 'example.js').status, 0);
            const blocked = git('commit', '-m', 'fixture');
            assert.match(blocked.stderr, /疑似有密钥或凭据/);
            assert.equal(git('rev-parse', 'HEAD').stdout.trim(), head);
        } finally {
            git('reset', '--quiet');
            fs.rmSync(example, { force: true });
        }
    } finally {
        fs.rmSync(fixture, { recursive: true, force: true });
    }
});

test('configuration helper generates a JWT while keeping user-chosen passwords', () => {
    const fixture = fs.mkdtempSync(path.join(os.tmpdir(), '4amy-config-'));
    try {
        fs.mkdirSync(path.join(fixture, 'scripts'));
        const helper = path.join(fixture, 'scripts', 'check-config.cjs');
        fs.copyFileSync(path.join(scripts, 'check-config.cjs'), helper);
        const envFile = path.join(fixture, '.env');
        const run = (...args) => spawnSync(process.execPath, [helper, ...args], {
            cwd: fixture,
            encoding: 'utf8',
            timeout: 10000,
        });

        fs.copyFileSync(path.join(scripts, '..', '.env.example'), envFile);
        assert.notEqual(run().status, 0, 'template placeholders must be rejected');
        assert.notEqual(run('--generate-jwt').status, 0, 'generator must not accept placeholder passwords');

        fs.writeFileSync(envFile, [
            'JWT_SECRET=请替换为随机生成的值',
            'GOLDEN_PASSWORD=Local-Test-Golden',
            'WHITE_PASSWORD=Local-Test-White01',
            '',
        ].join('\n'));
        const generated = run('--generate-jwt');
        assert.equal(generated.status, 0, generated.stderr);
        const content = fs.readFileSync(envFile, 'utf8');
        assert.match(content, /^JWT_SECRET=[a-f0-9]{64}$/m);
        assert.match(content, /^GOLDEN_PASSWORD=Local-Test-Golden$/m);
        assert.match(content, /^WHITE_PASSWORD=Local-Test-White01$/m);
        assert.equal(run().status, 0);
    } finally {
        fs.rmSync(fixture, { recursive: true, force: true });
    }
});
