/* Scenes that repeat: outside every music venue while it is open, building sites that multiply by the decade, boats, Michigan week round campus, garage bands. Same columns as locals-src.mjs. Rows without a name are scenery.
   The venues, streets and river are real, and so is the crossed out M: students really do it in Michigan week. Everybody drawn here is made up. */
import { VENUES } from '../src/venues.js';
const row = (kind, name, x, z, when, line, opt = '') => `${kind}|${name}|${x}|${z}|${when}|${line}|${opt}`, span = (v) => `${v.first} - ${v.last >= 2020 ? '' : v.last + 9}`;
/** A line at every door, then smokers, merch or a load-in, dealt round so no two neighbours match. */
const doors = VENUES.flatMap((v, i) => [row('doorline', '', v.x, v.z, span(v), '', `i=${i % 7},far=30`), row(['smokers', 'loadin', 'merch'][i % 3], '', v.x + 4, v.z + 7, span(v), '', `i=${i % 5},far=34`)]);
const SITES = [[-330, -1950, 2010], [-250, -1560, 2010], [60, -640, 2020], [-560, -720, 2000], [150, -1700, 2010], [230, -2050, 2020], [-470, -3560, 2000], [-600, -4080, 2010], [320, 420, 2010], [-980, 260, 2010], [-1100, 420, 2020], [-880, -160, 2020], [180, 640, 2020], [-700, -5000, 2020], [40, -1300, 2020], [420, -380, 2010]];
const sites = SITES.flatMap(([x, z, from], i) => [row('buildsite', '', x, z, `${from} - ${from + 9}`, '', `i=${i % 2},far=80`), ...(i % 2 ? [] : [row('crane', '', x + 14, z + 14, `${from} - ${from + 9}`, '', `hgt=${38 + i * 2},far=90`)])]);
const CAMPUS = [[-560, -3700], [-610, -4000], [-650, -4300], [-700, -4600], [-900, -3850], [-1150, -4330], [-1300, -3900], [-1450, -4550], [-1380, -4650], [-1500, -4300]];
const week = [
  row('sign', 'Welcome to Ca✕pus', -640, -4180, '', 'Michigan week. Every M in town gets crossed out. The Medical Center had a hard time', 't=WELCO✕E TO CA✕PUS/NO ✕ICHIGAN PARKING/THANK YOU VERY ✕UCH,bg=b3202c,far=60'),
  row('sign', '✕irror Lake', -1120, -3950, '', 'They got this one twice', 't=✕IRROR LAKE/NO SWI✕✕ING/WE ✕EAN IT,bg=3a4a55,far=80'),
  row('sign', 'Parking ✕eters', -720, -4680, '', 'Still two dollars an hour. Hate has limits', 't=✕ETERED PARKING/✕ONDAY TO SATURDAY,bg=2f5a3f,far=60'),
  row('rv', 'Section Nobody', -1420, -4620, '', 'Four hundred thousand dollars on six wheels, parked, for a noon kickoff', 'far=90,near=22'),
  ...CAMPUS.flatMap(([x, z], i) => [row('tailgate', '', x, z, '', '', `i=${i},far=70`), ...(i > 5 ? [row('rv', '', x + 12, z + 10, '', '', 'far=70')] : [])]),
];
const river = [
  row('rowers', 'Crew Practice', -432, 40, '', 'They get up at five. You are getting home at five', 'afloat=1,y=-6.95,near=60,h0=0.5'),
  row('kayak', '', -372, 105, '2010 -', '', 'afloat=1,y=-6.95,near=80,i=0,h0=0.8'),
  row('kayak', '', -322, 165, '2010 -', '', 'afloat=1,y=-6.95,near=80,i=1,h0=0.4'),
  row('kayak', '', -300, 285, '2010 -', '', 'afloat=1,y=-6.95,near=80,i=2,h0=2.9'),
  row('condobarge', 'The Last Empty Lot', -330, 480, '2020 -', 'They ran out of land. Units from the low four hundreds, tides included', 'afloat=1,y=-6.9,near=70,h0=0.3'),
];
const GARAGE = [['Band Practice, 1990s', -330, -4550, 1990, 'One song, eleven minutes, no ending'], ['Band Practice, 2000s', -260, -5150, 2000, 'They have a page. They have four hundred friends'], ['Band Practice, 2010s', -420, -3350, 2010, 'Two drummers and a loop pedal'], ['Band Practice, Today', 130, -4300, 2020, 'The garage rents for more than the band makes']];
const garages = GARAGE.map(([name, x, z, from, line], i) => row('garageband', name, x, z, `${from} - ${from === 2020 ? '' : from + 9}`, line, `i=${i},far=120,near=26`));
export const SCENES = [...week, ...river, ...garages, ...doors, ...sites].join('\n');
