/* What people shout after you when you take the sidewalk: by part of town, by decade, by what they were carrying. All jokes. Under 60 letters each. */
import { FIFTH_LOCAL, FIFTH_THEN } from './fifth-words.js';
import { areaOf } from './order-words.js';

export const ANYWHERE = ['The sidewalk is not a drive-through', 'I have a podcast and you are on it', 'My lease says no vans', 'That was my good tote bag', 'One star, and I did not order anything', 'I survived the 315 split for this', 'I used to see bands here', 'This is going on the neighborhood app', 'O-H, no', 'You drive like a developer', 'Your band is worse than your driving', 'I am walking here, it is the Midwest, sorry', 'Ope', 'Tell your drummer I said hi', 'There is a road. It is right there'];
export const LOCAL = {
  'Short North': ['I paid nine dollars for this parking', 'That was a gallery, sort of', 'Watch the brunch'], Downtown: ['Nobody has walked here since five o’clock', 'I work for the state, I have time to sue', 'There are eleven parking lots, use one'],
  'Arena District': ['This sidewalk has naming rights', 'Two minutes for charging', 'I have club seats'], 'Scioto Mile': ['The river is that way, keep going', 'I was looking at a heron', 'This is a multi use path, not that use'],
  'Vic Village': ['That hedge is on a tour', 'My porch is on a registry', 'The society will hear about this'], Campus: ['I have a midterm and now a limp', 'I am pre-law', 'My parents pay for this sidewalk'],
  'Old North': ['I am just here for the burrito', 'Watch the bike lane that is not there', 'We just got this name'], Linden: ['Kids play here', 'Drive like your mother lives here', 'She does live here, and she saw you'],
  'Milo-Grogan': ['Finally somebody comes here and it is this', 'Get back on the freeway', 'We outlasted a factory, we will outlast you'], Clintonville: ['I am emailing the area commission', 'There are ravine deer with better manners', 'Your tires are not even locally made'],
  'Weinland Park': ['I was here before the rendering', 'Ask me what my rent was', 'Slow down, that is a garden'], Franklinton: ['This was a print shop on Tuesday', 'I just got this studio', 'Bottoms up, slow down'],
  'King-Lincoln': ['This block had a big band on every corner', 'Count it in before you come in', 'My barber saw that'], 'Italian Village': ['There is not one Italian left to yell at you', 'I am yelling from the fourth floor of a crane', 'This was an alley until Tuesday'],
  'German Village': ['These bricks are older than your state', 'You will need a permit to do that again', 'Achtung, honey'], 'Brewery District': ['I have had four and I still walk better', 'That was my beer, and my other beer', 'The club closed in 2004, go home'],
  SoHud: ['Nobody calls it that', 'I moved here to get away from you', 'That couch was load bearing'], 'Harrison West': ['I came here for the quiet', 'The river trail is not a trail for that', 'My stroller has better suspension'],
  'Olde Towne East': ['This house survived a century, let me', 'Mind the plaster', 'That is original sidewalk'],
};
export const THEN = {
  1990: ['I dropped my beeper', 'I am telling City Center security', 'My mixtape', 'You made me miss the busy signal', 'I just rewound that'],
  2000: ['I am putting this on my away message', 'I burned that disc twice', 'My phone flipped shut on its own', 'You are out of my top eight', 'That iced coffee was four dollars'],
  2010: ['I am checking in here, angrily', 'That was a single origin', 'My beard', 'Delete your app', 'I only just learned to longboard'],
  2020: ['Six feet, minimum', 'Tip declined', 'I can see your rating from here', 'My doorbell got all of that', 'I am muting you in real life'],
};
export const CARRYING = {
  dog: ['He is a rescue, and so am I now', 'He was mid sniff'], 'small dog': ['He bites', 'He weighs six pounds and he will find you'], jogger: ['You ruined my split', 'My watch thinks I died'], guitar: ['That is a vintage reissue', 'The headstock, not again'], amp: ['It weighs more than your bumper', 'The tubes', 'Help me carry it, then'], drums: ['Nobody ever helps the drummer', 'That was the good cymbal'], stroller: ['She was finally asleep', 'There is a tiny person in here'], pizza: ['That was dinner', 'Extra large, extra late'],
  boombox: ['Those are eight D batteries', 'It skipped because of you'], discs: ['Those are all out of print', 'Alphabetized'], bike: ['I have the right of way everywhere', 'I ride for my health'], 'rental scooter': ['I am paying by the minute', 'I was told I could go anywhere'], tote: ['That is a public radio tote', 'The kale'], record: ['That was the first pressing', 'It is warped now, I hope you are happy'], delivery: ['We work for the same app', 'You will get my rating down too'],
  upright: ['It is older than your country', 'Now it is a cello'], chair: ['I was moving one chair at a time', 'That was the good chair'], balloons: ['She is turning seven today', 'There goes the budget'], cake: ['It said CONGRATS', 'Three tiers, two minutes'],
  horn: ['My lip!', 'That note was yours'], ladder: ['Seven years, for both of us', 'I was nearly up'], board: ['You snapped my deck', 'I had that trick'], headphones: ['WHAT?', 'It is still on side B'],
  'little tv': ['The game was on', 'It gets one channel, and now none'], trucker: ['This hat is ironic', 'I have never seen a truck'], 'plastic guitar': ['I was at 98 percent', 'My combo!'], selfie: ['You are in it now', 'Eleven likes, gone'], bread: ['That starter had a name', 'His name was Clint Yeastwood'],
  'milk crate': ['Those are in order', 'Not the Side Ones'], mattress: ['It is memory foam and it will remember this', 'Third floor, no elevator, no friends'], 'coffee tray': ['Four orders, four names, all wrong now', 'I am the unpaid one'], 'traffic cone': ['It is a hat', 'I am a designated area'], fern: ['She was thriving', 'She only just forgave me for the move'],
  'cat in a backpack': ['He saw your plate', 'He is an outside cat, technically'], 'lawn sign': ['I am running for something', 'This counts as canvassing'], accordion: ['It made that noise by itself', 'You have not heard the last of this'], cymbals: ['Those are hand hammered. Were', 'That was in four'],
  umbrella: ['It is not even raining', 'I was having a cinematic moment'], 'laundry cart': ['Those were clean', 'The dryer took my last quarter, now this'], 'sandwich board': ['It says SALE, not SAIL', 'I am the marketing department'], 'pager and backwards cap': ['Hold up, I am getting a page', 'I need a pay phone'],
  zines: ['Issue one. There is no issue two', 'I stole those copies fair and square'], 'demo tapes': ['That was the entire pressing', 'Track two is the single'], 'burner tower': ['Fifty two speed, gone', 'That is my whole record label'], 'messenger bag': ['I am a messenger. Emotionally', 'There is one pen in here'],
  'fixed gear, walking it': ['It has no brakes and neither do you', 'I am not riding it, it is hilly'], ukulele: ['It is a real instrument', 'Somewhere over the van'], typewriter: ['I was mid poem', 'It does not have an undo either'], growler: ['That was a triple', 'They only fill those on Thursdays'],
  'robot on a leash': ['He is training to replace you', 'He gets better tips'], 'ring light': ['Do that again, slower', 'I was live'], 'stanley cup': ['The ice survived', 'This was the limited color'],
};
/** One of them, and not the one before. w: who jumped. now: lines that are only true at the moment. */
export function shoutFor(rng, w, decade, last = '', now = []) {
  if (now.length && rng() < 0.28) { const fit = now.filter((s) => s !== last); if (fit.length) return fit[Math.floor(rng() * fit.length)]; }
  const own = CARRYING[w.kind?.id] || [], area = areaOf(w.x, w.z), here = [...(LOCAL[area] || []), ...(FIFTH_LOCAL[area] || [])], roll = rng(), pick = own.length && roll < 0.4 ? own : roll < 0.68 ? here : roll < 0.84 ? [...(THEN[decade] || ANYWHERE), ...(FIFTH_THEN[decade] || [])] : ANYWHERE;
  const list = (pick.length ? pick : ANYWHERE).filter((s) => s !== last); return list[Math.floor(rng() * list.length)];
}
