/* What people wrote with a finger on the back windows of parked cars. Which car, and what. No rendering. A slash starts a new line. */
import { mulberry32 } from './util.js';

const ALWAYS = ['WASH ME', 'ALSO/WASH ME', 'WASH ME/PLEASE', 'THIS IS/NOT DIRT', 'TEST', 'HI DAD', 'NO', ':(', 'BRB', 'I WAS/HERE', 'SO WAS I', 'LOVE YOU/TINA', 'TINA/SAW THIS', 'CALL ME/NO NUMBER', 'SHOW/TONIGHT', 'BAND NAME?', 'CLEAN CAR/IN 3 DAYS', '614', 'ART', 'NOT ART'];
const BY = {
  1990: ['PAGE ME', 'WHATEVER', 'AS IF', 'TAPE DECK/STOLEN/ALREADY', 'MOSH', 'NIRVANA/WUZ HERE', 'ALL THAT/AND A BAG', 'NO STEREO/INSIDE', 'GRUNGE/IS THIS', 'BE KIND/REWIND', 'TALK TO/THE HAND', 'ZINE/TRADE?'],
  2000: ['ADD ME', 'BURN ME/A CD', 'BRB/DIAL UP', 'EMO', 'TEXT ME/10 CENTS', 'LOL', 'A/S/L', 'MY SPACE', 'PIMP THIS', 'WHERES/THE PARTY', 'TOP 8?', 'SCENE/POLICE'],
  2010: ['HASHTAG/DIRT', 'YOLO', 'FOLLOW ME', 'WI-FI/IN HERE?', 'VINYL/IS BACK', 'BEARD', 'NO FILTER', 'SQUAD', 'KICKSTART/A CAR WASH', 'ARTISAN/DUST', 'I CANT/EVEN', 'LOW KEY/FILTHY'],
  2020: ['CTRL ALT/WASH', 'ONE STAR', 'WE ARE/ON MUTE', 'RENT/FREE', 'TIP 25%?', 'MASK UP', 'VERY/DEMURE', 'STREAM IT', 'NOT A/ROBOT', 'SCAN THIS', 'STILL/HERE', 'SUBSCRIBE/TO WASH'],
};
export const COLS = 4, ROWS = 8, DECADES = Object.keys(BY).map(Number), dustOf = (decade) => [...ALWAYS, ...BY[decade]], SHARE = 0.24;
/** The tile a parked car has, or null for a clean one. */
export function writtenOn(x, z) { const rng = mulberry32(Math.round(x * 11) * 19349 + Math.round(z * 11)); return rng() < SHARE ? Math.floor(rng() * COLS * ROWS) : null; }
/** The back window of a car, from its glass outline [[z, y] low, [z, y] high]: middle and lean. out: how far the bevel stands off the outline. */
export function pane([z0, y0], [z1, y1], out) { const l = Math.hypot(z1 - z0, y1 - y0), uz = (z1 - z0) / l, uy = (y1 - y0) / l; return { z: (z0 + z1) / 2 - uy * out, y: (y0 + y1) / 2 + uz * out, uz, uy, tall: l }; }
