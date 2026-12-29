/* The band and its gear: PLACEHOLDER WORDS, made up, for the user to change. Every line here can be reworded, and names can become real ones.
   No code to touch: keep the ids, keep the shape of each row. */

/** You play guitar and drive. id, name, what they say when they get in, by decade. */
export const BAND = [
  { id: 'singer', name: 'The Singer', says: { 1990: 'I am quitting my job at the record store. Tomorrow', 2000: 'I wrote the lyrics on a pizza box. We need that pizza box', 2010: 'My landlord said the building is getting a vibe', 2020: 'I can do two songs. Then I have to get up at five' } },
  { id: 'bassist', name: 'The Bassist', says: { 1990: 'Is there room for my cabinet? There is no room for my cabinet', 2000: 'I moved again. The old place is condos', 2010: 'I live in Whitehall now. So does everybody', 2020: 'I took the bus here from another county' } },
  { id: 'drummer', name: 'The Drummer', says: { 1990: 'I was ready an hour ago. I was at the wrong house', 2000: 'I am in four other bands, but you are my favorite this week', 2010: 'We practice in a storage unit. It has a waitlist', 2020: 'My kid is on merch tonight. Pay her' } },
];
/** id, name, what you think when you find it, and the rent the opener asks for theirs (dollars, in today's money). */
export const GEAR = [
  { id: 'guitar', name: 'Guitar', line: 'It was at the pawn shop. It is always at the pawn shop', rent: 20 },
  { id: 'amp', name: 'Amp', line: 'It hums. That is the sound', rent: 20 },
  { id: 'strings', name: 'Strings', line: 'One pack, one of them is missing, it is the one you need', rent: 8 },
  { id: 'cables', name: 'Cables', line: 'Four cables. One works. Do not find out which on stage', rent: 8 },
  { id: 'sticks', name: 'Drumsticks', line: 'They do not match. Neither does the drummer', rent: 8 },
  { id: 'merch', name: 'Merch Box', line: 'Forty shirts, all of them extra small', rent: 12 },
];
