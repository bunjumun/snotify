/* What the radio says about what is going on right now. Each list is only used while it is true: see `happening`. All jokes, all under 96 letters. No rendering. */
export const BULLETINS = {
  snow: ['Snow on the ground. Three snowmen on your route have better gear than you', 'School is closed. Bars are open. Priorities remain unchanged', 'Reminder: the lawn chair in the parking space is legally binding here', 'Plows are out on the big streets. The small streets have been given a shovel', 'The first snowplow of the season has been signed by a local label', 'Your load in tonight is outdoors. All load ins are outdoors', 'Bread is gone. Milk is gone. Drummers remain in good supply'],
  rain: ['Rain on the city. Please bring in your couch, or do not, it is your porch', 'The puddle on your street has applied for a name', 'Ducks have been seen in the crosswalk, waiting for the light, unlike some', 'The outdoor show has moved inside. The inside show has moved to never', 'It is raining on the just, the unjust, and the open tailgate', 'If your merch is on a card table, run'],
  fog: ['Fog on the river. Half of downtown is missing and rents there have doubled', 'Visibility is one block. That is still further than most leases', 'Drive slowly. The potholes can see you', 'The skyline has been delayed. We expect it by ten', 'Somebody is out there playing a saxophone. Nobody can find them'],
  windstorm: ['High winds. Every flyer on High Street is now on Broad Street', 'Hold on to your cymbals', 'A trampoline is headed south on Fourth. It has the right of way', 'If you have lost an inflatable ghost, it is over Bexley', 'Trees down, signs down, prices up'],
  dry: ['Leaves are down. The pile at your corner is somebody’s, and they are watching', 'Clear skies. Bats at seven, fireflies at eight, landlord at nine', 'A lovely evening. Somebody on your block is about to start practicing', 'Backyard fires are allowed. Backyard Wonderwall is under review', 'It is gold out there tonight. Take one minute. Then you are late'],
  brick: ['If your van is rattling, that is the brick. If it rattles on asphalt, that is the van', 'Those bricks were laid by hand, one at a time, to spite your suspension', 'This street is brick. Your snare drum has already noticed', 'Historic pavement ahead. Historic repair bill behind'],
  tracks: ['That bump was the railroad. It was here first and it will be here after', 'Crossing the tracks at that speed counts as a drum fill'],
  festival: ['There is a festival up ahead. Parking is a rumor', 'Festival traffic. The band is great, the line for the johns is better', 'Somebody booked eleven bands and one outlet. Follow the extension cord', 'There is a stage nearby and you are not on it. We checked', 'Smell that? That is a corn dog. That is a career'],
  crew: ['Watch for groups on the sidewalk. They are together and they are not in a hurry', 'If you see people carrying a piano, do not honk. It startles the piano', 'Yellow light on foot traffic. Somebody has nine dogs and one arm'],
  finds: ['Somebody has been driving around looking at everything. We see you. We like it', 'A van has been spotted reading plaques. Officials are touched', 'There are things in this town nobody has seen. You are making a dent'],
};
const SNOWY = 0.35, WETTISH = 0.4, NEAR = 160, KEEN = 40;
/** Which lists are true. now: { weather, brick, tracks, stages: [[x, z]], x, z, crew, found }. */
export function happening({ weather, brick, tracks, stages, x, z, crew, found }) {
  const is = { snow: weather.snow > SNOWY, rain: weather.rain > 0.2 || (weather.wet > WETTISH && weather.snow < SNOWY), fog: weather.sky === 'fog', windstorm: weather.sky === 'windstorm', brick, tracks, festival: stages.some(([a, b]) => Math.hypot(a - x, b - z) < NEAR), crew, finds: found >= KEEN };
  return [...Object.keys(is).filter((k) => is[k]), ...(is.snow || is.rain || is.fog || is.windstorm ? [] : ['dry'])];
}
/** Everything it could say now. */
export const bulletinsFor = (now) => happening(now).flatMap((k) => BULLETINS[k]);
