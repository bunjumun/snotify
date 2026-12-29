/* Real record stores of Columbus, where they stood in each decade, and what the clerk says. Shops and addresses are real (looked up 2026-12-28, sources in HANDOFF.md);
   every spoken line is a PLACEHOLDER, made up, for the user to change. x, z from OpenStreetMap door numbers, between the nearest ones when the exact number is not on the map.
   from, to: decades at that address. unsure: the years rest on a guess. */
export const STORES = [
  { id: 'usedkids', name: 'Used Kids', says: ['There is a whole wall of you already. It is a compliment', 'We filed you under Local, then under Regret'], at: [{ address: '1992 N High St', from: 1990, to: 1990, x: -665, z: -4519 }, { address: '1980 N High St', from: 2000, to: 2010, x: -660, z: -4493 }, { address: '2500 Summit St', from: 2020, to: 2020, x: 69, z: -5812 }] },
  { id: 'magnolia', name: 'Magnolia Thunderpussy', says: ['Put it by the register. Everybody touches everything by the register', 'A tourist bought one. They thought you were famous'], at: [{ address: '1585 N High St', from: 1990, to: 1990, x: -553, z: -3600 }, { address: '1155 N High St', from: 2000, to: 2020, x: -407, z: -2638 }] },
  { id: 'johnnygo', name: "Johnny Go's", says: ['Up the stairs, past the posters, mind the posters', 'I will trade you five of yours for one good one'], at: [{ address: '1900 N High St', from: 1990, to: 2010, x: -630, z: -4330, unsure: true }] },
  { id: 'roots', name: 'Roots Records', says: ['It is not reggae. I will put it next to the reggae and we will see', 'Play it slower. I mean the whole band'], at: [{ address: '1357 N High St', from: 1990, to: 2010, x: -482, z: -3056, unsure: true }] },
  { id: 'lostweekend', name: 'Lost Weekend', says: ['I like the B side. There is no B side. I still like it', 'You can play in the store on Saturday. Bring a small drummer'], at: [{ address: '2960 N High St', from: 2000, to: 2020, x: -1080, z: -6712 }] },
  { id: 'rpm', name: 'Records Per Minute', says: ['We played it at the wrong speed. We think it was the wrong speed', 'Somebody asked for you by name. They were your bass player'], at: [{ address: '2579 N High St', from: 2010, to: 2020, x: -940, z: -5830 }] },
  { id: 'elizabeth', name: "Elizabeth's Records", says: ['I am putting you by the jazz. You will learn something', 'This one is a keeper. I mean I am keeping one'], at: [{ address: '3037 Indianola Ave', from: 2010, to: 2020, x: -88, z: -7040, unsure: true }] },
  { id: 'spoonful', name: 'Spoonful Records', says: ['Nice cover. Did your drummer draw it? I can tell', 'It is in the window. The window faces the bus stop'], at: [{ address: '116 E Long St', from: 2010, to: 2010, x: 225, z: -358 }, { address: '144 E State St', from: 2020, to: 2020, x: 370, z: 165 }] },
];
/** What the band sells in each decade, and what one brings in (dollars, at that decade's prices). */
export const FORMAT = { 1990: ['tapes', 3], 2000: ['CDs', 5], 2010: ['LPs', 9], 2020: ['LPs', 14] };
/** What you hear when you come back, by how many sold. */
export const SOLD = ['None sold. One is missing, so somebody loves you', 'One sold. The clerk will not say who', 'Two sold, to the same person, by accident', 'Three sold. That is a scene', 'Four sold. The last one has a coffee ring on it', 'Sold out. They want more, and you gave them all of them'];
