// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// Run: node --test   (from this folder; Node 18+, no dependencies)
//
// The cards' rules and their side of the BingoDrawn contract. The page is run
// as the browser runs it: the vendored contract bundle, then the inline script,
// in one vm context with a stub DOM, an in-memory localStorage and a fake APKBus.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CONTRACT = fs.readFileSync(path.join(ROOT, 'vendor/apk-contracts/apk-contracts.global.js'), 'utf8');
const SCRIPT = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const KEY = 'apk.games.bingo.drawn';

function stub() {
    return new Proxy(function () {}, {
        get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : typeof k === 'symbol' ? undefined : k === 'length' ? 0 : stub()),
        set: () => true, apply: () => stub(), construct: () => stub(),
    });
}
async function page(stored) {
    const mem = new Map(stored === undefined ? [] : [[KEY, stored]]);
    const subs = [];
    const ctx = vm.createContext({
        document: stub(), Math, JSON, Date, Number, Array, Promise, setTimeout,
        addEventListener() {},
        localStorage: { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) },
        APKBus: { connect: async () => ({ subscribe: (filter, cb) => { subs.push({ filter, cb }); return () => {}; } }) },
    });
    ctx.window = ctx;
    vm.runInContext(CONTRACT, ctx, { filename: 'apk-contracts.global.js' });
    vm.runInContext(SCRIPT, ctx, { filename: 'index.html <script>' });
    await new Promise(r => setImmediate(r));
    return { ctx, mem, subs, run: (src) => vm.runInContext(src, ctx) };
}

let P;
test.before(async () => { P = await page(); });

const grid = (rows) => rows.map(r => r.split('').map(c => c === 'x'));
const EMPTY = ['.....', '.....', '..x..', '.....', '.....']; // the free space

test('the page loads the vendored contract and the shared bus helper, and has no bus client of its own', () => {
    assert.match(html, /<script src="vendor\/apk-contracts\/apk-contracts\.global\.js"><\/script>/);
    assert.match(html, /<script src="\/FrontEnd\/shared\/apk-bus\.js"><\/script>/);
    assert.doesNotMatch(SCRIPT, /brokerUrl|withLib|mqtt\.connect|:9001|location\.hostname|APK\.audio\/Games/);
});

test('it subscribes to the contract topic', () => {
    assert.equal(P.subs.length, 1);
    assert.equal(P.subs[0].filter, 'APK.audio/Games/Bingo/Drawn');
});

test('isWin line: any row, any column, either diagonal', () => {
    const isWin = P.ctx.isWin;
    assert.equal(isWin(grid(EMPTY), 'line'), false);
    for (let r = 0; r < 5; r++) {
        const g = grid(EMPTY); g[r] = [true, true, true, true, true];
        assert.equal(isWin(g, 'line'), true, `row ${r}`);
    }
    for (let c = 0; c < 5; c++) {
        const g = grid(EMPTY); for (let r = 0; r < 5; r++) g[r][c] = true;
        assert.equal(isWin(g, 'line'), true, `column ${c}`);
    }
    assert.equal(isWin(grid(['x....', '.x...', '..x..', '...x.', '....x']), 'line'), true);
    assert.equal(isWin(grid(['....x', '...x.', '..x..', '.x...', 'x....']), 'line'), true);
    assert.equal(isWin(grid(['xxxx.', '.....', '..x..', '.....', '.....']), 'line'), false, 'four is not a line');
});

test('isWin 2lines / 2vertical / blackout', () => {
    const isWin = P.ctx.isWin;
    const twoRows = grid(['xxxxx', '.....', 'xxxxx', '.....', '.....']);
    assert.equal(isWin(twoRows, '2lines'), true);
    assert.equal(isWin(twoRows, '2vertical'), false);
    const oneRow = grid(['xxxxx', '.....', '..x..', '.....', '.....']);
    assert.equal(isWin(oneRow, '2lines'), false);
    const twoCols = grid(['x...x', 'x...x', 'x.x.x', 'x...x', 'x...x']);
    assert.equal(isWin(twoCols, '2vertical'), true);
    assert.equal(isWin(twoCols, '2lines'), false);
    assert.equal(isWin(grid(['xxxxx', 'xxxxx', 'xxxxx', 'xxxxx', 'xxxx.']), 'blackout'), false);
    assert.equal(isWin(grid(['xxxxx', 'xxxxx', 'xxxxx', 'xxxxx', 'xxxxx']), 'blackout'), true);
    assert.equal(isWin(grid(['xxxxx', 'xxxxx', 'xxxxx', 'xxxxx', 'xxxxx']), 'nonsense'), false);
});

test('getRandomNumbers: count distinct numbers inside the column range', () => {
    for (const [min, max] of [[1, 15], [16, 30], [31, 45], [46, 60], [61, 75]])
        for (let i = 0; i < 200; i++) {
            const a = [...P.ctx.getRandomNumbers(min, max, 5)];
            assert.equal(new Set(a).size, 5);
            assert.ok(a.every(n => Number.isInteger(n) && n >= min && n <= max), `${a}`);
        }
});

test('readCalled: the caller\'s v1 payload, implicit or explicit', () => {
    const now = Date.now();
    assert.deepEqual([...P.ctx.readCalled(JSON.stringify({ drawn: [12, 7], at: now }), now)], [12, 7]);
    assert.deepEqual([...P.ctx.readCalled(JSON.stringify({ schemaVersion: 1, drawn: [75], at: now }), now)], [75]);
});

for (const [why, text] of [
    ['empty (the RESET)', ''],
    ['the pre-timestamp bare array', '[1,2,3]'],
    ['a future schemaVersion', JSON.stringify({ schemaVersion: 2, drawn: [1], at: Date.now() })],
    ['older than the 12 h TTL', JSON.stringify({ drawn: [1], at: Date.now() - 13 * 3600e3 })],
    ['a ball out of range', JSON.stringify({ drawn: [76], at: Date.now() })],
]) {
    test(`readCalled: ${why} is no caller`, () => {
        assert.equal(P.ctx.readCalled(text, Date.now()), null);
    });
}

test('a bus message is mirrored into the local key; the empty RESET clears it', async () => {
    const p = await page();
    const text = JSON.stringify({ schemaVersion: 1, drawn: [9], at: Date.now() });
    p.subs[0].cb('APK.audio/Games/Bingo/Drawn', text);
    assert.equal(p.mem.get(KEY), text);
    assert.deepEqual([...p.run('calledNumbers()')], [9]);
    p.subs[0].cb('APK.audio/Games/Bingo/Drawn', '');
    assert.equal(p.mem.has(KEY), false);
    assert.equal(p.run('calledNumbers()'), null);
});
