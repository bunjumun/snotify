/* What people order, and the note they leave the driver, by decade and part of town. Everybody here is made up. No rendering. */
import { MORE_BY, MORE_GIG, MORE_ITEMS, MORE_NOTES } from './more-words.js';
import { FIFTH_ITEMS, FIFTH_NOTES } from './fifth-words.js';
import { THIRD_ITEMS, THIRD_NOTES } from './third-words.js';
import { AREAS } from './config.js';

/** What people have brought to their door these days, v1's list. In every decade. */
export const ITEMS = ['A lighter', 'A pair of underwear', '2 AAA batteries', 'One sock', 'A single egg', 'Chapstick', 'A spoon', 'A bag of rubber bands', 'A shoelace', 'Bobby pins', 'Toothpicks', 'A roll of mints', 'A paperclip', 'Half a roll of tape', 'A birthday candle', 'One AA battery', 'A bag of ice', 'A pencil stub'];
export const ITEMS_BY = {
  1990: ['A pager battery', 'A blank cassette', 'One roller blade', 'A long distance card', 'Film, 24 exposures', 'A pencil to rewind a tape', 'Clear cola', 'A floppy disk', 'A laundry quarter', 'A TV guide, last week’s', 'Fabric softener for flannel', 'A blank check'],
  2000: ['A spindle of CD-Rs', 'A trucker hat', 'An ink cartridge', 'A flip phone charger, wrong one', 'A bag of ringtones', 'A studded belt', 'A disposable camera', 'Hair straightener, borrowed', 'A burned copy of your own album', 'A memory card, 32 MB', 'Low rise anything', 'One energy drink'],
  2010: ['A mason jar', 'Beard oil', 'A phone charger, the old kind', 'One pickle, artisanal', 'A selfie stick', 'Edison bulb', 'A fidget spinner', 'A cold brew growler', 'One succulent', 'A pallet', 'Kale, for a photo', 'A mustache on a stick'],
  2020: ['A sourdough starter', 'One mask', 'Hand sanitizer, the good kind', 'A webcam cover', 'Oat milk', 'A ring light', 'A mystery cable', 'Toilet paper, two squares', 'A seltzer', 'One air fryer liner', 'A plant that is already dead', 'A burrito that costs $19'],
};
/** What a band runs out of right before the set. */
export const GIG_ITEMS = ['One drumstick', 'A guitar pick', 'A 9 volt battery', 'A roll of gaffer tape', 'One earplug', 'A G string', 'A set list pen', 'Four AA batteries', 'A cable that works', 'One sock'];
export const GIG_BY = {
  1990: ['A distortion pedal', 'A flannel, dry', 'Quarters for the pay phone', 'A cassette of the backing track'],
  2000: ['A synth, small', 'A cowbell', 'Bangs, straightened', 'An adapter for the CD player'],
  2010: ['A banjo string', 'A laptop charger', 'A suspender', 'A loop pedal manual'],
  2020: ['A webcam', 'A fan, for the merch', 'In ear monitors, one ear', 'A drummer, any'],
};
export const itemsFor = (decade, gig = false) => [...(gig ? GIG_ITEMS : ITEMS), ...((gig ? GIG_BY : ITEMS_BY)[decade] || []), ...((gig ? MORE_GIG : MORE_ITEMS)[decade] || []), ...(gig ? [] : [...(THIRD_ITEMS[decade] || []), ...(FIFTH_ITEMS[decade] || [])])];

const NOTES = ['Do not ring. The dog is a drummer', 'Leave it on the step. Not that step', 'Knock like you do not want money', 'I can see you on the map. You are lost', 'Third door. It is not marked. Good luck', 'Please hurry, but be safe, but hurry', 'If I do not answer I am fine', 'The buzzer works for one person and it is not you', 'Hand it to the guy on the porch. He knows', 'Tip is in the mailbox. Mailbox is locked', 'Ignore my roommate', 'It is my birthday. No reason', 'I ordered this from the couch it is going to', 'Walk around back. Not that far back'];
const NOTES_BY = {
  1990: ['Page me when you get here', 'I will be on the porch with a cordless phone', 'If the line is busy, my roommate is on the internet', 'Look for the couch', 'Use the pay phone on the corner, I will wave', 'Tip is a mix tape'],
  2000: ['Text me. It costs me ten cents, so make it count', 'Look for the SUV. The other SUV', 'I printed you directions', 'Add me when you get home', 'Tip is a burned CD', 'The door code is the year. Still'],
  2010: ['Take a photo of it on the step. Crop it', 'Buzzer is an app now', 'Five stars if you do not speak', 'The door is reclaimed. Do not lean on it', 'Side entrance, through the escape room', 'Tip is exposure'],
  2020: ['Contactless. I will wave from the window', 'The doorbell is recording us both', 'Leave it by the other nine boxes', 'I am on a call. I am always on a call', 'Gate code is a QR code. Sorry', 'Tip is included in the fee. The fee is not for you'],
};
/** One street's worth of people is not like the next one's. */
const NOTES_AT = {
  Campus: ['Fourteen of us live here. Any of us', 'Porch couch is load bearing. Do not sit', 'Basement window. Slide it in', 'My final is in nine minutes', 'Tell my mom I am studying'],
  SoHud: ['There is a show in the basement. Go through the pit', 'House with the bikes. All the houses have bikes. Ours has more', 'The cat may take it. That is fine'],
  'Old North': ['Between the record store and the other record store', 'We are the last people here who own a lawn mower', 'Follow the feedback'],
  Clintonville: ['Please compost the bag', 'Shoes off. You are not coming in, but shoes off', 'The chickens are friendly. The neighbors have a listserv', 'Put it in the little free library'],
  'Short North': ['The door looks like art. Knock on the art', 'I am above the gallery that is under the gallery', 'Parking is $40. I am sorry', 'The restaurant downstairs changed names since I ordered'],
  'Italian Village': ['New building. No, the other new building', 'It is a carriage house. It was a garage. It is $2,900', 'Ask the crane operator'],
  'Vic Village': ['The turret. I will lower a basket', 'Do not touch the gate, it is on the register', 'The porch swing is original. So is the paint'],
  'Harrison West': ['It says loft. It is one room', 'Follow the river until you smell money', 'My unit is the model unit. Act natural'],
  'Weinland Park': ['We have been here forty years. Everybody knows the house', 'Next to the garden. Take a tomato', 'If a man offers to buy the porch, say no'],
  'Arena District': ['There is a game. There is always a game', 'I am in the parking garage. I live here now', 'Concierge will judge you. Let him'],
  Downtown: ['Twenty third floor. The elevator is a suggestion', 'Lobby closes at five. City closes at six', 'I am the only person who lives on this block'],
  'German Village': ['The brick sidewalk will try to kill you', 'Little door. No, littler', 'Do not lean on the wall. It is from 1870 and so is the rule'],
  'Brewery District': ['It was a brewery. Then a club. Now it is my kitchen', 'Down the ramp, past the barrels', 'You can hear the freeway. That is me waving'],
  Franklinton: ['Studio 214. If it is on fire, that is the show', 'The door behind the mural behind the door', 'My landlord calls it the arts district now. Ask for the garage'],
  'Olde Towne East': ['Big house. I have a ninth of it', 'The porch is bigger than my apartment', 'Ring twice. The house will hear you'],
  'King-Lincoln': ['My grandmother’s house. She will feed you. Do not argue', 'Across from where the club was. Everybody knows which', 'Yes, it is still our house. No, it is not for sale'],
  Linden: ['House with the good flowers', 'My uncle is on the porch. He will talk. Stay a minute', 'We tip in cash and advice'],
  'Milo-Grogan': ['Past the tracks, unless there is a train, then live there', 'The yard with the cars. They all run. Eventually', 'You found it. Nobody finds it'],
  'Scioto Mile': ['I am on the swing. The end one', 'By the fountain. You will get wet', 'I am in a kayak. Wave'],
};
export const areaOf = (x, z) => AREAS.find((a) => a.test(x, z)).name;
export const notesFor = (x, z, decade) => [...(NOTES_AT[areaOf(x, z)] || []), ...(MORE_NOTES[areaOf(x, z)] || []), ...(THIRD_NOTES[areaOf(x, z)] || []), ...(FIFTH_NOTES[areaOf(x, z)] || []), ...(NOTES_BY[decade] || []), ...(MORE_BY[decade] || []), ...NOTES];

/** Deals every line of a list once, in a mixed order, before any comes round again. */
export class Dealer {
  constructor(rng) { this.rng = rng; this.told = new Map(); }
  deal(list) { const n = (t) => this.told.get(t) || 0, least = Math.min(...list.map(n)), fresh = list.filter((t) => n(t) === least), t = fresh[Math.floor(this.rng() * fresh.length)]; this.told.set(t, least + 1); return t; }
}
