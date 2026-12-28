/* Plates and bumper stickers on parked cars: what they say and which car has what. No rendering. A slash splits a sticker into two lines. Every plate is made up. */
import { mulberry32 } from './util.js';

export const PLATES = ['BASS4U', 'LOADIN', 'NOGIGS', 'DOINK', 'RENT DUE', 'ENCORE', 'OPENER', '614 4EVR', 'MYOTHER', 'SOLDOUT', 'NO PARKN', 'L8 AGAIN'];
const ALWAYS = ['MY OTHER CAR/IS ALSO THIS ONE', 'HONK IF YOU/ARE THE DRUMMER', 'I BRAKE FOR/LOAD IN', 'KEEP COLUMBUS/AFFORDABLE. TOO LATE', 'MY KID IS/THIRD OPENER', 'BASS PLAYER/ON BOARD', 'PROUD PARENT/OF A FLAT FOUR', 'IF YOU CAN READ THIS/I LOST THE TRAILER', 'POTHOLE/SURVIVOR', '✕ICHIGAN IS/A SPELLING ERROR'];
const BY = {
  1990: ['VISUALIZE/WHIRLED PEAS', 'MEAN PEOPLE/BORROW GEAR', 'HOME TAPING/PAID MY RENT', 'NO FEAR/SOME DEBT', 'COOL MOM/COOLER VAN', 'I BRAKE FOR/RECORD STORES', 'MY BEEPER/IS OFF', 'CB HANDLE:/BROKE', 'GRUNGE IS/LAUNDRY', 'COLLEGE RADIO/AFTER 2 AM'],
  2000: ['ASK ME ABOUT/MY WEB PAGE', 'BURNED CDS/INSIDE', 'EMO KID/ON BOARD', 'MY SUV ATE/YOUR SUV', 'MY RINGTONE/COST MORE', 'SUPPORT YOUR/LOCAL COWBELL', 'I PAUSED MY/MP3 FOR THIS', '26 INCH RIMS/NO COUCH', 'MAP PRINTED/WRONG CITY', 'ADD ME'],
  2010: ['THIS CAR IS/ARTISANAL', 'COEXIST/WITH MY LANDLORD', 'FOLLOW MY BAND/PLEASE. ANYONE', '13.1 MILES/TO PARKING', 'MY OTHER JOB/IS THREE JOBS', 'STICK FAMILY/ONE BANJO', 'KALE/YEAH', 'DRIVER HAS/FIVE STARS', 'LOCALLY SOURCED/DENTS', 'ASK ME ABOUT/MY PODCAST'],
  2020: ['HONK AND I/WILL FLINCH', 'YOU ARE/ON MUTE', 'STILL OUT/OF OFFICE', 'THIS CAR IS/MY OFFICE', 'ELECTRIC/IN SPIRIT', 'SCAN FOR/MY FEELINGS', 'NO HANDLES/NO REFUNDS', '6 FEET/PLEASE', 'STUDIO, $1,650/THIS ONE', 'MY RENT/HAS A FEE'],
};
export const DECADES = Object.keys(BY).map(Number), stickersOf = (decade) => [...ALWAYS, ...BY[decade]];
const STICKER = 0.45, TWO = 0.35;
/** What one parked car wears: [{tile, side, y}]. Tiles 0 to 11 are plates, the rest are stickers. side: metres right of the middle. */
export function wears(car) {
  const rng = mulberry32(Math.round(car.x * 7) * 73856 + Math.round(car.z * 7)), out = [{ tile: Math.floor(rng() * PLATES.length), side: 0, up: 0 }]; if (rng() > STICKER) return out; const n = ALWAYS.length + BY[1990].length, a = Math.floor(rng() * n), s = rng() < 0.5 ? 1 : -1;
  out.push({ tile: PLATES.length + a, side: 0.58 * s, up: 0 }); if (rng() < TWO) out.push({ tile: PLATES.length + (a + 7) % n, side: -0.58 * s, up: 0 }); return out;
}
