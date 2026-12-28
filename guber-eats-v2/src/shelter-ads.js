/* What the lit panels in the bus shelters sell, by decade. Every company here is made up. Lines are split by a slash, the first is the big one. No rendering. */
export const ADS = {
  1990: ['CALL COLLECT/1-800-MOM-HELP/She will accept', 'BIG PAGER/Know that someone/called. Somewhere', 'PHONE BOOK/It is a book/of phones', 'MALL!/Three floors/One pretzel', 'DIAL UP TODAY/Do not lift/the receiver', 'CD CLUB/12 for a penny/1 for your soul', 'TAN BY NOON/Unlimited/Regret by 40', 'PERSONAL INJURY?/Emotional too/Call Rick'],
  2000: ['UNLIMITED NIGHTS/After nine/Never before', 'ZERO DOWN CONDO/What could/go wrong', 'RINGTONES/$2.99 a week/forever', 'BIG SUV/Bigger than/your apartment', 'LOW CARB BREAD/It is/a napkin', 'BURN BABY BURN/Blank CDs/50 pack', 'ADJUSTABLE RATE/It adjusts/Upward', 'STILL INJURED?/Rick is back/Same number'],
  2010: ['LUXURY MICRO UNIT/It is a closet/It has a gym', 'DRIVE FOR GUBER/Be your own boss/Boss sold separately', 'AXES AND ALE/Throw one/Sip one. In order', 'ARTISAN ICE/Small batch/Cold', 'AN APP FOR THAT/And that/And your rent', 'ESCAPE ROOM/Escape rent/for one hour', 'OPEN CONCEPT/We removed/the walls and you', 'INJURED BY AN APP?/Rick has an app'],
  2020: ['NOW LEASING/From $1,650/To your knees', 'THIS AD SAW YOU/Hello/again', 'GHOST KITCHEN/Nobody cooks/Nobody knows', 'TRY OAT EVERYTHING/Oat milk/Oat rent', 'SMART FRIDGE/It told your/landlord', 'THE BUS IS COMING/Six minutes/for an hour', 'WORK FROM HOME/Home from work/Same chair', 'INJURED ON MUTE?/Rick can/hear you now'],
};
const PANEL = { x: 1.5, z: -0.1, half: 0.065 };
/** The two faces of a shelter's panel: middle and the way each looks. */
export const facesOf = ({ x, z, h }) => { const s = Math.sin(h), c = Math.cos(h); return [1, -1].map((k) => { const px = PANEL.x + k * PANEL.half; return { x: x + px * c + PANEL.z * s, z: z - px * s + PANEL.z * c, nx: k * c, nz: -k * s }; }); };
/** Neighbors never show the same one. */
export const adFor = (i, face) => (i * 5 + face * 3) % 8;
