// With a dust cover fitted, every tool change opens the cover before the
// spindle moves and closes it once the change is done (after the move back).
// Without one, nothing is sent. Run: node dust-cover.test.js
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const assert = require('assert');
function run(command, extra = {}, tool = 1) {
  const code = fs.readFileSync(path.join(__dirname, 'commands.js'), 'utf8').replace(/^export \{[^}]*\};?\s*$/m, '');
  const ctx = { console, pluginContext: { armTlsWriteback() {}, getFirmwareSetting() { return null; } } };
  vm.createContext(ctx);
  vm.runInContext(code + '\n;this.__api = { onBeforeCommand, buildInitialConfig };', ctx);
  const settings = ctx.__api.buildInitialConfig({ toolSetter: { x: 10, y: 20, z: -80 }, pocket1: { x: 100, y: 50, z: -60 }, parking: { x: 100, y: 50, z: 0 }, pockets: 6, ...extra });
  const context = { machineState: { tool, toolLengthSet: true, mpos: { x: 300, y: 200, z: 0 } }, tools: [1, 2, 3].map(n => ({ toolId: n, toolNumber: n })), safeZHeight: -5 };
  return ctx.__api.onBeforeCommand([{ command, isOriginal: true, displayCommand: null }], context, settings)
    .map(c => c.command).join('\n').split('\n').map(l => l.trim()).filter(Boolean);
}
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };
const OPEN = '(DONGLE:ncrapidchange:cover:open)', CLOSE = '(DONGLE:ncrapidchange:cover:close)';
const firstMove = (ls) => ls.findIndex(l => /^G53 G[01] /.test(l));
const lastMove = (ls) => ls.length - 1 - [...ls].reverse().findIndex(l => /^G53 G[01] /.test(l));

t('no dust cover: nothing is sent to the cover', () => {
  assert.ok(!run('M6 T2').some(l => /cover:/.test(l)));
});

t('cover opens before the first move, with a wait for it to finish', () => {
  const ls = run('M6 T2', { dustCover: true });
  const o = ls.indexOf(OPEN);
  assert.ok(o > 0 && o < firstMove(ls), 'open comes before any move');
  assert.equal(ls[o - 1], 'G4 P0', 'the machine has stopped first');
  assert.equal(ls[o + 1], '(DONGLE_WAIT:ncrapidchange:cover=1:0:3)', 'waits until the board says it is open');
  assert.equal(ls.filter(l => l === OPEN).length, 1);
});

t('cover closes after the last move, once', () => {
  const ls = run('M6 T2', { dustCover: true });
  const c = ls.indexOf(CLOSE);
  assert.ok(c > lastMove(ls), 'close comes after every move, the move back included');
  assert.equal(ls[c - 1], 'G4 P0');
  assert.equal(ls[c + 1], '(DONGLE_WAIT:ncrapidchange:cover=0:0:3)');
  assert.equal(ls.filter(l => l === CLOSE).length, 1);
});

t('unloading (T0) and a hand tool open and close it too', () => {
  for (const cmd of ['M6 T0', 'M6 T9']) {
    const ls = run(cmd, { dustCover: true });
    assert.ok(ls.indexOf(OPEN) > 0 && ls.indexOf(CLOSE) > ls.indexOf(OPEN), cmd);
  }
});

t('a tool length measurement alone opens first and closes at safe Z', () => {
  const ls = run('$TLS', { dustCover: true });
  const o = ls.indexOf(OPEN), c = ls.indexOf(CLOSE);
  assert.ok(o > 0 && o < firstMove(ls), 'open comes before any move');
  assert.equal(ls[o + 1], '(DONGLE_WAIT:ncrapidchange:cover=1:0:3)');
  assert.equal(ls[lastMove(ls)], 'G53 G0 Z-5', 'the last move is the retract to safe Z');
  assert.ok(c > lastMove(ls), 'close comes after the retract');
  assert.equal(ls[c + 1], '(DONGLE_WAIT:ncrapidchange:cover=0:0:3)');
  assert.equal(ls.filter(l => l === OPEN).length + ls.filter(l => l === CLOSE).length, 2);
});

t('a tool length measurement without a cover sends nothing to it', () => {
  assert.ok(!run('$TLS').some(l => /cover/.test(l)));
});

console.log(`${n} passed`);
