/* The merch table after the gig. Only if you found the merch box: some of the people who came buy something. No rendering.
   What sold and what it was sold with is made up, PLACEHOLDERS for the user to change. price is in today's money, before the decade's prices. */
export const TABLE = {
  1990: [
    { what: 'tape', many: 'tapes', price: 8, line: 'Dubbed at home. Side B is still half a baseball game' },
    { what: 'sticker', many: 'stickers', price: 2, line: 'They all went on the same bathroom wall before you packed up' },
    { what: 'seven inch', many: 'seven inches', price: 7, line: 'The pressing plant wanted three hundred. You have two hundred and ninety one' }],
  2000: [
    { what: 'burned CD', many: 'burned CDs', price: 8, line: 'The drummer wrote the titles in marker. Two of them are wrong' },
    { what: 'extra small shirt', many: 'extra small shirts', price: 14, line: 'It was the only size left. It was the only size you ordered' },
    { what: 'button', many: 'buttons', price: 2, line: 'One dollar, or free if they sign the mailing list. Nobody reads the mailing list' }],
  2010: [
    { what: 'download card', many: 'download cards', price: 7, line: 'A piece of paper with a code on it. They asked what the paper was for' },
    { what: 'tote bag', many: 'tote bags', price: 18, line: 'They did not catch the set. They needed a bag' },
    { what: 'tape', many: 'tapes', price: 10, line: 'Tapes are back. Nobody who bought one owns a player' }],
  2020: [
    { what: 'record', many: 'records', price: 28, line: 'It was ordered fourteen months ago. It is about a bar that closed since' },
    { what: 'QR code sticker', many: 'QR code stickers', price: 3, line: 'It goes to a page that goes to a page. You get a third of a cent' },
    { what: 'hoodie', many: 'hoodies', price: 45, line: 'It costs more than the ticket did. It is warmer than the crowd was' }],
};
export const NONE = ['Four people picked up a shirt, read it, and put it down', 'Somebody asked where the bathroom was. Twice', 'The opener borrowed your table, then your pen, then your spot'];
export const SHARE = 0.18; // of the people who came
/** crowd: how many came. box: was the merch box in the van? Returns {n, money, title, line}, or null without a box or a crowd. */
export function merch(decade, crowd, wage, box, rng = Math.random) {
  if (!box || !(crowd > 0) || !TABLE[decade]) return null; const item = TABLE[decade][Math.floor(rng() * TABLE[decade].length)], n = Math.round(crowd * SHARE * (0.5 + rng()));
  return n ? { n, money: n * item.price * wage, title: `Sold ${n} ${n === 1 ? item.what : item.many}`, line: item.line } : { n: 0, money: 0, title: 'Sold no merch', line: NONE[Math.floor(rng() * NONE.length)] };
}
