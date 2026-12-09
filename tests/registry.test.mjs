import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const tools=JSON.parse(fs.readFileSync(new URL('../src/tools.json',import.meta.url),'utf8').replace(/^\uFEFF/,''));
test('registry matches canonical planning IDs and only tested PDF and image tools are available',()=>{const plan=fs.readFileSync('TOOL_REGISTRY.md','utf8');const ids=[...plan.matchAll(/^\| ((?:pdf|image|office|nepali)-[^ ]+) \|/gm)].map(m=>m[1]);assert.equal(tools.length,40);assert.deepEqual(tools.map(t=>t.id),ids);assert.equal(new Set(ids).size,40);assert.ok(tools.every(t=>t.status===(['pdf','image'].includes(t.category)?'available':'planned')));for(const [category,count] of [['pdf',12],['image',12],['office',8],['nepali',8]])assert.equal(tools.filter(t=>t.category===category).length,count);});
