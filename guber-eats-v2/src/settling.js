/* What the promoter says at the end of the night, and the share of the door you leave with. No rendering.
   All of it is made up and names nobody; every line and share is a PLACEHOLDER for the user to change. share 1 is the full door. */
export const SETTLED = 0.6; /* how often the promoter has something to say; other nights you hear about the room and keep the whole door */
export const SETTLING = {
  1990: [
    { line: 'The sound person was forty dollars. Nobody told you there was a sound person', share: 0.8 },
    { line: 'Paid in ones, from a cigar box, by a man already putting on his coat', share: 1 },
    { line: 'The guest list was longer than the line. Half of it was the opener', share: 0.85 },
    { line: 'He counted it twice. It got smaller the second time', share: 0.9 },
    { line: 'He threw in a pitcher. The pitcher was on the bill', share: 0.95 },
    { line: 'He gave you the whole door and said come back. You have it in writing, on a napkin', share: 1.1 }],
  2000: [
    { line: 'The touring band needed gas to Cleveland. You bought gas to Cleveland', share: 0.75 },
    { line: 'Your bar tab was subtracted. So was somebody else named Mike', share: 0.8 },
    { line: 'An envelope with the wrong band on it. The right amount, nearly', share: 0.95 },
    { line: 'Fifty presale tickets, all bought by the bassist, all still in the van', share: 0.85 },
    { line: 'He paid what he said he would. You sat in the van and did not know what to do', share: 1 },
    { line: 'The headliner gave you their share. They have done this before', share: 1.2 }],
  2010: [
    { line: 'There was a fee for the ticket fee', share: 0.8 },
    { line: 'Production costs. It was a lamp', share: 0.85 },
    { line: 'He asked how many of them came for you. You said all of them. He had a clipboard', share: 0.75 },
    { line: 'Paid by check, to the band name. The band does not have a bank', share: 0.95 },
    { line: 'The door was on a tablet. The tablet asked you for a tip', share: 0.9 },
    { line: 'A guarantee. An actual guarantee. The drummer framed the text', share: 1.1 }],
  2020: [
    { line: 'It arrives in three to five business days, minus the instant fee', share: 0.85 },
    { line: 'The venue takes a cut of the shirts now. It did not carry the shirts', share: 0.8 },
    { line: 'There was a wellness charge. Nobody can say whose', share: 0.9 },
    { line: 'Sent to the wrong person with the same name. He liked the band. He sent most of it back', share: 0.85 },
    { line: 'They paid you the same as in 1994. To the dollar', share: 0.75 },
    { line: 'The staff voted to give you the whole door. The staff are all in bands', share: 1.15 }],
};
export class Settling {
  constructor(rng = Math.random) { this.rng = rng; this.last = null; }
  /** The end of one night. Returns {line, money} with money the door after the promoter's share, or null when there is nothing to split. */
  night(decade, door) {
    const all = SETTLING[decade]; if (!all || !(door > 0)) return null;
    const left = all.filter((s) => s !== this.last), s = left[Math.floor(this.rng() * left.length)];
    this.last = s; return { line: s.line, money: door * s.share };
  }
}
