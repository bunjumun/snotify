/* After the gig the band is hungry, and only a few places are open. Optional: skip it and they fall asleep in the van. No rendering.
   Places and years: Buckeye Donuts, 1998 N High, since 1969, open 24 hours, Prince came by after a show some time after 2001 (thelantern.com); Mikey's Late Night Slice, 1030 N High, since 2009 (whatnow.com, pmq.com); the Blue Danube, closed 2018 (wosu.org). What gets eaten and said is made up, PLACEHOLDERS for the user to change. */
export const LATE = { time: 300, hold: 1.2, radius: 8, still: 2, price: 9, kick: 25 };
export const SPOTS = [
  { name: 'Buckeye Donuts', icon: 'donut', from: 1969, to: 9999, says: {
    1990: 'Open all night. The drummer ordered for the table, then ate the table’s',
    2000: 'Prince had a donut and a coffee here after a show. So did your drummer. Only one of them got the good seat',
    2010: 'A gyro and a long john at 2 a.m. The bassist calls it dinner. The singer calls it a rider',
    2020: 'Same counter, same donuts, new high-rise across the street looking at you' } },
  { name: 'The Blue Danube', icon: 'burger', from: 1940, to: 2018, says: {
    1990: 'Everybody in this room is in a band. The waiter’s band is better',
    2000: 'You split one check nine ways. There are four of you',
    2010: 'You told the waitress it would always be here. She wrote that down' } },
  { name: "Mikey's Late Night Slice", icon: 'slice', from: 2009, to: 9999, says: {
    2010: 'It started as a shed. So did your studio. The shed did better',
    2020: 'One slice each. The guitarist asked if it came with a door deal' } },
];
export const SLEPT = ['The band fell asleep in the van. All three are on your side', 'Nobody ate. The drummer found a granola bar in the bass drum', 'Too late. The band had cough drops for dinner'];
export const openIn = (decade) => SPOTS.filter((s) => s.from <= decade + 9 && s.to >= decade && s.says[decade]);

export class LateFood {
  /** places: the order book's, which know where a van can stop. ready(place): is its street loaded? */
  constructor(places, ready = () => true) { this.places = places; this.ready = ready; this.list = []; this.left = 0; this.held = 0; }
  get on() { return this.left > 0; }
  /** The gig is over. Returns how many places are open, 0 when nobody can eat. */
  hungry(decade) { this.list = openIn(decade).flatMap((s) => this.places.filter((p) => p.name === s.name).map((p) => ({ name: s.name, icon: s.icon, line: s.says[decade], x: p.x, z: p.z, at: p.at }))); this.held = 0; this.left = this.list.length ? LATE.time : 0; return this.list.length; }
  stop() { this.left = 0; this.list = []; }
  nearest(car) { return this.on ? this.list.filter((s) => this.ready(s)).reduce((b, s) => { const m = Math.hypot(s.x - car.x, s.z - car.z); return !b || m < b.m ? { s, m } : b; }, null) : null; }
  /** Returns {type: 'ate', spot} or {type: 'slept'}, or null. */
  update(dt, car) {
    if (!this.on) return null; this.left -= dt; if (this.left <= 0) { this.stop(); return { type: 'slept' }; }
    const n = this.nearest(car); this.held = n && n.m < LATE.radius && car.speed < LATE.still && car.grounded ? this.held + dt : 0; if (this.held < LATE.hold) return null; this.stop(); return { type: 'ate', spot: n.s };
  }
}
