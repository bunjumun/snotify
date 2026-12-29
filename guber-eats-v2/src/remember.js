/* Somebody on the sidewalk remembers what this shop used to be. Only for boards that changed since the decade before (then-names.js). The lines are PLACEHOLDERS for the user to change; {old} is the sign that came down, {now} the one that is up. No rendering. */
import { nameIn } from './then-names.js';
export const LINES = ['“That was {old}. I had a tab”', '“{now}? This is {old}. I am not going to call it that”', '“I met my wife in {old}. She does not remember it either”', '“They took down {old} on a Tuesday. By Thursday there was a rendering”', '“{old} never had a line. I guess that was the problem”', '“I still have a coupon for {old}”', '“When it was {old} you could park here”', '“My band had a flyer in the window of {old}. So did everybody’s band”', '“{now} is fine. It is fine. {old} was cheaper”', '“You could sit in {old} all day on two dollars. People did. That was me”'];
export const REMEMBER = { near: 24, slow: 9, wait: 1.2, gap: 75 };
export class Remember {
  constructor(rng) { this.rng = rng; this.told = new Set(); this.rest = 20; this.here = 0; this.used = []; }
  /** The nearest board that changed, or null. boards: [{x, z, name, salt}]. */
  changed(boards, x, z, decade) { let best = null, d = REMEMBER.near; for (const b of boards) { const q = Math.hypot(b.x - x, b.z - z); if (q >= d) continue; const old = nameIn(b.name, decade - 10, b.salt), now = nameIn(b.name, decade, b.salt); if (old !== now && !this.told.has(`${now} ${Math.round(b.x)} ${decade}`)) { d = q; best = { old, now, key: `${now} ${Math.round(b.x)} ${decade}` }; } } return best; }
  /** Returns { title, line } or null. boards(): those of the piece of town you are in. */
  update(dt, car, decade, boards) {
    this.rest -= dt; if (decade <= 1990 || this.rest > 0 || car.speed > REMEMBER.slow) { this.here = 0; return null; } this.here += dt; if (this.here < REMEMBER.wait) return null; this.here = 0;
    const b = this.changed(boards(), car.x, car.z, decade); if (!b) return null; this.told.add(b.key); this.rest = REMEMBER.gap;
    const left = LINES.filter((l) => !this.used.includes(l)), from = left.length ? left : LINES, line = from[Math.floor(this.rng() * from.length)]; this.used = left.length ? [...this.used, line] : [line];
    return { title: 'Somebody who remembers', line: line.replaceAll('{old}', b.old).replaceAll('{now}', b.now) };
  }
}
