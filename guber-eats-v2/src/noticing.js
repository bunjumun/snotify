/* The ads in this town pay attention. When something becomes true of your run, a bus shelter panel and the nearest billboard are changed to say so. No rendering.
   Row: when, [big line, second line, small print]. The first one that is newly true wins; each is used once a run. */
export const NOTICES = [
  [(f) => f.delivered >= 1, ['ONE DELIVERY', 'WE SAW THAT', 'You are now a small business']],
  [(f) => f.towers >= 1, ['NOW LEASING', 'WHERE YOU HIT IT', 'The house is a gym now. Thank you, driver']],
  [(f) => f.knocks >= 6, ['HURT BY A VAN?', 'TAN. LOUD. TAPE.', 'If you saw it, call Rick']],
  [(f) => f.tipped >= 1, ['YOU TIPPED A BUSKER', 'THAT WAS NICE', 'Studies show nobody else did']],
  [(f) => f.missed >= 1, ['COLD FOOD?', 'YOU KNOW WHO', 'It rhymes with cake horse']],
  [(f) => f.coffees >= 2, ['YOU SEEM AWAKE', 'TRY SLEEP', 'Mattresses. We are always closing']],
  [(f) => f.wallet < 150, ['WE BUY VANS', 'WE SAW YOUR BALANCE', 'Cash today. Not much cash']],
  [(f) => f.finds >= 12, ['YOU READ EVERYTHING', 'READ THIS', 'This is not even an ad. Hello']],
  [(f) => f.towers >= 3, ['THREE NEW BUILDINGS', 'ONE OLD VAN', 'The city has named you a partner']],
  [(f) => f.delivered >= 5, ['FIVE DELIVERIES', 'FOUR AND A HALF STARS', 'Somebody wanted more napkins']],
  [(f) => f.cards >= 3, ['NICE PICTURES', 'WE HAVE THEM TOO', 'All of them. The ones you deleted']],
  [(f) => f.caught >= 1, ['LOST SOMETHING?', 'THE VAN HAS IT', 'Horse, couch, keg. Describe it']],
  [(f) => f.knocks >= 18, ['BODY SHOP', 'PLEASE. WE ARE BEGGING', 'First dent free. You are past that']],
  [(f) => f.stash >= 3, ['FEELING DOINKED?', 'THE COLORS ARE NORMAL', 'This billboard is not breathing']],
  [(f) => f.files >= 2, ['BERNSTAIN IS FINE', 'STOP LOOKING', 'Paid for by nobody']],
  [(f) => f.wallet > 5000, ['YOU HAVE SAVINGS', 'WE CAN FIX THAT', 'Boutique pedals. Walk in']],
  [(f) => f.towers >= 6, ['WELCOME TO', 'WHAT YOU DID', 'From $1,900. Pets are a fee']],
  [(f) => f.finds >= 40, ['YOU LIVE HERE NOW', 'EVERYBODY AGREES', 'Your rent already knew']],
  [(f) => f.delivered >= 12, ['A DOZEN DELIVERIES', 'NOT ONE BAND PRACTICE', 'The drummer paid for this board']],
  [(f) => f.tipped >= 5, ['THE BUSKERS SAY HI', 'THEY SAID IT IN G', 'There are sixty of them. They talk']],
  [(f) => f.cards >= 12, ['GREETINGS FROM', 'THE SAME VAN AGAIN', 'We have seen the pictures']],
  [(f) => f.knocks >= 40, ['THIS SIGN IS NEXT', 'WE KNOW THAT', 'It has had a good run']],
  [(f) => f.towers >= 10, ['TEN BUILDINGS', 'ZERO VENUES LEFT ON IT', 'Ask about the rooftop. You cannot go up']],
  [(f) => f.delivered >= 25, ['TWENTY FIVE', 'IS THIS A CAREER?', 'Blink once for benefits']],
  [(f) => f.caught >= 5, ['ANIMAL CONTROL', 'IS HIRING YOU', 'Same pay. Better animals']],
  [(f) => f.wallet > 12000, ['BUY A HOUSE', 'IN ANOTHER STATE', 'You are $300,000 away']],
];
const RIDE = { bus: ['THE BUS IS HERE', 'WHO IS DRIVING?', 'Riders report amps in the aisle'], horse: ['HAY', 'HEY. HAY', 'We saw the horse. Bulk rates'], scooter: ['HELMETS', 'THAT WAS A HINT', 'You, on the scooter. Yes'], pedal: ['THE PEDAL BAR', 'ONE PERSON PEDALING', 'We counted. It is you'] };
const EVERY = 3;
export class Noticing {
  constructor() { this.said = new Set(); this.wait = 20; this.count = 0; }
  /** Returns the new words, or null. facts: see NOTICES, and ride. */
  update(dt, facts) {
    this.wait -= dt; if (this.wait > 0) return null; this.wait = EVERY; if (RIDE[facts.ride] && !this.said.has('ride')) { this.said.add('ride'); return RIDE[facts.ride]; }
    const n = NOTICES.findIndex(([when], i) => !this.said.has(i) && when(facts)); if (n < 0) return null; this.said.add(n); this.count += 1; this.wait = 40; return NOTICES[n][1];
  }
}
/** The board to change: the nearest one that nobody is looking at. boards: BILLBOARDS. Gives the look's number, or null. */
export function boardFor(boards, x, z, hidden = 130) { let best = null; for (const b of boards) { if (b.says === undefined) continue; const d = Math.hypot(b.x - x, b.z - z); if (d > hidden && (!best || d < best.d)) best = { d, i: b.says * 2 }; } return best && best.i; }
