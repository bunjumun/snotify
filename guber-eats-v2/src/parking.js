/* Where the van stood during the gig, and what that cost. No rendering.
   True: coin meters since 1941 (aol.com, Columbus Dispatch), pay-by-plate kiosks replaced nearly all of them from 2022, and paying by phone does not show on a meter (columbus.gov). The amounts and the jokes are PLACEHOLDERS for the user to change. cost is in today's money, before the decade's prices; 0 is a night you got away with it. */
export const PARKING = {
  1990: [
    { title: 'Parked at a broken meter', line: 'You wrote a note that said broken. The note got a ticket', cost: 18 },
    { title: 'Paid in quarters', line: 'It was the merch float. All of it', cost: 4 },
    { title: 'Free parking', line: 'Nobody else wanted to be on this street after dark. That will change', cost: 0 }],
  2000: [
    { title: 'Ticket: loading zone', line: 'You were loading. The officer had heard the band and disagreed', cost: 22 },
    { title: 'The five dollar lot', line: 'A man in a vest took your five. The lot does not have a man', cost: 5 },
    { title: 'Nobody checked', line: 'Four hours on a one hour meter. The best luck this band has had', cost: 0 }],
  2010: [
    { title: 'Ticket: permit zone', line: 'The street needs a permit now. The people with permits do not go to shows', cost: 25 },
    { title: 'Event parking', line: 'There was an event, so the price went up. You were the event', cost: 20 },
    { title: 'A spot out front', line: 'The drummer cried a little', cost: 0 }],
  2020: [
    { title: 'Ticket: wrong plate', line: 'The kiosk wanted your plate. The singer typed in the band name', cost: 30 },
    { title: 'Paid by phone, twice', line: 'Three people in the van had the app. Two of them were being nice', cost: 12 },
    { title: 'Zone unknown', line: 'You could not find the zone number, and neither could they', cost: 0 }],
};
export class Parking {
  constructor(rng = Math.random) { this.rng = rng; this.last = null; }
  /** One night's parking, never the same one twice in a row. Returns {title, line, money}, or null for a decade without a list. */
  night(decade, wage) { const all = PARKING[decade]; if (!all) return null; const left = all.filter((p) => p !== this.last), p = left[Math.floor(this.rng() * left.length)]; this.last = p; return { title: p.title, line: p.line, money: p.cost ? -p.cost * wage : 0 }; }
}
