/* The map only knows today's shops. These are the ones that plainly were not here yet in an earlier decade, and what hangs in their place until then.
   FIRST: the decade a name first shows, from general knowledge and rounded; nobody checked each one, so move any that are wrong. THEN: made up, generic, for the user to change. No rendering. */
export const FIRST = {
  food: {
    2000: ['Noodles & Company', 'Qdoba', 'Chipotle', 'Potbelly', "Raising Cane's", 'Northstar Cafe Short North', "Marcella's Ristorante", 'Tip Top Kitchen & Cocktails', "Dirty Frank's"],
    2010: ['Blaze Pizza', 'Bibibop', 'Bakersfield', 'Bareburger', 'Brassica', 'Condado Tacos', 'Fox in the Snow', 'Hot Chicken Takeover', 'Land Grant Brewing Company', 'Local Cantina', "Mikey's Late Night Slice", 'North High Brewing Co.', "Paulie Gee's", 'Pins Mechanical Co.', 'Seventh Son Brewing Company', "Wolf's Ridge Brewing", 'Standard Hall', 'Brewdog Short North', 'Hofbräuhaus Columbus', 'Shake Shack', 'Smashburger', 'Zoup!', 'Vivi Bubble Tea', 'Kolache Republic', 'Destination Donuts', 'The Roosevelt Coffeehouse', 'One Line Coffee', 'Mission Coffee', 'Mission Coffee Co.', 'Dough Mama', 'Harvest Pizza', 'Forno Kitchen + Bar', 'Native Cold Pressed', 'Nocterra Brewing Co', 'Hoof Hearted Brewery and Kitchen', 'Hoof Hearted Brewing', 'Ace of Cups', 'Parsons North Brewing Company', 'Pierogi Mountain', "Ray Ray's Hog Pit", 'Hai Poké', 'Pokebap', 'Lincoln Social Rooftop'],
    2020: ['7 Brew', "Dave's Hot Chicken", 'Playa Bowls', 'Law Bird', 'Qahwah House Coffee - Columbus', 'Poke Bunny', 'Little Cat Boba', 'bb.q Chicken', 'sweetgreen', 'Voodoo Brewing Co.', 'Astra Rooftop', 'Saucy Brew Works Columbus', 'Matcha Me', 'Pure Green Juice Bar', 'Agave & Rye', 'Roots Natural Kitchen', 'Millions of Milk Tea', 'Good Night John Boy', 'Daydreamer Coffee', 'Cousins Maine Lobster'],
  },
  shop: {
    2000: ['T-Mobile', 'Verizon', 'Boost Mobile', 'Wireless Dealz', 'Smoke & Cellular Express'],
    2010: ['Insomnia Cookies', 'Kung Fu Tea', 'BrewDog', 'Combustion Brewery & Taproom', 'Platform Beer Co.', 'Chipotle Restaurant Support', 'GIVE Yoga', 'SoHud Collective', 'Smoke 614', 'Prologue Bookshop'],
    2020: ['Life of Kratom', 'The Landing Dispensary', 'Little Gay Bookstore', 'Bookspace Columbus', 'Big Wig Collective', 'The Little Light Collective', 'High Up Smoke Shop', 'Smoke Zone', 'Smoke Zone Smoke Shop'],
  },
};
export const THEN = {
  food: {
    1990: ['Subs & Pitchers', 'All You Can Eat', 'Diner', 'Pizza By The Pound', 'Wings, 15 Cents', 'Bagels', 'Gyros & Cigarettes', 'Cappuccino!', 'Potato Bar', 'Pitchers & Darts'],
    2000: ['Wraps', 'Low Carb Everything', 'Martini Bar', 'Cereal Cafe', 'Smoothies', 'Panini Press', 'Hookah & Fries', 'Fondue Again'],
    2010: ['Frozen Yogurt', 'Cupcakes', 'Bacon On It', 'Artisan Toast', 'Food In Jars', 'Kale Yeah', 'Small Plates', 'Gourmet Grilled Cheese'],
  },
  shop: {
    1990: ['Video Rental', 'Film In An Hour', 'Pagers & Beepers', 'Waterbeds', 'Futons', 'Typewriter Repair', 'Comics & Cards', 'Copies 5 Cents', 'Tapes & Incense', 'Baseball Cards'],
    2000: ['DVD Rental', 'Internet Cafe', 'Ringtones', 'Tanning', 'Used CDs', 'Printer Ink Refills', 'Futons, Still', 'Poker Supplies'],
    2010: ['Beard Oil', 'Phone Screens Fixed', 'E-Cigs', 'Cash For Gold', 'Pop Up Shop', 'Terrariums', 'Paint And Sip', 'Hoverboards'],
  },
};
export const DECADES = [1990, 2000, 2010, 2020];
const SINCE = new Map(Object.entries(FIRST).flatMap(([kind, by]) => Object.entries(by).flatMap(([d, names]) => names.map((n) => [n, { kind, from: +d }]))));
const hash = (t) => [...t].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);
/** What the board said in that decade. salt: so two of one chain do not turn into the same old shop. */
export function nameIn(name, decade, salt = 0) { const s = SINCE.get(name); if (!s || !decade || decade >= s.from) return name; const list = THEN[s.kind][Math.max(1990, decade)] || THEN[s.kind][1990]; return list[(hash(name) + salt) % list.length]; }
/** Every name this board ever has: [{ name, from, to }], first and last decade. */
export const boardsOf = (name, salt = 0) => (SINCE.has(name) ? DECADES.reduce((out, d) => { const n = nameIn(name, d, salt), last = out.at(-1); return last?.name === n ? [...out.slice(0, -1), { ...last, to: d }] : [...out, { name: n, from: d, to: d }]; }, []) : [{ name, from: 0, to: 9999 }]);
