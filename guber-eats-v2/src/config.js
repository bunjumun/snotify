export const DRIVE = { steer: 1.1, grip: 14, wall: 1.08, align: 1.8, speed: 0.96 }; // v1's Middle Class handling
export const Config = {
  car: { radius: 1.45, accel: 30, brake: 46, drag: 0.32, maxSpeed: 40, boostMax: 62, reverseMax: 12, steer: 2.5, gripDrift: 1.05, gravity: 24, boostImpulse: 16, boostTime: 0.9, boostCd: 2.2 },
  drive: { lowSteer: 0.4, alignWindow: 0.45, alignMinSpeed: 6 },
  cam: { dist: 10.5, height: 3.9, fov: 58, lag: 9 },
  sound: { volume: 0.8 /* with the menu's dial all the way up */, level: 0.05 /* where the dial starts, 0 to 1: 5%, the user's number, 2026-12-29 */, skid: 0.08, earshot: 45, patience: 1.6, again: 7 }, // effects under the songs; metres a horn carries; seconds behind a stopped van before a driver honks, and between honks
  saveEvery: 5, // seconds between saves of the run; deliveries and towers are saved at once
  stream: { reach: 220, budget: 4 }, // metres round the start that must be open before play; milliseconds of building per frame
  traffic: { count: 110, far: 430, gone: 480, hidden: 330, clear: 28, spread: 50 }, // metres from the camera; spread: at least this many metres of lane per car
  // base, fastBonus, hold, stunts and combo are v1's; distances and pace are set for the real map
  order: { radius: 9, stopSpeed: 10, hold: 0.35, board: 4, boardRange: 700, maxWalk: 60, minDrop: 280, maxDrop: 900, pace: 11.5, slack: 16, minTime: 30, base: 14, perMetre: 0.06, fastBonus: 0.6, nearMiss: 2, drift: 5, driftTime: 0.4, comboWindow: 4.5, maxCombo: 30 },
  // blockPay: Guber Eats' cash bonus for a finished block, per building replaced on it
  // rent per month for each replaced building; tip share and open orders for each finished block (the user's go-ahead, 2026-12-24)
  venue: { share: 0.3 }, // of the orders with an open music venue in range, this many go to the band
  gentrify: { rentStep: 5, tipStep: 0.25, orderStep: 1, blockPay: 25, minBlock: 3, hitSpeed: 3, slender: 3, minHeight: 26, maxHeight: 84 },
  doink: { time: 14, taper: 3, radius: 5.5, relight: 45, height: 15, minApart: 280, setback: 15, nag: 4 },
  // the flight is v1's: seconds, metres, m/s. low/high: how high it may cruise; glide: how steeply it comes down; clips: roofs it may take off in one flight, `gap` seconds apart, none within `spare` metres of a stop; bank/cash: v1's reward for landing
  flight: { pull: 0.6, rise: 1.5, pop: 14, time: 14, minLeg: 4, wait: 0.7, speed: 85, pull2: 70, climb: 60, glide: 1.6, cruiseFrac: 0.95, low: 9, high: 62, maxLeg: 1100, clips: 5, gap: 1.4, spare: 70, rest: 1.4, trick: 5, bank: 1, bankMax: 3, cash: 70 },
  digital: { every: 3, cash: 10000, near: 110, far: 800, radius: 6 }, // v1's Digital DOINK: one after every third DOINK, at today's prices
  baggie: { needed: 8, deck: [1, 1, 1, 2, 2, 4], radius: 3.2, respawn: 60, apart: 130 }, // worths in eighths, as in v1
  arches: 2002, // the year the arches over High Street in the Short North came back
  finds: { radius: 15, every: 0.2 }, // metres from the edge of a local detail that count as found; seconds between looks
  coffee: { price: 4.5, time: 20, speed: 0.2, accel: 0.35, radius: 7, stopSpeed: 3, hold: 0.6, again: 90 }, // at today's prices; seconds of kick; extra top speed and pull; seconds until the same shop serves again
  era: { quota: 6, open: ['1990s', '2000s', '2010s', '2020s'] }, // quota: deliveries per decade, as in v1. open: the decades the menu offers; all of them for testing (the user, 2026-12-28), to be unlocked by playing later
  file: { needed: 4, deck: [1, 1, 2], radius: 3.4, respawn: 90, apart: 330 }, // folders, worths in quarters of a Bernstain file, as in v1
  // near/far: where trucks appear; caught = a truck within `reach` while the van gets no further than `spot` metres for `hold` seconds, however hard it is shoved
  hunt: { trucks: 4, near: 130, far: 280, lost: 420, top: 30, daze: 0.7, reach: 9, spot: 10, hold: 4, whistle: 9, minRun: 500, corners: [['Broad Street', 'High Street', 'Broad and High'], ['5th Avenue', 'North High Street', '5th and High'], ['Lane Avenue', 'North High Street', 'Lane and High'], ['North Broadway', 'North High Street', 'North Broadway and High']] },
  // rival vans: metres, m/s and seconds. start: head start before the first theft; fair: they never take an order from under your nose; cash at today's prices, yours if you hit one during a DOINK
  rival: { count: 2, near: 130, far: 330, lost: 620, top: 22, idle: 13, daze: 1.6, radius: 10, hold: 0.5, start: 30, again: 40, fair: 16, grace: 6, bump: 2, lift: 14, cash: [3, 9] },
  people: { count: 70, spread: 26 /* weighted metres of street each */, off: 1.9, far: 170, gone: 210, hidden: 95, pace: [1, 1.7], scare: 6, leap: 6.5, air: 0.5, down: 2.4, quiet: 20, stop: 3.4, apart: 0.9, ride: 0.85, wait: [40, 160] },
  // money at today's prices; month in seconds, quarter in months. free: impact speed below which a scrape costs nothing. towerCap: the most that gentrifying adds to the rent
  money: { month: 100, quarter: 3, rent: 140, towerCap: 200, repair: { building: 30, traffic: 25 }, free: 6, span: 20, least: 0.1, most: 2.2, wait: 1.2, surcharge: 0.08, surchargeCap: 0.6, waive: 120, leastStake: 120, funeral: 9400, funeralParts: [['Casket and vault', 0.36], ['Burial plot, opening and closing', 0.22], ['Funeral home services', 0.24], ['Hearse, flowers and obituary', 0.1]] },
  ticket: { needed: Infinity, deck: [1], radius: 3.2, respawn: 180, apart: 600 },
  ceo: { first: 20, again: 90, near: 110, far: 420, lost: 650, pace: 1.1, radius: 2.8, speed: 5, fly: 1 },
  gig: { near: 350, far: 2200, pay: 50, split: 4 }, // the door money, at today's prices, and how many people are in the band
  // skating inside venues. metres and seconds; goalPay and pointPay (per 1,000 points) at today's prices
  march: { crowd: 34, join: 5, max: 44, run: 6, walk: 4.3, lostWalk: 1.8, lost: 34, gassed: 0.5 /* share of your speed left in gas */, line: 2.4, lineFast: 5, lineGap: 42, gasEvery: [6.5, 4.6], fuse: 1.7, gasRadius: 6, gasTime: 9, sting: 0.2, clear: 0.15, water: 8, sip: 0.35, reach: 4.6, douse: 4, half: 9.5, kettleSee: 65, gapWide: 9, gapThin: 4.4, gapTime: 26, shove: 0.8 },
  skate: { time: 90, push: 5, pushTop: 10, brake: 9, drag: 0.12, top: 15, gravity: 15, slope: 8.5 /* gravity while rolling up and down ramps: you pump */, turn: 2.7, spin: 7, pop: [4.3, 6.4], charge: 0.45, flip: 0.42, grindReach: 0.6, bail: 1.3, bank: 0.45, sway: 1.15, lean: 2.6, goalPay: 12, pointPay: 1, radius: 7, hold: 0.8, stopSpeed: 3 },
  curb: 0.14, waterY: -7, trenchY: -6, deck: 1.1,
  view: 2600, treeNear: 170, treeFar: 1300, propFar: 420,
  shadow: { size: 4096, extent: 170, depth: 900 },
  sun: [-0.93, 0.165, 0.33],
};
/** Quality steps, best first: the game drops one when frames stay slow. */
export const QUALITY = [
  { pixelRatio: 1.5, shadow: 4096, reflection: 0.5, post: true },
  { pixelRatio: 1, shadow: 2048, reflection: 0.35, post: true },
  { pixelRatio: 0.8, shadow: 1024, reflection: 0.25, post: true },
  { pixelRatio: 0.7, shadow: 0, reflection: 0, post: false },
];
/** Parts of town you can start in, north to south, by the names locals use. note: what is there. */
export const STARTS = [
  { id: 'clintonville', name: 'Clintonville', note: 'High Street below North Broadway, heading for town', x: -1213, z: -7300, heading: 0.15 },
  { id: 'sohud', name: 'SoHud', note: 'South of Hudson: porches, students, bands in the basement', x: -879, z: -5650, heading: 0.15 },
  { id: 'campus', name: 'Campus', note: 'High Street south of Lane, across from Ohio State', x: -691, z: -4600, heading: 0.15 },
  { id: 'shortnorth', name: 'Short North', note: 'Galleries, bars and High Street on a Saturday', x: -343, z: -2300, heading: 0.15 },
  { id: 'downtown', name: 'Downtown', note: 'Broad Street, over the Scioto into the sun', x: -250, z: 38, heading: -Math.PI / 2 },
  { id: 'franklinton', name: 'Franklinton', note: 'The Bottoms, looking back at the skyline', x: -1100, z: 184, heading: Math.PI / 2 },
  { id: 'german', name: 'German Village', note: 'Brick cottages and narrow streets', x: 458, z: 1500, heading: Math.PI },
];
const HIGH = (z) => 15 + z * 0.16; // how High Street leans west as it runs north
const SCIOTO = (x) => (x > -1400 ? -205 : x > -1720 ? -130 : -130 + (x + 1720) * 1.1); // where the river runs, west of downtown
const SHORT_NORTH = (x, z) => z < -980 && z > -2790 && Math.abs(x - HIGH(z)) < 130;
export const AREAS = [ // first match wins; metres from Broad and High (x east, z south), borders taken from the streets named
  { name: 'German Village', test: (x, z) => z > 1050 && x > 150 },
  { name: 'Brewery District', test: (x, z) => z > 1050 && x > -500 },
  { name: 'Short North', test: SHORT_NORTH },
  { name: 'Arena District', test: (x, z) => x < -80 && z > -1230 && (x > -600 ? z < -420 : x > -1300 ? z < -225 : x > -1480 && z < -400) }, // I-670, the Scioto, the Olentangy
  { name: 'Franklinton', test: (x, z) => x < -620 && z > SCIOTO(x) },
  { name: 'Clintonville', test: (x, z) => z < -6180 && x < 480 }, // Arcadia
  { name: 'Old North', test: (x, z) => z < -5800 && x > -1400 && x < 480 }, // Hudson, the Olentangy
  { name: 'SoHud', test: (x, z) => z < -5110 && x > -1160 && x < 420 }, // Northwood
  { name: 'Campus', test: (x, z) => z < -3710 && x < 420 }, // Chittenden
  { name: 'Linden', test: (x, z) => z < -3710 || (z < -3160 && x > 480) }, // Eighth, east of the tracks
  { name: 'Campus', test: (x, z) => z < -3100 && x < HIGH(z) }, // King
  { name: 'Weinland Park', test: (x, z) => z < -2758 && x > HIGH(z) && x < 480 }, // Fifth
  { name: 'Harrison West', test: (x, z) => x < -1200 && z < -100 }, // and what is over the river from it, up to the Scioto
  { name: 'Vic Village', test: (x, z) => z < -980 && x < HIGH(z) },
  { name: 'Olde Towne East', test: (x, z) => x > 1330 && z > 0 && z <= 1050 }, // past I-71, south of Broad
  { name: 'King-Lincoln', test: (x, z) => x > 1330 && z > -980 && z <= 0 }, // north of Broad: the Long Street jazz blocks
  { name: 'Milo-Grogan', test: (x, z) => z < -980 && x > 520 },
  { name: 'Italian Village', test: (x, z) => z < -980 },
  { name: 'Scioto Mile', test: (x) => x < -270 },
  { name: 'Downtown', test: () => true },
];
