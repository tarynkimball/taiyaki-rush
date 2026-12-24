const test = require('node:test'),
  assert = require('node:assert/strict');
const { Round, HZ } = require('../src/engine.js');
const { rank, allowed, qualifies } = require('../src/scores.js');
test('only fish, two sodas, and cans across 100 two-minute rounds', () => {
  for (let seed = 1; seed <= 100; seed++) {
    let rng = seed;
    const r = new Round(() => (rng = (rng * 16807) % 2147483647) / 2147483647),
      sodas = [],
      koi = [];
    const normal = r.spawn.bind(r);
    r.spawn = (k) => {
      assert([0, 1, 2, 3].includes(k));
      normal(k);
      if (k === 3) {
        assert(Math.abs(r.x - r.drops.at(-1).x) <= 0.421);
        assert(r.time >= koi.length * 15 + 5 && r.time < koi.length * 15 + 10);
        koi.push(r.time);
      }
      if (k === 1) {
        sodas.push(r.time);
        assert(Math.abs(r.x - r.drops.at(-1).x) <= 0.5);
      }
    };
    while (!r.done) {
      if (r.ticks % 191 === 0) r.dir *= -1;
      r.step();
    }
    assert.equal(koi.length, 8);
    assert.deepEqual(sodas, [30, 80]);
    r.step();
    assert.equal(r.time, 120);
  }
});
test('seven visible, unlimited score, half-up, empty plate safe', () => {
  const r = new Round();
  for (let i = 0; i < 10; i++) r.catch(0);
  assert.deepEqual([r.stack, r.score], [7, 100]);
  r.score = 255;
  r.catch(2);
  r.catch(2);
  assert.deepEqual([r.stack, r.score, r.spills], [0, 229, 1]);
});
test('boost doubles points, lasts 20 seconds even after spills', () => {
  const r = new Round();
  r.next = r.nextKoi = Infinity;
  r.catch(1);
  r.catch(0);
  r.catch(2);
  r.catch(0);
  assert.equal(r.score, 38);
  for (let i = 0; i < 20 * HZ - 1; i++) r.step();
  assert(r.boost > 0);
  r.step();
  assert.equal(r.boost, 0);
  r.catch(0);
  assert.equal(r.score, 48);
});
test('edge, top catches, no side contact', () => {
  const r = new Round();
  r.next = r.nextKoi = Infinity;
  while (r.time < 2) r.step();
  assert.equal(r.x, 0.945);
  r.dir = -1;
  r.step();
  assert(r.x < 0.945);
  r.stack = 6;
  r.drops.push({ x: r.x, y: r.top - 0.0001, kind: 0 });
  r.step();
  assert.equal(r.stack, 7);
  r.drops.push({ x: r.x, y: r.top + 0.02, kind: 2 });
  r.step();
  assert.equal(r.stack, 7);
});
test('scores validate entries and preserve ties', () => {
  const rows = rank(
    Array.from({ length: 12 }, (_, i) => ({ score: 10, name: 'CAT', i })).concat([
      null,
      { score: Infinity, name: 'CAT' },
    ]),
  );
  assert.equal(rows.length, 10);
  assert.equal(rows[9].i, 9);
  assert(!qualifies(rows, 10));
  assert(qualifies(rows, 11));
  assert(!qualifies([], 0));
  assert(allowed('XXX'));
  assert(!allowed('A1C'));
  assert(!allowed('ABCD'));
  assert(allowed('ABC'));
});
test('fish at the rim count, near-miss cans are safe, and soda reach stays unchanged', () => {
  for (const stack of [0, 3, 7])
    for (const direction of [-1, 1])
      for (const boost of [0, 20]) {
        function contact(kind, offset) {
          const r = new Round();
          r.stack = stack;
          r.dir = direction;
          r.until = boost * HZ;
          r.drops.push({
            x: r.x + direction * (offset + (boost ? 0.7625 : 0.53125) / HZ),
            y: r.top - 0.0001,
            kind,
          });
          r.step();
          return !r.drops.length;
        }
        assert(contact(0, 0.125));
        assert(!contact(0, 0.14));
        assert(contact(1, 0.08));
        assert(!contact(1, 0.09));
        assert(contact(2, 0.05));
        assert(!contact(2, 0.06));
      }
});

test('koi score, stack, spill and boost', () => {
  const r = new Round();
  r.catch(3);
  assert.equal(r.score, 30);
  assert.equal(r.layers[0], 3);
  r.catch(1);
  r.catch(3);
  assert.equal(r.score, 90);
  for (let i = 0; i < 7; i++) r.catch(0);
  r.catch(3);
  assert.equal(r.stack, 7);
  assert.equal(r.layers[6], 3);
  assert.equal(r.score, 290);
  r.catch(2);
  assert.equal(r.score, 261);
  assert.equal(r.stack, 0);
});
test('final countdown and finish fire once at the new time limit', () => {
  const ticks = [];
  const r = new Round(Math.random, (name) => {
    if (name === 'tick' || name === 'finish') ticks.push([name, r.time]);
  });
  for (let i = 0; i < 121 * HZ; i++) r.step();
  assert.deepEqual(ticks, [
    ...Array.from({ length: 10 }, (_, i) => ['tick', 110 + i]),
    ['finish', 120],
  ]);
});
test('all three-letter initials are valid', () => {
  for (let n = 0; n < 26 ** 3; n++) {
    assert(
      allowed(
        String.fromCharCode(
          65 + Math.floor(n / 676),
          65 + (Math.floor(n / 26) % 26),
          65 + (n % 26),
        ),
      ),
    );
  }
});
test('walk speed increases 25% with original drop rates at both speeds', () => {
  for (const boosted of [false, true]) {
    const r = new Round();
    if (boosted) r.catch(1);
    r.drops.push({ kind: 0, x: 0.1, y: 0.1 });
    r.step();
    assert(Math.abs((r.x - 0.5) * HZ - 1.25 * (boosted ? 0.61 : 0.425)) < 1e-10);
    assert(
      Math.abs(
        (r.drops[0].y - 0.1) * HZ - (0.245 + (0.165 * r.time) / 120) * (boosted ? 1.36 : 1),
      ) < 1e-10,
    );
  }
});
