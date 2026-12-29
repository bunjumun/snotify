/* What people hand you with the tip. Three from each neighborhood and eight from each decade, one at a time, new ones first. All made up. No rendering. */
import { areaOf } from './order-words.js';

const list = (text) => text.trim().split('\n').map((l) => { const [name, line] = l.split('|'); return { name, line }; });
export const FROM_AREA = {
  Downtown: list(`A Visitor Badge|It says ESCORT REQUIRED. You have been in the building alone ever since
A State Employee Mug|It has a crack and a pension
A Parking Validation|For a garage that is a different garage now`),
  'German Village': list(`One Loose Brick|It is original. There is paperwork for the brick
A Schnauzer Calendar|Every month is Gunther. Gunther wears a hat in December
A Window Box Geranium|You are supposed to register it`),
  'Olde Towne East': list(`A Doorknob|From a mansion that was nine apartments and is now a mansion
A Stained Glass Corner|It is the part with the grapes
A Porch Swing Chain|They said the porch is coming. They have been saying that`),
  Franklinton: list(`A Little Ceramic Thing|It is not a mug. It was going to be a mug
A Warehouse Key|It opens a warehouse that is a different shape now
A Painting Of Your Van|You were there four seconds. It is a good likeness`),
  'Arena District': list(`A Foam Finger|It is for a team that moved
A Puck|It came out of the arena on its own. They are not sure when
A Free T-Shirt From A Cannon|It was still warm`),
  'Brewery District': list(`A Bung|It is the plug from a barrel. You are thirty eight years old and you laughed
A Coaster With A Phone Number|It is the number of the coaster company
A Polka Record|It is signed by everyone who was in the room`),
  'King-Lincoln': list(`A Ticket Stub, Long Street|From before you were born. Your grandmother would have a story
A Church Fan|There is a funeral home on one side and a mercy on the other
A Horn Mute|“He left it at my house in 1961. He is not coming back for it now”`),
  'Scioto Mile': list(`A Paddle|Nobody handed you a boat
A Fountain Penny|They fished it out for you. It was somebody else’s wish
A Bent Bike Bell|It still says excuse me, a little sadly`),
  'Milo-Grogan': list(`A Factory Whistle Cord|Pull it. Go ahead. You will feel like you can leave
A Union Pin|Local 38. It has been through a wash and a strike
A Bolt As Long As Your Arm|It held something together. Nobody will say what`),
  'Italian Village': list(`A Jar Of Sauce|You are to bring the jar back. This is not a suggestion
A Garage Door Opener|It does not work on any garage you have tried so far
A Paint Chip, Tasteful Grey|It is on nine houses. It is called Displacement`),
  'Vic Village': list(`A Turret Shingle|Fish scale, slate, $90 each. It blew into the soup
A Doily|You did not know what to say, so you said thank you, and now you have two
A Skeleton Key|It opens every bedroom in the neighborhood. They wish it did not`),
  'Short North': list(`A Gallery Postcard|It is the back of a canvas. It is sold
A Tiny Fork|It came with a tiny plate. The bill was regular
A Red Dot Sticker|You put it on the van. Now the van is sold`),
  'Harrison West': list(`A Copier Part|It is from the first one ever. Or it is from the one at work
A Bridge Rivet|The bridge seems fine
A River Rock|They have a lot of these. They are not doing well with the river`),
  Campus: list(`Half A Textbook|They could only afford the first half. It gets sad in the second
A Buckeye|It is for luck. Do not eat it. They all tell you not to eat it
A Lanyard|Nobody has ever seen the start of a lanyard`),
  'Weinland Park': list(`A Community Garden Zucchini|There are forty more where that came from. Please
A Block Watch Sign|They made too many. They are watching the extras
A Kid’s Drawing Of You|You are very tall and the van is smiling`),
  SoHud: list(`A Bike Tube, Patched|There are nine patches. It is more patch
A Zine About Lids|It is on issue six
A Drink Token|For a bar that has been three bars since`),
  'Old North': list(`A Drum Key|You had one. You always had one. Now you have two and you will lose both
A Porch Beer|They insisted. It is warm. It has been waiting for somebody
A Practice Space Lease|It is on a napkin. The napkin has terms`),
  Clintonville: list(`A Bag Of Kale|It is free, and you are not allowed to say no
A Sourdough Starter|His name is Doug. He is older than your band
A Yard Sign|It has nine beliefs on it. You agree with eight`),
  Linden: list(`A Plate, Foil On It|There is enough for the band. She asked how many are in the band
A Bowling Trophy, 1978|Second place. They want it to go somewhere it will be talked about
A Block Party Invite|It is for every year. There is no date on it. You just know`),
};
export const FROM_DECADE = {
  1990: list(`A Phone Card|There are four minutes on it. Call somebody you miss, quickly
A Pog|It is a slammer. You have no one to slam it with
A Mix Tape, Side A|Side B is with the ex
A Beeper Number|They said put 911 if it is about pizza
A Butterfly Clip|It has been in the van two minutes and it is already load bearing
A Free Trial Disc|One thousand hours. They have given you eleven so far
A Matchbook|From a place you can still smell
A Blurry Photo|It is you, from behind, leaving. They got doubles`),
  2000: list(`A Burned CD|It says MIX (GOOD). There is a second one that only says MIX
A Trucker Hat|It was ironic when they handed it to you. It is not now
A Studded Belt|One stud is missing. That is where the feelings got out
A Flash Drive, 64 MB|It has one song on it and the song did not fit
A Printed Map|Eleven pages. Step nine says to turn around
A Rubber Bracelet|You support something. It has worn off which
A Ringtone|They held their phone up to yours for a whole minute
A Side Bang|It came off. They are fine. They are free`),
  2010: list(`A Mason Jar|There was a cocktail in it, and before that, an identity
A Finger Mustache|It is temporary. The picture is not
A Tote Bag|It has four tote bags in it
A Loyalty Card|Nine of ten stamps. They closed on Tuesday
A Selfie Stick|You hit your own ceiling with it
A Download Code|It is for a record you delivered. It expired while you were reading this
A Fidget Toy|You have not looked at the road in nine seconds. Look at the road
A Terrarium|It has more square feet than your room`),
  2020: list(`Half A Roll Of Tape|From when we were all six feet apart. There is an X on their porch still
A Hand Sanitizer, Homemade|It is tequila
A Sourdough Discard|He is Doug’s brother
A QR Code|It is to their tip page. They tipped you a way to tip them
A Yard Sign For A Graduate|It says 2020. Honk if you see her. She is twenty four
A Vintage Phone Charger|It fits your phone. They called it vintage
A Rent Receipt|They are giving it to you because they do not want to look at it
A Handwritten Note|“You came every week that year. We did not know your name.” You read it at three lights`),
};
export const GIVE = 0.6;
const ALL = (area, decade) => [...(FROM_AREA[area] || []).map((k) => ({ ...k, from: area })), ...(FROM_DECADE[decade] || []).map((k) => ({ ...k, from: `${decade}s` }))];
/** What this customer hands over, or null. had(line): is it already in the scrapbook; given: lines handed over this run. */
export function keepsake(x, z, decade, had, given, rng = Math.random) {
  if (rng() > GIVE) return null; const left = ALL(areaOf(x, z), decade).filter((k) => !given.has(k.line)), fresh = left.filter((k) => !had(k.line)), from = fresh.length ? fresh : left; return from.length ? from[Math.floor(rng() * from.length)] : null;
}
export const KEEPSAKES = [...Object.entries(FROM_AREA), ...Object.entries(FROM_DECADE)].flatMap(([from, l]) => l.map((k) => ({ ...k, id: `${from}.${k.name}` })));
