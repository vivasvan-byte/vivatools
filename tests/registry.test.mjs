import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const tools = JSON.parse(
  fs.readFileSync(new URL('../src/tools.json', import.meta.url), 'utf8').replace(/^\uFEFF/, '')
);

test('VivaTools 2.0 registry contains exactly 27 unique available tools', () => {
  assert.equal(tools.length, 27);
  const ids = tools.map(t => t.id);
  assert.equal(new Set(ids).size, 27);
  assert.ok(tools.every(t => t.status === 'available'));
  assert.equal(tools.filter(t => t.group === 'essential').length, 12);
  assert.equal(tools.filter(t => t.group === 'additional').length, 6);
  assert.equal(tools.filter(t => t.group === 'nepali').length, 9);
  assert.equal(tools.filter(t => t.category === 'pdf').length, 18);
  assert.equal(tools.filter(t => t.category === 'nepali').length, 9);
});
