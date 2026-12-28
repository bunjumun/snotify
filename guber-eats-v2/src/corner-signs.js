/* Street names as they stand on a sign, and what somebody stuck on the stop signs. No rendering. */
const SHORT = [[/^North\b/, 'N'], [/^South\b/, 'S'], [/^East\b/, 'E'], [/^West\b/, 'W'], [/\bStreet$/, 'St'], [/\bAvenue$/, 'Ave'], [/\bRoad$/, 'Rd'], [/\bBoulevard$/, 'Blvd'], [/\bDrive$/, 'Dr'], [/\bPlace$/, 'Pl'], [/\bCourt$/, 'Ct'], [/\bLane$/, 'Ln'], [/\bParkway$/, 'Pkwy'], [/\bAlley$/, 'Al'], [/\bTerrace$/, 'Ter'], [/\bCircle$/, 'Cir']];
export const signName = (name) => SHORT.reduce((t, [from, to]) => t.replace(from, to), name);
/** Under STOP, by hand. Most have nothing. */
export const STUCK = ['', '', '', 'RENT HIKES', '', 'EATING OUT', '', 'HAMMERTIME'];
/** Six bytes a corner: the first name and which way it runs, then the second. */
export function packBlades(rows) { const b = new Uint8Array(rows.length * 6), d = new DataView(b.buffer), turn = (h) => ((Math.round(h / 6.283185 * 256) % 256) + 256) % 256; rows.forEach(([n, h, m, k], i) => { d.setUint16(i * 6, n, true); d.setUint8(i * 6 + 2, turn(h)); d.setUint16(i * 6 + 3, m, true); d.setUint8(i * 6 + 5, turn(k)); }); return btoa(Array.from(b, (c) => String.fromCharCode(c)).join('')); }
export function unpackBlades(text) { const b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), d = new DataView(b.buffer); return Array.from({ length: b.length / 6 }, (_, i) => [[d.getUint16(i * 6, true), d.getUint8(i * 6 + 2) / 256 * 6.283185], [d.getUint16(i * 6 + 3, true), d.getUint8(i * 6 + 5) / 256 * 6.283185]]); }
