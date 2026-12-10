import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const tools=JSON.parse(fs.readFileSync(new URL('../src/tools.json',import.meta.url),'utf8').replace(/^\uFEFF/,''));
test('registry matches canonical planning IDs and all 57 verified tools are available',()=>{const plan=fs.readFileSync('TOOL_REGISTRY.md','utf8');const ids=[...plan.matchAll(/^\| ((?:pdf|image|office|nepali)-[^ ]+) \|/gm)].map(m=>m[1]);assert.equal(tools.length,57);assert.deepEqual(tools.map(t=>t.id),ids);assert.equal(new Set(ids).size,57);assert.ok(tools.every(t=>t.status===(['pdf','image','office','nepali'].includes(t.category)?'available':'planned')));for(const [category,count] of [['pdf',20],['image',20],['office',8],['nepali',9]])assert.equal(tools.filter(t=>t.category===category).length,count);});
