/* What hangs in the windows of the shops with a name: eight neon signs and eight paper ones for each decade. All made up. Lines are split by a slash. No rendering. */
export const NEON = {
  1990: ['OPEN', 'VIDEO', 'COLD BEER', 'PAGERS', 'PHONE/CARDS', 'CDS/TAPES', 'TATTOO', 'CAPPUCCINO'],
  2000: ['OPEN', 'WI-FI', 'TANNING', 'CELL/PHONES', 'DVDS', 'BUBBLE/TEA', 'CHECKS/CASHED', 'TATTOO'],
  2010: ['OPEN/ISH', 'CRAFT', 'VAPE', 'CUPCAKES', 'GOOD/VIBES', 'FROYO', 'BUT FIRST/COFFEE', 'TACOS'],
  2020: ['OPEN?', 'CBD', 'ORDER/ONLINE', 'THIS MUST/BE RENT', 'BOBA', 'PICKUP', 'NATURAL/WINE', 'PICKLEBALL'],
};
export const PAPER = {
  1990: ['HELP WANTED/Must own/a belt', 'BACK IN/5 MIN/May 1994', 'SMOKING/or/smoking', 'YES/We have/a fax', 'NO BILLS/over $20/or due', 'LOTTO/Rent is not/a prize', 'BANDS/Ask first/then leave', 'WE BUY/used CDs/Even yours'],
  2000: ['NOW ON/the World/Wide Web', 'NO SMOKING/as of 2006/We miss it', 'CASH ONLY/ATM fee/$4', 'GOING OUT/of business/Year six', 'FREE WI-FI/Password/is no', 'GAME DAY/No bags/No band', 'WE CARD/everyone/Hi Grandma', 'FOR RENT/2 BR $595/Those days'],
  2010: ['CARDS ONLY/Cash is/a vibe', 'WE ARE/HIRING/Passion paid', 'LOCAL/Made here/Ships there', 'LIKE US/Please/Like us', 'NEW MENU/Same food/Taller', 'MOVED/Rent moved/first', 'NO LAPTOPS/after 5/or novels', 'DOG FRIENDLY/Band/pending'],
  2020: ['MASKS/REQUIRED/Capes ok', 'SCAN/for menu/for chairs', 'SHORT/STAFFED/He is 5 foot 4', 'NO GUBER/drivers in/restroom', 'TIP SCREEN/25 30 35/Look away', 'CLOSED/Mon to Thu/and Fri', 'THANK YOU/for 31 years/Condo soon', 'WE SURVIVED/2020/So far'],
};
export const TUBES = ['#ff4a3a', '#4ad8ff', '#ff5ad0', '#7dff6a', '#ffb02a', '#ff4a3a', '#b07aff', '#4affc0'];
export const HUNG = { w: 1.1, h: 0.82, y: 1.72, off: 0.045, slack: 0.35 };
/** Where the signs go for one shop board: [{x, z, neon, tile}], the neon on one side of the middle, the paper on the other. */
export function hungAt(spot, i) {
  const side = i % 2 ? 1 : -1, d = Math.max(HUNG.w / 2 + 0.15, Math.min(1.5, spot.w / 4 + HUNG.slack)), at = (k) => ({ x: spot.x + spot.u[0] * d * k, z: spot.z + spot.u[1] * d * k });
  return [{ ...at(side), neon: true, tile: (i * 5 + 1) % 8 }, { ...at(-side), neon: false, tile: (i * 3 + 2) % 8 }];
}
/** Churches, schools, hospitals, offices and campus halls carry their name on the wall, but nothing neon in the window. */
const NOT_A_SHOP = /\b(church|cathedral|chapel|tabernacle|temple|synagogue|ministr\w*|baptist|lutheran|methodist|presbyterian|episcopal|catholic|gospel|congregation\w*|apostolic|mosque|islamic|school|academy|montessori|university|college|library|museum|hospital|clinic|medical|rehabilitation|health|care center|memorial|institute|laborator\w*|government|county|statehouse|courthouse|city hall|police|fire station|office tower|office building|post office|recreation center|community center|youth center|conservatory|theological|seminary|funeral|mortuary|apartments|residence|towers?|buildings?|plaza|barracks|department of|ohio union|association|supreme court|arena|auditorium|engineering|storehouse|stable|substation|pavill?ion|complex|coliseum|classroom|chemical abstracts|chiller|power|theatre|lavatory|laundry|quarters|guard (room|house)|(meter|field|scholarship|fowler|general's|[a-z]+er|[a-z]+on|raney|bowen|barrett|houck|torres|mendoza|haverfield|halloran|thurber|kelton) house|chabad|huckleberry|childhood|creative living|christian|anticoagulation|scholars|zora's|hyatt|hanley|pomerene|siena|kappa|alpha|(convention|transit|mershon|rhodes|conference|learning|education|aquatics|performance|america|agricultural|workforce|government|celeste|crane|fawcett|thurber|continental|huntington|success|newman|crane|ed|arts|audubon|bank|network|ambulatory|reception) center)\b/i, HALL = /^(?!.*\b(food|standard|pool|beer|music|dance)\b).*\bhall$/i, SHOPS = /church's|\bcafe\b|\bgrill\b|\bpizza\b|^the library$|museum shop|bourbon/i;
export const isShop = (name) => SHOPS.test(name) || !(NOT_A_SHOP.test(name) || HALL.test(name));
