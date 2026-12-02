const assert = require('assert');
const E = require('./src/engine.js');
global.ENGINE = E;
const FPS = require('./src/fps.js');
const items = E.withIds(require('./seed.json'));
const find = (c, re) => items.find(x => x.c === c && re.test(x.n.toLowerCase()));
const num = t => (t.match(/~(\d+)–(\d+)/) || []).slice(1).map(Number);
const row = (r, name) => r.rows.find(x => x.name === name);

const c12400f = find('cpu', /12400f/), c2400 = find('cpu', /i5 2400/), c14900 = find('cpu', /14900k/), c14400 = find('cpu', /14400(?!f)/);
const g5060 = find('gpu', /5060(?!\s*ti)/), g5060ti = find('gpu', /5060\s*ti/);

// 1. o'rta yig'ma: 12400F + 5060
let r = FPS.estimate({ cpu: c12400f, gpu: g5060 });
assert.strictEqual(FPS.GAMES.length, 8);
assert.strictEqual(r.rows.length, 8);
let [lo, hi] = num(row(r, 'CS2').text);
assert.ok(lo >= 230 && hi <= 320, 'CS2 ' + row(r, 'CS2').text);
[lo, hi] = num(row(r, 'Cyberpunk 2077').text);
assert.ok(lo >= 70 && hi <= 105, 'Cyberpunk ' + row(r, 'Cyberpunk 2077').text);
assert.ok(/taxminiy/.test(r.note));

// 2. videokartasiz (ichki grafika)
r = FPS.estimate({ cpu: c14400 });
assert.strictEqual(row(r, 'Cyberpunk 2077').text, '—');
assert.ok(/~\d+/.test(row(r, 'CS2').text), 'iGPU CS2 ' + row(r, 'CS2').text);

// 3. eski CPU kuchli GPU ni cheklaydi
const old = num(row(FPS.estimate({ cpu: c2400, gpu: g5060ti }), 'CS2').text)[1];
const neu = num(row(FPS.estimate({ cpu: c14900, gpu: g5060ti }), 'CS2').text)[1];
assert.ok(old < neu * 0.6, `old ${old} new ${neu}`);

// 4. juda kuchli yig'ma — GTA V chegarasi
const big = { c: 'gpu', n: 'MSI RTX 5080 16GB', b: 'M', p: 1200, id: 'x' };
[lo, hi] = num(row(FPS.estimate({ cpu: c14900, gpu: big }), 'GTA V').text);
assert.ok(hi <= 200, 'GTA ' + hi);

// 5. noma'lum GPU va bo'sh
assert.ok(FPS.estimate({ cpu: c12400f, gpu: { c: 'gpu', n: 'Noname XYZ 8GB', b: 'M', p: 100, id: 'y' } }));
assert.strictEqual(FPS.estimate({}), null);
assert.strictEqual(FPS.estimate({ gpu: g5060 }), null);

// ko'rib chiqish uchun
for (const [c, g] of [[c14400, null], [c12400f, find('gpu', /1650/)], [c12400f, g5060], [c14400, g5060ti], [c14900, big]]) {
  const e = FPS.estimate({ cpu: c, gpu: g });
  console.log((c.n.slice(0, 22) + ' + ' + (g ? g.n.slice(0, 20) : 'iGPU')).padEnd(46), e.rows.map(x => x.name.split(' ')[0] + ' ' + x.text).join(' | '));
}
console.log('PASS');
