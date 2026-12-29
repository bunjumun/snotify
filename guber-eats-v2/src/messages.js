/* Who is trying to reach you between orders: the pager in the 1990s, flip phone texts, group chats, and the app. Each decade deals its own in a shuffled deck, so none comes twice before all have. No rendering. */
import { FOURTH_MESSAGES } from './fourth-messages.js';
import { MORE_MESSAGES } from './more-messages.js';
import { THIRD_MESSAGES } from './third-messages.js';

const FIRST_MESSAGES = {
  1990: [
    ['Pager: 911', 'It was your drummer. He is out of quarters'], ['Pager: 07734', 'Upside down it says hello. That is the whole message'], ['Note under the wiper', 'Nice van. Is it for sale? Is it a home?'], ['Your answering machine', 'You have one message. It is eleven minutes of the practice space'],
    ['Collect call from', 'HI MOM WE ARE IN DAYTON THE VAN IS FINE BYE'], ['Pager: 143', 'Somebody loves you. Or misdialed'], ['Your landlord, by letter', 'Rent goes up ten dollars. He is very sorry about it. Remember that'], ['Your mom, on the machine', 'Your cousin has a job with a dental plan. No reason'],
    ['Fax from the label', 'Page 1 of 1. The rest is a black stripe'], ['Note on the fridge', 'Who ate the band cheese. The band cheese was for the band'], ['Pager: 411', 'The bass player wants to know what time load in is. It was an hour ago'], ['Postcard from Pittsburgh', 'The opener stole our pedal. We stole it back. Wish you were here'],
    ['Flyer in your windshield', 'BATTLE OF THE BANDS. Forty dollars to enter. First prize, forty dollars'], ['Your sister, on the machine', 'I taped over your demo. The game was really good though'], ['Pager: 80085', 'It is the guitarist. He is thirty one years old'], ['Classified ad, circled', 'SERIOUS BAND seeks SERIOUS DRUMMER. No drummers'],
  ],
  2000: [
    ['Text from Drummer', 'R U AT PRACTIS. That took him four minutes to type'], ['Text from Landlord', 'BLDG SOLD 2 NICE MAN. HE HAS IDEAS'], ['Voicemail', 'Hi, it is the venue. We double booked. And then we triple booked'], ['Text from Unknown', 'Is this still the number for the van'],
    ['Your page has a new friend', 'It is a band from Akron. It is always a band from Akron'], ['Text from Mom', 'HOW DO I TURN OFF CAPITALS'], ['Email from the label', 'We love it! We are also closing'], ['Text from Bassist', 'can u pick me up. i am at the place. the one place'],
    ['You were moved', 'You are out of her top eight. You are under a pizza shop'], ['Text from Singer', 'im not mad. im just writing a song about it'], ['Voicemail', 'This is about your car warranty. You have never had one'], ['Text from Guitarist', 'sold the amp. bought a bigger amp. can u lend me rent'],
    ['Message board', 'Somebody said your set was OK. There are nine pages of replies'], ['Text from Roommate', 'dont be mad but the bank came by and took a picture of the house'], ['Minutes warning', 'You have 4 minutes left until the 30th. Speak like a telegram'], ['Text from Promoter', 'u guys draw?? like how many. be honest. ok thats 0'],
  ],
  2010: [
    ['Guber Eats', 'You are 94 percent of the way to a bonus of 94 cents'], ['Group chat: BAND', 'Drummer left the chat. Drummer joined the chat. Drummer sent 41 photos of a dog'], ['Your landlord', 'Exciting news! We are reimagining your unit'], ['Guber Eats', 'Tip: customers love a smile. Tip: that was the tip'],
    ['Review of your band', 'Three stars. Loud. The bathroom was clean'], ['Mom', 'Is this you in the article about vans'], ['Event invite', '212 going. 3 will come. One is the sound guy'], ['Crowdfunding update', 'You have reached 2 percent of your goal. Thanks, Mom'],
    ['Guber Eats', 'Your rating fell because it rained'], ['Group chat: BAND', 'Bassist: what key. Bassist: nvm'], ['Venue', 'We are switching to trivia. You can still play during the picture round'], ['Streaming report', '11,000 plays! Your share is a nickel. It will arrive in 90 days'],
    ['Neighbor app', 'SUSPICIOUS VAN parked legally on public street'], ['Your old practice space', 'We are now a climbing gym. Come climb your memories'], ['Guber Eats', 'We value your feedback. Feedback is closed'], ['Coffee shop', 'We are out of oat. A counselor is on site'],
  ],
  2020: [
    ['Guber Eats', 'Our algorithm has noticed you eating. That is not your burrito'], ['Your landlord, LLC', 'This is an automated message. Rent is now a subscription'], ['Group chat: BAND', 'Drummer got a real job. We are all going to pretend it is a phase'], ['Video call', 'Your band is on mute. It is the best they have ever sounded'],
    ['Guber Eats', 'You are essential! Your pay has been adjusted to reflect nothing'], ['Mom', 'Did you make the bread. Send picture of the bread'], ['The venue', 'Show is on! Show is off. Show is on, outside, in February'], ['Streaming report', 'A robot band with your sound has two million listeners'],
    ['Neighbor app', 'Did anyone else hear that? 118 replies. It was your van'], ['Guber Eats', 'New feature: the app can see you sigh'], ['Doorbell camera', 'You have been recognized as PACKAGE'], ['Your bank', 'We noticed an unusual deposit. It was money'],
    ['Grant application', 'Your project scored highly. There is no money. Congratulations'], ['Group chat: BAND', 'Singer: what if we just made candles'], ['Festival', 'We would love to have you! It pays in exposure and one wristband'], ['Guber Eats', 'Your robot replacement called in sick. Can you cover?'],
  ],
};
export const MESSAGES = Object.fromEntries(Object.entries(FIRST_MESSAGES).map(([d, l]) => [d, [...l, ...MORE_MESSAGES[d], ...THIRD_MESSAGES[d], ...FOURTH_MESSAGES[d]]]));
export const FIRST = 45, WAIT = 95; // seconds of driving before the first, and between two
export class Messages {
  constructor(rng) { Object.assign(this, { rng, left: FIRST, deck: [], decade: null }); }
  /** One [who, what] when it is time, or null. quiet: something more important is going on. */
  update(dt, decade, quiet = false) {
    if (decade !== this.decade) { this.decade = decade; this.deck = []; } this.left -= dt; if (this.left > 0 || quiet || !MESSAGES[decade]) return null;
    if (!this.deck.length) this.deck = MESSAGES[decade].map((m) => [this.rng(), m]).sort((a, b) => a[0] - b[0]).map(([, m]) => m);
    this.left = WAIT * (0.8 + this.rng() * 0.5); const [m, ...rest] = this.deck; this.deck = rest; return m;
  }
}
