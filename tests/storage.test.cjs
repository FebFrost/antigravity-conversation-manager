const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');

test('local groups persist, reject untrusted frames, stale writes and duplicates', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'conversation-manager-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  let handler;
  function mock(id) {
    if (id === 'electron') return {
      app: {getPath: () => dir},
      ipcMain: {handle: (_, fn) => { handler = fn; }},
    };
    if (id === './utils') return {
      isLocalHubTopFrame: e => e.trusted,
      getLocalHubWindows: () => [],
    };
    return require(id);
  }
  const script = fs.readFileSync(path.join(__dirname, '..', 'main.cjs'), 'utf8');
  const start = () => vm.runInNewContext(script, {require: mock});
  start();
  const event = {trusted: true};
  assert.throws(() => handler({}), /Local hub required/);
  const state = handler(event);
  state.groups.push({id: 'one', name: '项目', items: [{id: 'a', title: '对话'}]});
  handler(event, state);
  start();
  assert.equal(handler(event).groups[0].items[0].title, '对话');
  assert.equal(handler(event, {rev: 0, groups: []}).conflict, true);
  state.groups[0].items.push({id: 'a', title: '重复'});
  assert.throws(() => handler(event, state), /Invalid conversation/);
  assert.equal(handler(event).groups[0].items.length, 1);
});
