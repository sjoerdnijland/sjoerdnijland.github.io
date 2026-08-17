#!/usr/bin/env node
/**
 * Pre-push console error checker.
 * Visits every public HTML page in a local server and fails if any
 * breaking JS errors are detected (TypeError, ReferenceError, SyntaxError, etc.)
 */

const { chromium } = require('playwright');
const { execSync, spawn }  = require('child_process');
const path = require('path');
const fs   = require('fs');

// ── Config ───────────────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '..');
const PORT = 8788;
const BASE = `http://localhost:${PORT}`;

// Pages to check (relative paths)
const PAGES = [
    'index.html',
    'enter.html',
    'reader.html',
    'wiki.html',
    'podcast.html',
    'map.html',
    'feed.html',
    'legal.html',
    'reviews.html',
    'podcast-player.html',
];

// Ignore patterns — third-party noise that isn't our code's fault
const IGNORE = [
    /fonts\.googleapis\.com/,
    /fonts\.gstatic\.com/,
    /supabase\.co/,
    /Failed to load resource.*favicon/i,
    /ERR_BLOCKED_BY_CLIENT/,            // ad blockers
    /Content Security Policy/i,
    /Cross-Origin/i,
    /\/uploads\//,                      // excluded from git intentionally
    /\/assets\/mp3\//,                  // excluded from git intentionally
    /ERR_FILE_NOT_FOUND/,
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function isIgnored(msg) {
    return IGNORE.some(re => re.test(msg));
}

// ── dist/ drift guard ────────────────────────────────────────────────────────
// index.html serves committed dist/*.js directly (no build step on GitHub Pages),
// so a src/*.jsx edit with a forgotten `npm run build` ships stale JS silently —
// exactly how the original Lighthouse fix regressed unnoticed. Rebuild and diff
// before every push so drift fails loud instead of shipping quiet.
function checkDistDrift() {
    try {
        execSync('npm run build', { cwd: ROOT, stdio: 'pipe' });
    } catch (e) {
        console.error('\x1b[31m✖ `npm run build` failed — push blocked.\x1b[0m\n');
        console.error((e.stdout || '').toString());
        console.error((e.stderr || '').toString());
        console.error('If babel isn\'t found, run `npm install` first — dist/ needs @babel/cli, which was added as a devDependency.\n');
        process.exit(1);
    }
    const diff = execSync('git diff --name-only -- dist/', { cwd: ROOT }).toString().trim();
    if (diff) {
        console.error('\x1b[31m✖ dist/ is out of sync with src/*.jsx — push blocked.\x1b[0m');
        console.error('  Stale/uncommitted compiled files:');
        for (const f of diff.split('\n')) console.error(`    ${f}`);
        console.error('\n  Run `npm run build` and commit the result.\n');
        process.exit(1);
    }
}

// ── Main ──────────────────────────────────────────────────────────────────────

(async () => {
    checkDistDrift();

    // Start local server
    const server = spawn('npx', ['serve', ROOT, '-l', String(PORT), '--no-clipboard'], {
        stdio: 'ignore', shell: true,
    });
    await new Promise(r => setTimeout(r, 1500)); // let server boot

    const browser = await chromium.launch();
    const results = [];

    for (const page of PAGES) {
        const url  = `${BASE}/${page}`;
        const tab  = await browser.newPage();
        const errs = [];

        // An uncaught top-level page error (thrown exception, redeclaration, etc.) is
        // blocking regardless of its Error subclass — matching against a fixed list of
        // class-name substrings (the old approach) missed real breakage whose message
        // doesn't happen to contain "TypeError"/"SyntaxError"/etc., e.g. V8's redeclaration
        // error "Identifier 'x' has already been declared", which let a page that failed
        // to render at all (empty #root) pass this check silently.
        tab.on('pageerror', err => {
            const text = err.message;
            if (!isIgnored(text)) errs.push({ kind: 'uncaught', blocking: true, text });
        });

        tab.on('console', msg => {
            if (msg.type() !== 'error') return;
            const text = msg.text();
            const loc  = msg.location();
            const detail = loc?.url ? `${text} — ${loc.url}` : text;
            if (isIgnored(detail)) return;
            // 404 resource failures are warnings; JS errors in our own scripts are blocking
            const isOwn = loc?.url && loc.url.includes(`localhost:${PORT}`) && !loc.url.match(/\.(css|png|jpg|webp|ttf|woff|mp3|json)$/);
            errs.push({ kind: isOwn ? 'js-error' : '404/missing', blocking: isOwn, text: detail });
        });

        try {
            await tab.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
            // Let deferred scripts settle
            await tab.waitForTimeout(1000);
        } catch (e) {
            errs.push({ kind: 'load', text: e.message });
        }

        await tab.close();
        results.push({ page, errs });
    }

    await browser.close();
    server.kill();

    // ── Report ────────────────────────────────────────────────────────────────
    const blocking = results.filter(r => r.errs.some(e => e.blocking));
    const warnings = results.filter(r => r.errs.some(e => !e.blocking) && !r.errs.some(e => e.blocking));

    if (warnings.length) {
        console.warn('\x1b[33m⚠ Non-blocking warnings (missing assets, data files):\x1b[0m');
        for (const { page, errs } of warnings) {
            console.warn(`  ${page}`);
            for (const e of errs.filter(e => !e.blocking)) {
                console.warn(`    [${e.kind}] ${e.text.slice(0, 160)}`);
            }
        }
        console.warn('');
    }

    if (blocking.length === 0) {
        console.log('\x1b[32m✓ No JS errors across ' + PAGES.length + ' pages.\x1b[0m');
        process.exit(0);
    }

    console.error('\x1b[31m✖ JS errors detected — push blocked.\x1b[0m\n');
    for (const { page, errs } of blocking) {
        console.error(`  \x1b[33m${page}\x1b[0m`);
        for (const e of errs.filter(e => e.blocking)) {
            console.error(`    [${e.kind}] ${e.text.slice(0, 200)}`);
        }
    }
    console.error('\nFix the errors above, or add patterns to IGNORE in scripts/check-console.js.\n');
    process.exit(1);
})();
