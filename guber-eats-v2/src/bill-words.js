/* The posters for your own show, outside the venue you play tonight. Made up, for the user to change. */
/** Your band, as the posters spell it. */
export const HEADLINER = 'LAKEHORSE';
/** with: who joined the bill that decade (they are all still on it). price, small: the bottom of the poster. */
export const BILL = {
  1990: { with: 'THE LATE FEES', price: '$4 at the door', small: 'All ages. All of them tired' },
  2000: { with: 'DIAL TONE FUNERAL', price: '$7, or $5 with a can', small: 'Directions on the website. It is down' },
  2010: { with: 'ARTISANAL NOISE', price: '$12, cash is a vibe', small: '214 going. Eleven coming' },
  2020: { with: 'UNMUTE YOURSELF', price: '$15 plus $14 in fees', small: 'Scan the code to find the code' },
};
/** The strip pasted across them once you know how many are coming. least: people coming. */
export const STRIPS = [{ least: 20, text: 'ALMOST SOLD OUT' }, { least: 8, text: 'PEOPLE ARE COMING' }, { least: 1, text: 'SOMEBODY IS COMING' }, { least: 0, text: 'TICKETS LEFT: ALL' }];
export const billFor = (decade) => Object.keys(BILL).map(Number).filter((d) => d <= decade).sort((a, b) => b - a).map((d) => BILL[d].with);
export const stripFor = (n) => STRIPS.find((s) => n >= s.least).text;
