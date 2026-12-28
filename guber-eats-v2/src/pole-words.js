/* What is stuck on the lamp posts: band stickers and sheets with tear-off tabs. A slash starts a new line; the first line of a sheet is its headline. All made up. No rendering. */
import { mulberry32 } from './util.js';

const STUCK = ['DOINK', 'BASS/IS LOUD', 'FREE PARKING/FOR DRUMMERS', '614/NOT 415', 'NO GIGS/NO GODS', 'THE LOAD OUTS', 'SOUP CAN/CHOIR', 'KEEP/LOADING IN'];
const STUCK_BY = {
  1990: ['VAN HALEN IS/NOT THIS VAN', 'WET DENIM', 'ZINE NO. 4/OUT NEVER', 'THE FAX/MACHINES', 'FLANNEL/PANEL', 'FEEDBACK/IS A HUG', 'BEEP ME', 'SLACK/ALREADY'],
  2000: ['SIDE PART', 'THE DIAL/UPS', 'SCREAMO/BRUNCH', 'MP3/THIS', 'TRUCKER HAT/ORCHESTRA', 'ADD US/PLEASE', 'BURN THIS/CD', 'NU METAL/OLD VAN'],
  2010: ['BANJO/AGAIN', 'BEARD OIL/SPILL', 'VINYL/FACE', 'LOCAL/LOCAL', 'KICKSTART/MY RENT', 'MUSTACHE/PARTY', 'GOAT YOGA/IS TOO LOUD', 'EVERYTHING/IS A CONDO'],
  2020: ['MUTED', 'RENT IS/A GENRE', 'ALGORITHM/ATE MY BAND', 'STREAM US/FOR $0.003', 'SAVE THE/VENUES', 'TOTE BAG/ERA', 'PICKLEBALL/STOLE MY STAGE', 'UNION/YES'],
};
const SHEETS = ['LOST CAT/Answers to Reverb./Ignores everything else', 'DRUMMER WANTED/Must have van./Van must have drummer', 'GUITAR LESSONS/First lesson: tuning./Second lesson: tuning', 'FOUND: ONE GLOVE/Left hand./Plays bass', 'ROOM FOR RENT/No drums. No amps./No musicians', 'MOVING SALE/Everything goes./So do we', 'BAND BREAKING UP/Taking offers/on the name', 'HAVE YOU SEEN/MY PEDALBOARD/It was on Tuesday'];
const SHEETS_BY = {
  1990: ['BASEMENT SHOW/Three bands, three/dollars, one toilet', 'TYPING SERVICE/Lyrics, term papers,/apologies', 'BAND SEEKS SINGER/Own microphone./Own demons', 'FUTON/You carry it./You keep it', 'LOST: PAGER/Reward: another/pager', '4 TRACK FOR SALE/Works on/three', 'POETRY SLAM/Bring earplugs/and a poem', 'ROOMMATE WANTED/$180 a month./Cannot last'],
  2000: ['LOST IPOD/All 9,000 songs are/mine, legally', 'WEB SITE DESIGN/Flames cost/extra', 'EMO NIGHT/Crying from nine,/bangs at ten', 'BAND SEEKS BASSIST/Our last one/got a job', 'FREE COUCH/It has seen/every tour', 'CONDOS COMING/Ask about yours./It was yours', 'LAPTOP ORCHESTRA/Bring a charger./There is one outlet', 'ROOM $350/Shared wall with/a trombone'],
  2010: ['ARTISANAL BASS/LESSONS/Small batch', 'LOST BEARD/Last seen on/High Street', 'FOOD TRUCK SEEKS/PARKING/Since 2011', 'HOUSE CONCERT/BYO chair, BYO house', 'ROOM $750/Closet, technically./Great light', 'BAND NAME SWAP/Ours has been taken/twice', 'YOGA FOR ROADIES/Lift with your/feelings', 'VINYL PRESSED/Pants also/pressed'],
  2020: ['LOST: MY MASK/Has a trumpet/hole', 'PORCH CONCERT/Six feet and/one encore', 'ROOM $1,400/Shared with/a data center', 'HUMAN DRUMMER/Verified./Mostly on time', 'SAVE THIS POLE/It is on the list/for a hotel', 'GIG WORKER GIG/Free entry if you/deliver it', 'WE BUY GUITARS/You sell guitars./It is a cycle', 'BAND SEEKS/PARKING SPOT/Serious only'],
};
export const POLE_ERAS = Object.keys(STUCK_BY).map(Number), stickersOn = (d) => [...STUCK, ...STUCK_BY[d]], sheetsOn = (d) => [...SHEETS, ...SHEETS_BY[d]];
const BARE = 0.3, QUIET = /Linden|Clintonville|German|Brewery/;
/** What one post wears: [{sheet, tile, y, a, size, tilt}]. a: which way round the post it faces. More in the music neighborhoods. */
export function wornBy(x, z, area = '') {
  const rng = mulberry32((Math.round(x * 4) * 49979687) ^ (Math.round(z * 4) * 86028121)), quiet = QUIET.test(area); if (rng() < (quiet ? 0.65 : BARE)) return []; const out = [], turn = rng() * 6.283, sheets = rng() < 0.62 ? 1 + (rng() < 0.3 ? 1 : 0) : 0, stickers = Math.floor(rng() * (quiet ? 3 : 6));
  for (let i = 0; i < sheets; i += 1) out.push({ sheet: true, tile: Math.floor(rng() * 16), y: 1.55 + rng() * 0.25, a: turn + i * Math.PI, size: 1, tilt: (rng() - 0.5) * 0.2 });
  for (let i = 0; i < stickers; i += 1) out.push({ sheet: false, tile: Math.floor(rng() * 16), y: (i % 2 ? 2.1 : 0.85) + Math.floor(i / 2) * 0.24, a: turn + 1.2 + i * 2.3, size: 0.8 + rng() * 0.4, tilt: (rng() - 0.5) * 0.7 });
  return out;
}
