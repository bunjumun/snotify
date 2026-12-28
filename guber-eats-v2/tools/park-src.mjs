/* The parks on the map, same columns as locals-src.mjs. Schiller and Franklin Park are off its edge.
   True: Goodale gave the park in 1851 and it was an army camp in 1861 (Wikipedia, columbusrecparks.com); a small zoo from 1873 to 1890 (WOSU); the elephant fountain by Malcolm Cochran, for the Sells Brothers Circus (shortnorth.com);
   the Topiary Park's 54 people, 8 boats, 3 dogs and a monkey after Seurat, begun in 1989 by James T. Mason (city parks site, Wikipedia; one source adds a cat). From memory: the Mirror Lake jump and that it ended in 2015, hammocks on the Oval. */
const row = (kind, name, x, z, when, line, opt = '') => `${kind}|${name}|${x}|${z}|${when}|${line}|${opt}`;
const NAMED = [
  row('elephants', 'The Elephant Fountain', -560, -1420, '?2013 -', 'Two elephants for the Sells Brothers Circus, which wintered here. They have better plumbing than you', 'far=70'),
  row('plaque', 'The First City Park', -480, -1370, '', 'Lincoln Goodale gave the city this ground on July 14, 1851. Free. A whole park. Imagine'),
  row('plaque', 'Camp Jackson', -600, -1500, '', 'In 1861 this park was an army camp. The noise complaints began soon after'),
  row('plaque', 'The Goodale Park Zoo', -470, -1540, '', 'There was a small zoo here from 1873 to 1890. The squirrels say they won'),
  row('drumcircle', 'The Drum Circle', -520, -1520, '', 'It started in 1994. Nobody knows how to end it', 'near=20'),
  row('slackline', 'Slackline', -590, -1450, '2010 -', 'He will tell you about it. He will offer you a turn', 'near=18'),
  row('petition', 'Sign Here', -450, -1440, '', 'Save the thing. It was torn down in March', 'near=18,c=b8483e,i=2'),
  row('hammock', 'Hammock Season', -1040, -4110, '2010 -', 'Between two trees and two majors', 'near=20,far=60'),
  row('frisbee', 'Ultimate, Allegedly', -1000, -4160, '', 'Fourth year seniors, both of them', 'near=20,far=60'),
  row('petition', 'Free Pizza, One Question', -950, -4150, '', 'The question is a credit card', 'near=18,c=35a35a,i=1'),
  row('yoga', 'Goat Free Yoga', -1010, -3925, '2010 -', 'The goats raised their rate', 'near=20,far=60'),
  row('plaque', 'Mirror Lake', -1090, -3960, '', 'They used to jump in every Michigan week, in November. The jump ended in 2015', 'far=70'),
  row('topiary', 'A Sunday Afternoon', 1090, 110, '', 'Seurat painted it in dots. Columbus planted it. 54 people, 8 boats, 3 dogs and a monkey, all hedge', 'i=0,far=60,near=20'),
  row('topiary', 'The Hedge Dog', 1105, 135, '', 'One of three. Very good, very green', 'i=2,far=60,near=16'),
  row('topiary', 'The Hedge Navy', 1130, 105, '', 'Eight boats and no way to leave town', 'i=3,far=60,near=16'),
  row('ducks', 'Make Way for Nobody', -400, 330, '', 'A mother and six. They have never paid rent', 'near=18,far=60'),
  row('kite', 'Kite at Genoa Park', -420, 260, '', 'It has a better view than the penthouse', 'near=22,far=60'),
  row('grill', 'Weinland Park Cookout', -10, -2930, '', 'You were invited. You have an order to drop off', 'near=20,far=60'),
  row('lawnchairs', 'Iuka Ravine Beach Club', -20, -4790, '', 'No beach. No club. Two chairs', 'near=20,far=60'),
];
/** Everyday park life that nobody has to find: [kind, how many, x, z, how far apart, first and last year]. */
const LIFE = [['picnic', 7, -530, -1470, 26, ''], ['frisbee', 2, -560, -1400, 40, ''], ['lawnchairs', 3, -500, -1430, 40, ''], ['grill', 2, -600, -1420, 30, ''], ['kite', 1, -470, -1490, 10, ''], ['ducks', 2, -545, -1395, 22, ''], ['hammock', 4, -580, -1520, 26, '2010 -'], ['picnic', 6, -1020, -4130, 26, ''], ['hammock', 4, -1060, -4160, 24, '2010 -'], ['frisbee', 3, -980, -4110, 36, ''], ['lawnchairs', 2, -1000, -3950, 24, ''], ['ducks', 2, -1100, -3985, 20, ''], ['topiary', 24, 1098, 120, 7, ''], ['picnic', 2, 1070, 160, 24, ''], ['picnic', 4, -330, 620, 28, '2011 -'], ['yoga', 1, -300, 690, 10, '2011 -'], ['frisbee', 1, -400, 330, 20, ''], ['picnic', 3, 0, -2960, 24, ''], ['frisbee', 1, 20, -2960, 20, ''], ['picnic', 1, -10, -4810, 14, ''], ['hammock', 1, -30, -4800, 14, '2010 -']];
const life = LIFE.flatMap(([kind, n, x, z, step, when], g) => Array.from({ length: n }, (_, i) => { const r = Math.sqrt(i + 0.4) * step * 0.8, a = i * 2.4 + g; return row(kind, '', Math.round(x + Math.cos(a) * r), Math.round(z + Math.sin(a) * r), when, '', `i=${i + g},far=20`); }));
export const PARKS = [...NAMED, ...life].join('\n');
