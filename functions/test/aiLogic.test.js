'use strict';
// aiLogic（純粋ロジック）の単体テスト: node test/aiLogic.test.js
const assert = require('node:assert');
const logic = require('../aiLogic');

let passed = 0;
const check = (label, fn) => { fn(); passed += 1; console.log('  ok: ' + label); };

check('既定モデルは gpt-4o-mini', () => assert.strictEqual(logic.AI_MODEL, 'gpt-4o-mini'));
check('月間上限の既定値がある', () => assert.ok(logic.MONTHLY_AI_LIMIT > 0));

check('usageDocId は YYYY-MM', () => {
  assert.strictEqual(logic.usageDocId(new Date(Date.UTC(2026, 0, 15))), '2026-01');
  assert.strictEqual(logic.usageDocId(new Date(Date.UTC(2026, 11, 31))), '2026-12');
});

check('isOverLimit の境界', () => {
  assert.strictEqual(logic.isOverLimit(0, 200), false);
  assert.strictEqual(logic.isOverLimit(199, 200), false);
  assert.strictEqual(logic.isOverLimit(200, 200), true);
  assert.strictEqual(logic.isOverLimit(250, 200), true);
  assert.strictEqual(logic.isOverLimit(logic.MONTHLY_AI_LIMIT), true);
  assert.strictEqual(logic.isOverLimit(undefined), false);
});

check('buildChatMessages は system + 履歴', () => {
  const msgs = logic.buildChatMessages([
    { role: 'user', content: 'こんにちは' },
    { role: 'system', content: '混入させない' },
    { role: 'assistant', content: 'はい' },
    { role: 'user', content: '' },
    null
  ]);
  assert.strictEqual(msgs.length, 3);
  assert.strictEqual(msgs[0].role, 'system');
  assert.strictEqual(msgs[1].content, 'こんにちは');
  assert.strictEqual(msgs[2].role, 'assistant');
});

check('buildStrategyMessages に状況が入る', () => {
  const msgs = logic.buildStrategyMessages('機動力野球型', { inning: 7, outs: 1, scoreDiff: -1, runnersText: '一塁' });
  assert.ok(msgs[1].content.includes('7回'));
  assert.ok(msgs[1].content.includes('走者一塁'));
  assert.ok(msgs[0].content.includes('機動力野球型'));
});

check('buildAutoLineupMessages に選手とJSON指示が入る', () => {
  const msgs = logic.buildAutoLineupMessages([
    { name: '田中', position: 'P', subPositions: ['RF'], defense: 'A', arm: 'S', speed: 'B' },
    { name: '鈴木', position: 'C', defense: 'S', arm: 'A', speed: 'C' }
  ]);
  assert.ok(msgs[1].content.includes('0: 田中 - P'));
  assert.ok(msgs[1].content.includes('サブ:RF'));
  assert.ok(msgs[1].content.includes('"SS": 5'));
});

check('parseLineupJson', () => {
  assert.deepStrictEqual(logic.parseLineupJson('結果は {"P": 0, "C": 1} です'), { P: 0, C: 1 });
  assert.strictEqual(logic.parseLineupJson('JSONなし'), null);
  assert.strictEqual(logic.parseLineupJson(null), null);
});

console.log('aiLogic.test.js: ' + passed + '/8 passed');
