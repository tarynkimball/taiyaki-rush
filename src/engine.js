'use strict';
// Coordinates are fractions of the playable width and height, independent of pixels.
const HZ = 120,
  duration = 120,
  boostSeconds = 20,
  plateY = 0.795,
  layer = 0.022;
// Horizontal distance from the plate center in playable-width units.
// Generous fish edges, unchanged soda reach, and only direct can contact.
const KOI = 3;
const catchRadius = [0.13, 0.081, 0.055, 0.13];
// One special opportunity per 15 seconds with at least 10 seconds between drops.
const koiTick = (slot, random) => Math.floor((slot * 15 + 5 + random() * 5) * HZ);
class Round {
  constructor(random = Math.random, event = () => {}) {
    Object.assign(this, {
      random,
      event,
      ticks: 0,
      x: 0.5,
      dir: 1,
      score: 0,
      stack: 0,
      layers: Array(7).fill(0),
      koiSlot: 0,
      nextKoi: koiTick(0, random),
      next: 45,
      until: 0,
      drops: [],
      caught: 0,
      sodas: 0,
      spills: 0,
      steps: 0,
    });
  }
  get time() {
    return this.ticks / HZ;
  }
  get boost() {
    return Math.max(0, (this.until - this.ticks) / HZ);
  }
  get top() {
    return plateY - this.stack * layer;
  }
  get done() {
    return this.ticks >= duration * HZ;
  }
  spawn(kind) {
    // Keep the special drops within reach even with a full plate.
    const reach = kind === KOI ? 0.42 : kind === 1 ? 0.49 : 1;
    const min = Math.max(0.06, this.x - reach),
      max = Math.min(0.94, this.x + reach);
    let x;
    for (let i = 0; i < 12; i++) {
      x = min + this.random() * (max - min);
      if (!this.drops.some((d) => d.y < 0.29 && Math.abs(x - d.x) < 0.15)) break;
    }
    this.drops.push({ kind, x, y: 0.085, spin: this.random() * 6 });
  }
  catch(kind) {
    if (kind === 1) {
      this.sodas++;
      this.until = this.ticks + boostSeconds * HZ;
      this.event('boost', '2×');
    } else if (kind === 0 || kind === KOI) {
      const points = (kind === KOI ? 30 : 10) * (this.boost ? 2 : 1),
        full = this.stack === 6;
      this.caught++;
      if (this.stack === 7) this.layers.copyWithin(0, 1);
      else this.stack++;
      this.layers[this.stack - 1] = kind;
      this.score += points;
      this.event(full || kind === KOI ? 'full' : 'catch', '+' + points);
    } else if (this.stack) {
      const loss = Math.round(this.score / 10),
        n = this.stack;
      this.score -= loss;
      this.spills++;
      this.stack = 0;
      this.event('spill', '−' + loss, n);
    } else this.event('empty', '', kind);
  }
  step() {
    if (this.done) return;
    this.ticks++;
    if (this.done) {
      this.event('finish');
      return;
    }
    if (this.ticks === this.until) this.event('end');
    if (this.time >= duration - 10 && this.ticks % HZ === 0) this.event('tick');
    const level = this.time / duration,
      rush = !!this.boost;
    const dx = (rush ? 0.7625 : 0.53125) / HZ;
    this.steps += dx;
    this.x = Math.max(0.055, Math.min(0.945, this.x + this.dir * dx));
    if (this.ticks === 30 * HZ || this.ticks === 80 * HZ) this.spawn(1);
    if (this.ticks === this.nextKoi) {
      this.spawn(KOI);
      this.nextKoi = koiTick(++this.koiSlot, this.random);
    }
    if (this.ticks >= this.next) {
      this.spawn(this.random() < 0.18 + 0.12 * level ? 2 : 0);
      this.next =
        this.ticks +
        Math.round(HZ * (0.8 + this.random() * 0.4) * (0.78 - 0.37 * level) * (rush ? 0.67 : 1));
    }
    const dy = ((0.245 + 0.165 * level) * (rush ? 1.36 : 1)) / HZ;
    for (let i = 0; i < this.drops.length; ) {
      const d = this.drops[i];
      if (d.y >= this.top) d.passed = true;
      d.y += dy;
      if (!d.passed && d.y >= this.top) {
        d.passed = true;
        if (Math.abs(this.x - d.x) <= catchRadius[d.kind]) {
          this.catch(d.kind);
          this.drops.splice(i, 1);
          continue;
        }
      }
      if (d.y > 1.15) this.drops.splice(i, 1);
      else i++;
    }
  }
}
if (typeof module !== 'undefined') module.exports = { Round, HZ };
