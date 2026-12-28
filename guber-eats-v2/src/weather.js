/* Weather that comes and goes, by decade. No rendering. gloom, thick, rain, flakes, wind, wet and snow run from 0 to 1 and ease from one spell to the next.
   True, Columbus Dispatch: 15.5 inches fell on March 8, 2008, the most in one day there. From memory, not checked: 22 below in January 1994, the windstorm left over from Hurricane Ike in September 2008, the June 2012 storm that took the power out. */
const CLEAR = { gloom: 0, thick: 0, rain: 0, flakes: 0, wind: 0 };
export const SKIES = { clear: CLEAR, drizzle: { gloom: 0.7, thick: 0.06, rain: 0.35, flakes: 0, wind: 0 }, storm: { gloom: 1, thick: 0.12, rain: 1, flakes: 0, wind: 0.35 }, fog: { gloom: 0.75, thick: 1, rain: 0, flakes: 0, wind: 0 }, flurries: { gloom: 0.6, thick: 0.1, rain: 0, flakes: 0.4, wind: 0 }, blizzard: { gloom: 0.95, thick: 0.4, rain: 0, flakes: 1, wind: 0.3 }, windstorm: { gloom: 0.45, thick: 0.05, rain: 0, flakes: 0, wind: 1 } };
/** [sky, what the toast says, the line under it] */
export const SPELLS = {
  1990: [['flurries', 'Flurries', 'School is closed. You do not go to school'], ['blizzard', 'January, 1994', 'Twenty two below. One van window still closes'], ['fog', 'River fog', 'Somewhere in there is the west side'], ['drizzle', 'Drizzle', 'Put a bag over the amp']],
  2000: [['blizzard', 'March 8, 2008', 'Fifteen and a half inches in one day. The gig is still on'], ['windstorm', 'September, 2008', 'A hurricane, in Ohio. The power is out and the orders are not'], ['drizzle', 'Drizzle', 'It has been November since October'], ['fog', 'River fog', 'The towers left early']],
  2010: [['storm', 'June, 2012', 'The lights went out all over town. Somebody still wants pho'], ['blizzard', 'Polar vortex', 'It is a real word and it is in your heater'], ['drizzle', 'Drizzle', 'Patio season is postponed'], ['fog', 'River fog', 'The condos are in there. You can hear the amenities']],
  2020: [['storm', 'Storm', 'The app says zero percent chance of rain'], ['fog', 'River fog', 'The app says take the river'], ['flurries', 'Flurries', 'The whole city has bought the bread'], ['drizzle', 'Drizzle', 'Rain fee added. None of it is yours']],
};
const FIRST = 100, REST = [110, 190], SPELL = [65, 95], EASE = 0.28;

export class Weather {
  constructor(rng = Math.random, decade = 2020) { Object.assign(this, CLEAR, { rng, sky: 'clear', wet: 0, snow: 0, left: FIRST, decade, turn: Math.floor(rng() * 4) }); }
  setEra(decade) { this.decade = decade; this.sky = 'clear'; this.left = FIRST; }
  between([a, b]) { return a + this.rng() * (b - a); }
  /** Returns the new spell's words when one starts, or null. */
  update(dt) {
    let news = null; this.left -= dt;
    if (this.left <= 0) { if (this.sky === 'clear') { const list = SPELLS[this.decade] || SPELLS[2020], [sky, title, line] = list[this.turn % list.length]; this.turn += 1; this.sky = sky; this.left = this.between(SPELL); news = { title, line }; } else { this.sky = 'clear'; this.left = this.between(REST); } }
    const to = SKIES[this.sky], k = 1 - Math.exp(-EASE * dt); for (const name of Object.keys(CLEAR)) this[name] += (to[name] - this[name]) * k;
    this.wet = Math.max(0, Math.min(1, this.wet + dt * (this.rain > 0.1 ? this.rain / 14 : -1 / 70))); this.snow = Math.max(0, Math.min(1, this.snow + dt * (this.flakes > 0.1 ? this.flakes / 32 : -1 / 75))); return news;
  }
  /** What is left of the tyres' hold on the road. */
  get hold() { return 1 - 0.22 * this.wet - 0.42 * this.snow; }
}
