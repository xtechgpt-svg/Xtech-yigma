const assert = require('assert');
const E = require('./src/engine.js');
const items = E.withIds(require('./seed.json'));
const b = (budget, purpose, ddr, extra = {}) => E.build(items, { budget, purpose, mode: 'wholesale', ddr, ...extra });

for (const [budget, purpose] of [[600, 'game'], [1000, 'game'], [1500, 'work'], [400, 'office']]) {
  for (const d of [4, 5]) {
    const r = b(budget, purpose, d);
    assert.ok(r.ok, `${budget} ${purpose} DDR${d}`);
    assert.strictEqual(E.info(r.parts.mb).ddr, d, `mb ${budget} ${purpose} DDR${d}: ${r.parts.mb.n}`);
    assert.strictEqual(E.info(r.parts.ram).ddr, d, `ram DDR${d}`);
    assert.ok(!r.warnings.some(w => /DDR/.test(w)), 'no ddr warning');
    console.log(`$${budget} ${purpose} DDR${d}: ${r.parts.mb.n.slice(0, 30)} | ${r.parts.ram.n.slice(0, 28)} | $${r.total}`);
  }
}
// DDR3 — arzon ofis yig'ma
let r = b(150, 'office', 3);
assert.ok(r.ok);
assert.strictEqual(E.info(r.parts.ram).ddr, 3);
console.log('$150 office DDR3:', r.parts.cpu.n.slice(0, 25), '|', r.parts.ram.n, '| $' + r.total);
// DDR3 + katta budjet — natija chiqishi kerak (yoki DDR3, yoki ogohlantirish bilan boshqa tur)
r = b(1200, 'game', 3);
assert.ok(r.ok);
const d3 = E.info(r.parts.ram).ddr;
assert.ok(d3 === 3 || r.warnings.some(w => /DDR3/.test(w)), 'DDR3 fallback warns');
console.log('$1200 game DDR3:', 'ddr' + d3, r.warnings.filter(w => /DDR/.test(w)));
// Avto (0) — avvalgidek
assert.ok(b(800, 'game', 0).ok);
console.log('PASS');
