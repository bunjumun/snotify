/* What the bus stops say: the route on the blue sign and the timetable on the pole. No rendering.
   Route 2 on High Street and 10 on Broad are real, from memory. Everything else here is a joke. Lines are split by a slash. */
export const ROUTES = ['2/N HIGH ST', '10/BROAD ST', '?/ROUTE TBD', '614/VIA DAYTON', '0/CUT 2009', '1/WAY ONLY', '88/PIANO ST', '1/2 HOURLY'];
export const TIMES = {
  1990: ['WEEKDAYS/6:05/6:35/then when/Gary is up', 'EXACT CHANGE/One dollar/Gary has/no change', 'LAST BUS/11:40/Your set ends/11:55', 'SUNDAY/No', 'SNOW ROUTE/Same route/but sideways', 'TRANSFERS/Keep it/It is a/bookmark now', 'RIDE FREE/Drums ride/as a child', 'LOST ITEMS/One tuba/One mitten'],
  2000: ['NEW TIMES/Old times/were better', 'CALL FOR TIMES/Press 1/Press 1/Press 1', 'LAST BUS/12:10/Encore ends/12:15', 'GAME DAY/Walk', 'WE LISTENED/and cut/this route', 'LIGHT RAIL/Coming 2006/2010/2015', 'BIKES ON BUS/Amps too/if quick', 'NO RADIOS/Humming/by permit'],
  2010: ['REAL TIME/8 min/8 min/8 min', 'TWEET US/We will/also be late', 'NIGHT OWL/Runs until/the owl quits', 'DETOUR/For condos/until 2019', 'FREE BUS/Goes where/you do not live', 'NEW NETWORK/Your stop/is over there', 'SCAN ME/It opens/a menu', 'STOP MOVED/It got/priced out'],
  2020: ['DUE/DUE/DUE/Departed', 'MASKS ON/Thank you/Yes even/the driver', 'APP ONLY/Phone at 2%/Good luck', 'RAPID LINE/Arriving/2028ish', 'DRIVERLESS/Also/busless', 'SEATS/Removed for/your comfort', 'SPONSORED/This wait/by Guber', 'STOP FOR SALE/1 bed/No bath'],
};
const REAL = { 'North High Street': 0, 'South High Street': 0, 'East Broad Street': 1, 'West Broad Street': 1 };
/** Which route tile and which timetable stop number i shows. */
export const signFor = (street, i) => ({ route: REAL[street] ?? 2 + i % (ROUTES.length - 2), times: (i * 3) % 8 });
