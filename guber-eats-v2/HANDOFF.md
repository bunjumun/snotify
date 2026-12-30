# Guber Eats v2 handoff (Columbus, Ohio)

Separate desktop version of Guber Eats: real Columbus streets and buildings, Ruhrside-style sunset (https://ruhrside.com). v1 (`../guber-eats/`) is untouched. Plan, findings and the user's gentrification design: `../guber-eats/HANDOFF.md`, last two sections.

Run: the `guber-eats` launch.json entry (port 8778), open `/guber-eats-v2/`. `?go` skips the title, `?q=0..3` pins quality. `?mute` silences it. Tests: `npm test`. Console handle `GuberV2`: `look(x, z, heading)` moves the van, `free = [[camera],[target]]` pins the camera, `pilot = (car, dt) => input` drives it. `?demo` lets the demo driver work the shift. `?at=<id>` picks a start area (`STARTS` in config.js), with `?go` it starts there at once.

## State (2026-12-27): drive, traffic, orders, DOINKs, gentrification, eras and Bernstain files. On the radio box only: the user does not want it on the website
- Map (extended north 2026-12-24, east 2026-12-27): 3.8 x 9.8 km, German Village to just past North Broadway, east to Olde Towne East. 29,959 buildings, 738 named streets, 28,081 trees (9,999 real), Scioto with mirror reflections, bridges, parked cars, Short North arches. LeVeque Tower, the Statehouse and Ohio Stadium have own shapes (`SPECIAL` in buildings.js). Real courtyards stay open: the bake cuts a ring into two C shapes.
- Start areas (user's wish: local names such as SoHud and Clintonville): Clintonville, SoHud, Campus, Short North, Downtown, Franklinton, German Village. The chosen area loads first, play starts, the rest streams in nearest first. `AREAS` names the part of town on the street sign; its borders are Claude's from street positions, for the user to correct.
- *exner signs (the user's design, 2026-12-24): "Wexner" everywhere, W blurred under a red duct tape X, like campus crosses out its M's before the Michigan game. 2,192 building signs, lamp post banners, every gentrification tower (*EXNER LOFTS), the two real Wexner buildings, and any on-screen text (`writeText` in signs.js). Never show the W uncensored.
- Heights: 25,800 Overture, 2,267 OSM levels, 73 OSM height, 1,813 estimated, 6 typed in by hand from memory (`LANDMARKS` in bake.py) plus Ohio Stadium at 40 m, unchecked.
- Traffic: 110 cars within 430 m, in the painted lanes, obeying one-way streets. Junctions let one direction go for up to 7 s, then the longest waiter; there are no visible signals. Rammed cars slide, spin and recover.
- Music venues (2026-12-27, `src/venues.js`, `venues-view.js`): 45 signs of real past and present venues at their addresses, each up only in its decades, then a *EXNER REALTY lease sign. In range, 30% of orders (`Config.venue.share`) go to an open venue. Gentrify its building and the sign falls, orders stop and the message says it is condos. The table is in `tools/venues.py`; it picks the wall and writes `src/venue-list.js` (last column 1 = years not certain; decades are plain years). Five that closed before 1990 (Agora, Mr. Brown's, Sugar Shack, Sufa Cough, Garden Theater) stay in the file but not in the game; they return by themselves if an earlier era is added. Left out: house venues (private homes, public repo), Mekka (address not found), Club Regal (no sign of it after the 1960s), Alrosa Villa and Thirsty Ear (off the map). Era-correct names only where sourced; what stands at an address today is a present-day building.
- Caffeine stops (2026-12-27, `src/coffee.js`, `coffee-view.js`, `Config.coffee`): 29 real coffee shops from the map's food places, by name. Stop under the turning cup for 0.6 s: $4.50 at today's prices (era wage applies, the wallet may go below zero) buys 20 s of +20% top speed, more pull and dashes that recharge twice as fast. A shop serves again after 90 s. Amounts are Claude's picks. The same shops trade in every decade.
- Shop signs (2026-12-27, `src/shop-spots.js`, `shops-view.js`): 587 of the 606 mapped food places have their real name on the wall nearest their door that faces the street; the other 19 have no free wall. Colours and lettering are invented, no logos. A sign falls with its gentrified building. A *EXNER sign that would cover a shop name is dropped. The names are today's in every decade.
- Freeways (2026-12-27): 41 real ramps lead down to I-70, I-71, I-670 and SR 315, each with a green sign. `freeway.js` answers how high the road is for somebody at height y (a bridge has two right answers); below `UNDER` (-2 m) only the walls of the cut stop you, and nothing at street level can reach the van (`game.street` in main.js), so no pickups, no deliveries, no army. R puts you back on a street. The slope is invented (OSM has no heights): flat 26 m, then 6 m down over 100 m. Left out: 5 ramps with a building in the way, 3 that leave the map, 1 that tours the interchange; 15 link ends reach no freeway. No traffic on the freeways, no freeway-to-freeway ramps, and the arrow never routes over them. Every ramp works both ways.
- Facade variety (2026-12-27): each building's seed now sets its window width and height, arched tops, belt courses, piers, shutters, ribbon windows, paint colour, shop width and striped awnings (`facade.js`). House fronts can get a porch, old commercial blocks a cornice (`buildings.js`, `front()` finds the wall facing the street). Porches are looks only: the van drives through them. Chrome, whole map loaded: 16.7 ms median, 18.7 p99.
- The 2020 level (2026-12-27, the user's idea, Claude's design): button on the title screen, or `?march`. On foot, never in the van. Lead a crowd of 34 up High Street in four stretches with cuts in time (Statehouse lawn, Short North, Campus, Kafe Kerouac). A police line pushes from behind, kettles leave one shrinking green gap, gas blinds people until you rinse their eyes, and water also puts out canisters; tables refill it. Whoever falls behind the line is taken. Score: how many reach Kafe Kerouac. The jokes are about the Guber app only. Everyone wears a face mask (the user's call), some with goggles or gas masks, police all in gas masks; those are looks only. Keep gas masks as grey rubber with one wide visor: a dark head with two round pale eyes reads as a racist caricature. Files: `march.js` (rules, in street coordinates s and u, so walls do not matter), `march-mode.js`, `march-view.js`. The 10 pm curfew is as reported (WOSU, Wikipedia; one source gives other hours). Water tables, the police moves and the welcome at Kafe Kerouac are game inventions, not records.
- Skating (2026-12-27, the user's idea, Claude's design): stop in the ring under the giant skateboard at the Dude Locker (527 E Hudson) or Half Baked Brew (765 N High) for a 90 second trick run; the city and the order's clock wait. Ollie, flips, grabs, spins, grinds, manuals, combos (points times tricks), bails; five goals a room (two scores, spell the word, one grind, one hidden thing). Pays $12 a goal once and $1 per 1,000 points above your record there, times the decade's wage. Files: `skate.js` (physics), `skate-rules.js` (combos, goals, pay), `skate-parks.js` (both rooms, all data), `skate-door.js`, `skate-view.js`, `skate-mode.js`. `?skate=dude|half` starts in the room. Doors are open in every decade, though the signs over them keep to their years (Dude Locker 2010s, Half Baked Brew 2020s; both are from listings and not certain). The insides are invented. If the building is gentrified the door shuts. No entry while hunted or on a DOINK.
- Local details and "Local Knowledge" (2026-12-28, the user: "include so many local details that someone could not find them all in one play", "overdo it"): real statues, plaques, sculptures and oddities. Driving within 15 m logs one for good (`finds.js`, kept in the browser under `guber-eats-v2.finds`, apart from the run); the pause screen lists them by part of town. Write rows in `tools/locals-src.mjs`, then `node tools/locals.mjs` moves each clear of walls, streets, trees and water, proves the van can get there, and writes `src/local-list.js`. Shapes are plain solids in `local-shapes.js` (own designs, never copies of the art), drawn by `locals-view.js`. Rows carry years, so things come and go by decade (the Santa Maria leaves after 2014). A row without a name is scenery. `FESTIVALS` in the same file makes a stage (the find), banner, crowds and tents from one line each. Signs carry their words in `t=` (lines split by /). The Short North arches show only from 2002 on (`Config.arches`, `builder.setEra`). Positions are OpenStreetMap's; jokes are Claude's. Rows marked ? have unsure years. After a rebake run the tool again.
- Street furniture (2026-12-28): 3,690 benches, hydrants, bins, bike racks, bus stops, shelters, mailboxes, CoGo docks and traffic signals at their OpenStreetMap spots (`tools/street-raw.json`), put on the sidewalk by `node tools/street.mjs`, which writes `src/street-list.js`. Pay phones (to 2009), free weeklies (to 2019) and tipped scooters (from 2018) are Claude's, set beside real stops, bins and racks. `street-kinds.js` holds shapes, years and jokes; `street-props.js` what the van knocks over (free of charge, back once you are 320 m away); `street-props-view.js` one mesh per 160 m block. Signals are for looks: traffic does not obey them. Rerun the tool after a rebake or after `locals.mjs`.
- Names and roofs (2026-12-28): `node tools/names.mjs` reads `tools/names-raw.json` (OpenStreetMap names) and writes `src/name-list.js`: names that find a free wall next to the food places' boards (same `ShopView`, food first), and what stands on real roofs (`roofs-view.js`: steeples, domes, Orton Hall's tower, University Hall's clock). Which church has which kind of roof is Claude's guess from its size. Both vanish with their building when it is gentrified. Care and recovery places are left out on purpose. The names are today's in every decade.
- Sound effects level (2026-12-28, the user: "too loud by default and should also have adjustment in menu"): a dial in the menu and on the pause screen (`wireLevel`), kept in the browser under `guber-eats-v2.fx`, starting at `Config.sound.level` 0.5. The dial is squared, so that is a quarter of the old power. Songs are not touched by it.
- Murals (2026-12-28): `src/murals.js` holds 13 painters, our own pictures, never copies. Rows of kind `mural` in `locals-src.mjs` go on the nearest wall with room (`wall()` in `locals.mjs`); `hidesMural` keeps street trees from standing in front of them. Which unnamed mural point is the Mona Lisa and which is Short North Gothic is Claude's reading; sources disagree about the second. Three are made up (Arena District Wall, The Clintonville Cardinal, Budget Soup).
- Yards and alleys (2026-12-28): `src/yard-kinds.js` (39 kinds with years, jokes and a `where` mix) dealt by `node tools/yards.mjs` into `src/yard-list.js` (69 KB); same system as the street furniture, so all but dumpsters and cats can be knocked over. Houses, alleys and food places are real, who has what is made up. Run it after `locals.mjs` and `street.mjs`. To take it all out: empty `YARDS`. Measured in Chrome with and without: same frame times (median 16.7 ms, 99 in 100 under 20 ms).
- Theatres and roof signs (2026-12-28): `src/wall-signs.js` has the kinds that need a wall (`wall`) and lit pictures (`panels`): mural, blade, marquee, roofsign. `st=` in `locals-src.mjs` picks the street the wall must face. Six theatres have a different marquee, and a different find, in every decade. They vanish when their building is gentrified (`hangs` in `main.js`). Buildings are real, words are jokes; the Garden's history, the Budd Dairy year and the Gateway sign are from memory or made up. The Dispatch's old roof sign found no wall and is left out.
- Flyers (2026-12-28): `src/flyer-words.js` (16 always up, 16 more for each decade), `node tools/flyers.mjs` writes `src/flyer-list.js` (7,926 spots, 53 KB), `flyer-spots.js` puts each back on its exact wall, `flyers-view.js` draws one sheet a decade. Steeples and flyers are the builder's `extras`; take one out of that list in `main.js` and it is gone.
- Neighbourhood finds (2026-12-28): `tools/town-src.mjs` (107 rows, same columns as `locals-src.mjs`, its header says what is true and what is from memory) and `src/town-shapes.js` (32 shapes). To pull the batch out, drop `TOWN` from `tools/locals.mjs` and rerun the tools.
- Railway (2026-12-28): `tools/rail.mjs` finds the two lines in `tools/rail-raw.json` (OpenStreetMap) and every street they cross, writes `src/rail-list.js`. `src/train.js` (no rendering) works out each train from the clock alone, shuts crossings 6 s ahead, stops traffic (`traffic.crossing`) and pushes the van (`query.movers`). `src/train-view.js` draws. In real life most of these crossings are bridges; here everything is level, on purpose. Horn and bell loudness was set by calculation, not heard.
- Trees (2026-12-28): `standing()` in `src/city-builder.js` turns map decimetres into metres once; `buildTrees` takes metres. From commit 9110aed until this fix it was done twice, so all 28,000 trees stood downtown (frames 25 ms). `tests/trees.test.js` guards it. Trees are grouped in 150 m squares, and leaves within 6 to 13 m of the camera thin out so they never hide the road.
- Animals and sky (2026-12-28): `src/critters.js` (rules) with `critters-view.js`; `src/sky-traffic.js` (banner and blimp words by decade are jokes). Nothing up there can be hit.
- Playing fields (2026-12-28): `src/grounds.js` (rules: fields, staff doors, touchdown, bases, ball) and `src/grounds-view.js`. `WALLS` there copies the inner walls of the two sealed stadiums from the map, so check it after a rebake. New roofs (library, barrel, planetarium) are rows in `tools/names.mjs`. Scores pay nothing.
- What people on the sidewalk carry or walk (2026-12-28): one row each in `src/walker-kinds.js`, with a share in a hundred and the decades it belongs to.
- Plaques and places that are gone (2026-12-28): `tools/plaque-src.mjs`, sources at the top. On High Street an even number is the east side, so its sign goes west of the address.
- Buses, taxis, sweepers and other vehicles with a job (2026-12-28): one row each in `src/traffic-kinds.js`, with share, decades, length and words. `traffic.decade` 0 means ordinary cars only. Buses keep to main streets.
- Weather (2026-12-28): `src/weather.js` holds the spells for each decade and how long they last, `src/weather-view.js` draws the drops, `src/atmosphere.js` does the clouded light, the snow on the ground and the wet road through the fog's colour (gloom, snow, wet). To take it out: remove the `this.blow(dt)` call in main.js. Trucks stay further behind the van than cars and are not drawn between it and the camera.
- Parks (2026-12-28): rows in `tools/park-src.mjs`, shapes in `src/park-shapes.js`. Rows without a name are scenery and never count as finds.
- Scenes (2026-12-28): `tools/scene-src.mjs` puts a line at every venue's door for the years it was open, plus building sites, boats, Michigan week and garage bands; shapes in `src/scene-shapes.js`. Something in the river needs `near=` in metres big enough to reach a road.
- Words (2026-12-28): what is ordered and the notes in `src/order-words.js`, the radio in `src/radio.js`; a new neighborhood name in `AREAS` needs lines in both (tests/words.test.js says so).
- Road marks and wires (2026-12-28): `src/road-marks.js` and `src/overhead.js` work everything out from the street itself, so there is no list to rebuild after a map change. To take either out, drop it from `extras` in main.js.
- More finds (2026-12-28): `tools/more-src.mjs` and `tools/acts-src.mjs`, shapes in `src/act-shapes.js`. Each list is one import and one spread in `tools/locals.mjs`; take it out there and run the tools again to remove it.
- Backyards and rooftops (2026-12-28): `src/behind.js` works them out from the buildings, `src/behind-view.js` draws them through `src/near-view.js`, which the wires use too. A crashed building loses its yard. To remove: drop `this.behind` in main.js.
- Campus year (2026-12-28): `tools/campus-src.mjs`, `src/campus-shapes.js`. The plaque facts come from a web search summary, not from each page.
- Ghosts, local firsts, band life (2026-12-28): `tools/lore-src.mjs`, `src/lore-shapes.js`. The first Wendy's and White Castle spots are near, not exact; the Kelton House ghost is unchecked. Front yards are `FRONTS` in `src/behind.js`.
- Letter boards (2026-12-28): `tools/board-src.mjs`, `src/board-shapes.js`. No real church or shop is named on purpose. Lettered signs are placed where the nearest street can see them (`seen` in tools/locals.mjs).
- Place sounds (2026-12-28): `src/near-sounds.js`, on the effects dial. To remove: drop `this.nearSounds` in main.js. LOUD sets them all.
- River (2026-12-28): `tools/water-src.mjs`, `src/water-shapes.js`.
- Loose dog (2026-12-28): `src/dog.js`, `src/dog-view.js`. To remove: drop `this.dog` in main.js.
- More words (2026-12-28): `src/more-words.js`, added to by radio.js and order-words.js.
- Bumpers (2026-12-28): `src/bumpers.js`, `src/bumpers-view.js`. To remove: drop `bumpers:` from `new CityBuilder` and the setEra/update calls in main.js.
- People in windows (2026-12-28): `who()` in `src/facade.js`. To remove: drop the `if (lit > 0. && far < .5)` block.
- Shelter ads (2026-12-28): `src/shelter-ads.js`, `src/shelter-ads-view.js`. To remove: drop `this.ads` in main.js.
- Weather finds (2026-12-28): `tools/sky-src.mjs`, `src/sky-shapes.js`, `outNow` in `src/finds.js`. Try with `?sky=blizzard`.
- Downtown and civic walls (2026-12-28): `downtownLook`, `statehouse` in `src/buildings.js`; `CIVIC_SKIN` is a wall style plus 0.2, no shopfront (`src/facade.js`). `node tools/civic.mjs` after a rebake, after names.
- Real events (2026-12-28): `tools/expo-src.mjs` (dates and sources at the top), `src/expo-shapes.js`.
- LeVeque Tower (2026-12-28): `leveque` in `src/buildings.js`.
- Shouts (2026-12-28): `src/shouts.js`. Shopfronts: `onStreet` and `SHOPS` in `src/buildings.js`.
- Backs of buildings (2026-12-28): `back` in `src/facade.js`, `BACK_SKIN` in `src/buildings.js`.
- Fire escapes (2026-12-28): `src/fire-escape.js`, part of each building's own mesh, so they fall with it.
- Musician finds (2026-12-28): `tools/gig-src.mjs`, `src/gig-shapes.js`. To pull out: drop `GIGS` from tools/locals.mjs and run the tools again.
- Front doors and porches (2026-12-28): `src/porch-things.js`, `frontDoor` and `stoop` in `src/buildings.js`.
- Cars by decade (2026-12-28): `src/car-shapes.js`, `setParkedEra` and `slotParts` in `src/props.js`, `setEra` in `src/traffic-view.js`. The back of every shape sits where bumpers.js puts plates.
- Shop interiors (2026-12-28): `shopIn` in `src/facade.js`, eight kinds drawn in the wall shader (cafe, shelves, guitars, clothes, back bar, phone repair, laundromat, papered over). To undo, put the old `inside` line back.
- Second helping of yard things (2026-12-28): `src/yard-kinds-more.js`; how many is `HOUSES` and `ALLEY_STEP` in `tools/yards.mjs`.
- More murals (2026-12-28): painters in `src/murals-more.js`, walls in `tools/wall-src.mjs`. To take them out, drop `...WALLS` from tools/locals.mjs and rerun the placing tools.
- Radio commercials: `src/radio-ads.js`; `AD` in `src/radio.js` is how long before one.
- Things that should not be there (2026-12-28): `src/odd-shapes.js`, `tools/odd-src.mjs` (last in tools/locals.mjs; drop `...ODD` to take them out).
- Road pictures, second sheet (2026-12-28): `src/road-pictures-more.js`; how often is `EVERY` in `src/road-marks.js` (was 24 and 30). Drop `...MORE_MARKS` to take them out. New walkers are the last 13 of `src/walker-kinds.js`; at least 20 in 100 people must just walk.
- Things on the alley wires (2026-12-28): `src/line-things.js`, `EVERY` is how many wires have one. To take them out, set it to 0.
- More billboards (2026-12-28): words in `src/billboard-words.js`, places in `src/billboards.js` (the ones with `says`; delete those to take them out).
- Landmarks (2026-12-28): `src/landmarks.js`, found by first corner, so `tests/landmarks.test.js` must pass after a rebake. To take them out, drop their three lines in SPECIAL in `src/buildings.js`. Sources: knowltondl.osu.edu/Detail/objects/6268, docomomo-us.org (Eisenman), the Ohio's National Register form (npgallery.nps.gov 73001437), northmarket.org.
- Messages between orders (2026-12-28): `src/messages.js`, `WAIT` is the seconds between two. To take them out, drop the `ping` lines in main.js.
- More plaques (2026-12-28): `tools/plaque-more-src.mjs`; drop `...PLAQUES_MORE` from tools/locals.mjs to take them out. Facts read from Wikipedia; spots are near, not exact.
- Shop walks (2026-12-28): `src/shop-walk-kinds.js`, dealt last in tools/yards.mjs. To take them out, drop the import in src/yard-kinds.js, then run yards and flyers.
- Luck finds (2026-12-28): drop `...LUCK` from tools/locals.mjs and `luckShapes` from local-shapes.js to take them out. `folk` dresses living people in finds; hand shapes files `person` again to undo.
- Church and school boards (2026-12-28): drop `...PULPIT` from tools/locals.mjs to take them out. The words are made up and never name the place.
- Dusk life (2026-12-28): `src/dusk-life.js`; drop the three `this.dusk` pieces in main.js to take it out. Hidden in rain, snow and storms (not geese, drones).
- Back yards (2026-12-28): `src/back-yard-kinds.js`, dealt last in tools/yards.mjs. To take them out, drop the import in src/yard-kinds.js, then run yards and flyers. Clintonville at 16.7 ms with them.
- Parking lots (2026-12-28): outlines were already in the ground tiles; rows are a guess laid along each lot's longest side. `src/lots.js` rules, `src/lot-view.js` drawing, `src/lot-kinds.js` things, `tools/lots.mjs` writes src/lot-list.js (run before yards.mjs). To take them out: empty LOTS in src/lot-list.js, drop LOT_KINDS in src/yard-kinds.js, run yards and flyers. Fewer cars: CARS in src/lots.js.
- Bus stops (2026-12-28): `src/stop-signs.js` words, `src/stop-signs-view.js` drawing, waiting in `src/walkers.js` (queue, numbers in Config.people). Masks: sidewalk people had none until now, fixed in street-view.js and rides-view.js person().
- Window signs (2026-12-28): `src/window-words.js` words, `src/window-signs-view.js` drawing. They hang under real shop names; the words are jokes. To take them out, drop windowSigns from the extras in main.js.
- Van load (2026-12-28): `src/van-load.js` (what and when), `src/van-load-view.js` (drawing). Follows from deliveries and places found, so it needs nothing in the save.
- Corner signs (2026-12-28): `tools/corners.mjs` writes `src/corner-list.js`; run after street.mjs and before lots.mjs and yards.mjs. Drawn by `src/corner-signs-view.js`, words in `src/corner-signs.js`, poles in `src/corner-kinds.js`.
- Brick streets (2026-12-28): `tools/brick-raw.json` (from OpenStreetMap) goes through `tools/brick.mjs` to `src/brick-list.js`, drawn by `src/brick-view.js`.
- Fences (2026-12-28): `src/fence-kinds.js`, dealt by `tools/fences.mjs` into `src/fence-list.js`. Run it last of all: it goes round whatever is in the yards.
- House numbers (2026-12-28): `src/house-numbers.js`, `src/house-numbers-view.js`; buildings.js leaves `b.door` for them. To take them out: the one `new HouseNumbersView()` in the extras of main.js.
- Steam (2026-12-28): `src/steam.js`, `src/steam-view.js`; same commit as the house numbers. To take it out: the `this.steam` lines in main.js.
- Freeway signs (2026-12-28): `src/highway-signs.js`, `src/highway-signs-view.js`; jokes per decade in JOKES.
- Strays (2026-12-28): rows in `tools/stray-src.mjs`, shapes in `src/stray-shapes.js`. The whole deal order after changing finds: locals, names, street, corners, lots, yards, flyers, fences, civic.
- Freeway floor (2026-12-28): kinds in `src/fw-kinds.js` (`low: true` means only a van down there can hit it), dealt by `tools/fw.mjs` into `src/fw-list.js`; independent of the other deal tools.
- Courts (2026-12-28): `tools/courts-raw.json` (OpenStreetMap) → `tools/courts.mjs` → `src/court-list.js`; shapes in `src/court-kinds.js`, drawn near the van by `src/courts-view.js`. Run courts after lots, it keeps off parked cars.
- Graffiti (2026-12-28): words in `src/tag-words.js`, spots from `tools/tags.mjs` → `src/tag-list.js` (after flyers), drawn by `src/tags-view.js`. Stickers on poles are not done.
- Bridges (2026-12-28): words in `src/banner-words.js`, spots from `tools/bridge-banners.mjs`, drawn by `src/bridge-banners-view.js`; the things underneath are kinds with `under: true` in `src/fw-kinds.js`.
- Building jobs (2026-12-28): kinds in `src/job-kinds.js`, dealt by `tools/jobs.mjs` into `src/job-list.js`, last of all the deal tools.
- Memory (2026-12-28): `src/slim.js` drops our copy of colours and directions once uploaded. Never read `.array` of anything but `position` on a city mesh, and never dispose of a shape that borrows a tile's buffers without `letGo` (`src/gentrify-view.js`). A lost graphics context reloads the page.
- Rooftops (2026-12-28): new kinds in `src/rooftop-kinds.js`, dealt with the rest in `src/behind.js`.
- Lamp posts (2026-12-28): words in `src/pole-words.js`, drawn by `src/pole-view.js` on `lampSpots` from `src/props.js`.
- Alleys (2026-12-28): kinds in `src/alley-kinds.js`, dealt by `tools/alleys.mjs` into `src/alley-list.js`, after `tools/jobs.mjs`.
- Front yards (2026-12-28): `src/front-kinds.js`, `where` says which neighborhoods, dealt in `src/behind.js`.
- 
- Trees (2026-12-28): `src/tree-things.js` says which tree has what, `src/tree-things-view.js` draws it near the van; the builder hands trees over through `onTrees`.
- Corner finds (2026-12-28): `tools/corner-src.mjs`, shapes in `src/corner-shapes.js`.
- Third batch of plaques (2026-12-28): `tools/plaque-third-src.mjs`, sources in its header.
- Venue lines (2026-12-28): `src/venue-line.js`, `src/venue-line-view.js`; VenueView calls `onChange` when a venue gets a wall or falls.
- River drift (2026-12-28): `src/river-kinds.js`, `tools/river.mjs` writes `src/river-list.js`, `src/river-view.js` rocks it.
- Ghost signs (2026-12-28): `src/ghost-words.js`, `tools/ghosts.mjs` (after locals and names) writes `src/ghost-list.js`, `src/ghost-view.js`.
- Third word list (2026-12-28): `src/third-words.js`.
- Signal boxes (2026-12-28): `src/artbox-paint.js`, `tools/artboxes.mjs` (runs last, after alleys) writes `src/artbox-list.js`, `src/artbox-view.js`.
- Sidewalk marks (2026-12-28): `src/walk-marks.js` (worked out from the street, no list), `src/walk-pictures.js`, `src/walk-marks-view.js`.
- 
- Lawn finds (2026-12-28): `tools/lawn-src.mjs`, `src/lawn-shapes.js`. After changing finds, also rerun `ghosts.mjs` and `artboxes.mjs`, last.
- Bus stop people (2026-12-28): `src/bus-people.js`, `src/bus-people-view.js`. `reaching` in `src/local-shapes.js` holds a person's arms out in front.
- Rumors (2026-12-28): `Finds.rumors` in `src/finds.js`.
- Festivals (2026-12-28): `src/festival-kinds.js` (pieces), `src/festivals.js` (which and where), `src/festival-view.js`.
- Weather leftovers (2026-12-28): `src/weather-things.js`, `src/weather-things-view.js`, spots from `node tools/weather-spots.mjs` (run last, after artboxes.mjs).
- Walk-up finds (2026-12-28): `tools/walkup-src.mjs`, `src/walkup-shapes.js`.
- Groups (2026-12-28): `src/crew-kinds.js`, `src/crews.js`, `src/crews-view.js`.
- Road feel (2026-12-28): `src/road-feel.js` (hum, bump), handed to camera and sounds in main.js.
- Evening (2026-12-28): `src/evening-yards.js` (joins YARDS in behind.js), `src/moths.js`, `src/moths-view.js`.
- Far corners (2026-12-28): `tools/farout-src.mjs`, `src/farout-shapes.js`.
- Radio bulletins (2026-12-28): `src/bulletins.js`, dealt by radio.js, fed by `now()` in main.js.
- Riverbanks (2026-12-28): `src/riverside-kinds.js`, `tools/riverside.mjs` writes `src/riverside-list.js` (run after the other placers), `src/riverside-view.js`.
- 
- Railroad (2026-12-28): `src/trackside-kinds.js`, `tools/trackside.mjs` writes `src/trackside-list.js` (after the other placers), drawn by RiversideView.
- Walkers (2026-12-28): `src/walker-more.js` joins KINDS; shares are out of 180 now.
- Animals (2026-12-28): `src/critter-bodies.js`; SPECIES rows take `paved` and `north`.
- Finds (2026-12-28): `tools/edge-src.mjs`, `src/edge-shapes.js`; after re-dealing LOCALS also run riverside and trackside.
- The moment (2026-12-28): `src/right-now.js`; `at(x, z)` and `now()` in main.js feed shouts, notes and radio.
- Parked cars (2026-12-28): `src/car-loads.js`, `src/car-loads-view.js`, fed by `onParked` in city-builder.js.
- Upstairs windows (2026-12-28): `who()` in `src/facade.js`.
- Block parties (2026-12-28): `src/party-kinds.js`, `tools/parties.mjs` (last of the placers) writes `src/party-list.js`; speakers are listed once in `talks` in main.js.
- Road marks (2026-12-28): `src/road-pictures-third.js`.
- 
- 
- 
- Walking groups (2026-12-28): `sky` in crew-more.js uses the names from `happening` in bulletins.js; `query.bulky` keeps them off big finds.
- Porch roofs (2026-12-28): `src/porch-roofs.js`; buildings.js leaves `b.porch` on a house.
- Finds round three (2026-12-28): `src/nook-shapes.js`, `tools/nook-src.mjs`.
- Parking meters (2026-12-28): `src/meter-kinds.js`, `tools/meters.mjs` writes `src/meter-list.js`.
- Patio tables (2026-12-28): `src/patio-kinds.js`, `tools/patios.mjs` writes `src/patio-list.js` (run last, after parties), drawn by `RiversideView`.
- DJs (2026-12-28): `src/djs.js`, dealt by `src/radio.js` in place of every other commercial.
- Odd sky (2026-12-28): `src/sky-odd.js`.
- Highrise banners (2026-12-28): `src/tower-banners.js`, hung in `gentrify-view.js` keep().
- Stands (2026-12-28): `src/stand-kinds.js` (trucks, yard sales, corner store clutter), `tools/stands.mjs` writes `src/stand-list.js` (run last, after patios).
- 
- 
- 
- Balconies (2026-12-28): `src/balconies.js`, `src/balcony-view.js` (an extra in CityBuilder; cleared with the building).
- 
- Cyclists (2026-12-28): `src/bike-crews.js`, sent by a second `Crews` with its own pace. `hud.aside()` is for chatter, `hud.later()` for things the player must see.
- Finds round four (2026-12-28): `tools/fifth-src.mjs`.
- `src/third-messages.js`.
- `src/steady.js` wraps the frame loop: errors in a frame are logged once per message and skipped; 3 seconds of them in a row show the error screen.
- Scrapbook: `src/scrapbook.js` matches lines as the HUD shows them (`hud.heard`). A new talker's kinds belong in PAGES, each line unique. Kept in localStorage `guber-eats-v2.scraps`; not part of the radio box save.
- Garages: `src/garages.js` (door kinds, `garageDoor`), `src/garage-view.js` (an extra in CityBuilder; cleared with the building; open ones are solid).
- Porch edges: `src/eaves.js`, `src/eaves-view.js` (an extra in CityBuilder; cleared with the house). Heights are above the ground, z from the roof edge.
- Amenities: `src/amenities.js`, drawn by `gentrify-view.js` amenity().
- Venue back doors: `src/back-doors.js` (kinds, `backWall`), `src/back-doors-view.js`; opened by `venues.onChange` like the lines out front.
- The band: `src/band.js` (when), `src/band-lines.js` (what). `band.after('tower'|'venue'|'paid'|'hit')` queues a reaction.
- Tree signs: `src/tree-signs.js`, `src/tree-signs-view.js`; planted by `onTrees`, one sheet a decade.
- 
- Fifth round of words: `src/fifth-words.js`.
- Which boards get window signs: `isShop` in `src/window-words.js`.
- Van repairs: `src/van-wear.js`, `src/van-wear-view.js`; count is `game.knocks` (not saved) or twice the highrises.
- Postcards: spots are written by `node tools/postcards.mjs` (rows in the tool); `src/postcards.js` (rules, framing, saving under guber-eats-v2.postcards), `src/postcards-view.js` (tripods, the card). The picture is taken by moving the camera for one frame.
- Buskers: `src/buskers.js` (players, tunes, tipping), `src/buskers-view.js`, spots from `node tools/buskers.mjs` into `src/busker-list.js`. Nobody has listened to the tunes.
- Runaways: `src/runaways.js` (kinds, rules), `src/runaways-view.js`. Try one: `G.runaways.now = {kind, ...G.runaways.ahead(G.car), t: 0, done: 0, run: 0}`.
- Dirty windows: `src/dust.js` (words, which car), `src/dust-view.js` (panes are laid again when the decade changes, since cars change shape).
- Noticing ads: `src/noticing.js` (rows and when), `repaint()` in billboards-view.js, `notice()` in shelter-ads-view.js. A swapped board keeps its new words until the page is reloaded.
- Sixth helping of finds: tools/sixth-src.mjs, shapes in src/junk-shapes.js. postcards and buskers now run last in the placing order.
- 
- Regulars: `src/regulars.js` (people and lines), `src/regulars-view.js`, spots from `node tools/regulars.mjs` (last of all placers, after buskers). `tools/curbside.mjs` finds free sidewalk spots for both.
- Legends: `src/legend-kinds.js` (shapes, lines), `src/legends.js` (picks three a run), `src/legends-view.js`, open ground from `node tools/legends.mjs` (run last of all).
- Mysteries: `src/trails.js` (stories), `src/trails-view.js`, spots from `node tools/trails.mjs` (after regulars, before legends). Placing order now ends postcards, buskers, regulars, trails, legends.
- Keepsakes: `src/keepsakes.js`; about three deliveries in five hand one over.
- Messages from regulars: `src/fourth-messages.js`. Radio lists `enormous`, `mystery`, `regulars` in `src/bulletins.js`.
- People page: `src/people-page.js`.
- Demo from the menu: `Game.demo()` and `touched()` in main.js; `?demo` in the address still runs unattended for frame checks.
- Seventh finds: `tools/seventh-src.mjs`, `src/seventh-shapes.js`.
- Menu: `src/picker.js` only selects; `#startRun` and `#demo` start. `index.html` loads `src/main.js?v=N`, raise N with every load onto the box.
- Bernie's side entrance: `src/bernies.js`, open decades only.
- Frame check of the box version after ship 166: steady 60 a second, worst frame 17.7 ms.
- Rival bands: `src/rival-shapes.js`, rows in `tools/rivals-src.mjs`. Yard scenes keep off finds through `clearOfFinds` in `src/finds.js`, tested in `tests/behind.test.js`.
- Skating in town: `src/town-board.js` (rules), `src/town-board-view.js`, `boardOut`/`boardBack`/`boardFelt` in main.js. A save made on the board starts at your parked ride. No grinding in town yet.
- Curb grinds: `curbAt` and `TownBoard.slide` in `src/town-board.js`; the board carries its own speed while grinding, and anything in the way ends it.
- `hidesFind(x, z)` in `src/finds.js` keeps parked cars out of the view of anything on the list (tests/parked-view.test.js).
- Band and gear: words in `src/band-list.js` (made for the user to edit), rules in `src/load-in.js`, drawing in `src/load-in-view.js`, `packUp`/`settleUp`/`mateNext` in main.js. Saves keep who and what is in the van; whatever is still out is put somewhere new. The demo skips all of it.
- Gig nights: `src/gig-words.js`, keyed by the name on the sign; a test fails when a venue has none.
- Record stores: words and addresses in `src/record-list.js`, rules in `src/record-stores.js`. Sources: shortnorth.com/Thunderpussy.html, thelantern.com/?p=109940 and ?p=162410, alumnimagazine.osu.edu (vinyl haven), keepthemspinning.com best record stores Columbus, freepress.org/node/39706; Lost Weekend and Spoonful dates from search summaries.
- Crowd: words, numbers and pay in `src/crowd.js` (placeholders). Records left on consignment are not kept in a saved run, only the crowd is.
- Fans outside the gig: `src/fans-view.js`.
- Last nights: rows in `tools/lastcall-src.mjs`, shapes in `src/lastcall-shapes.js`. Sources: wosu.org/2024-09-17 (Bier Stube), stepoutcolumbus.com closed in 2026 and cwcolumbus.com (Little Bar), columbusnavigator.com (Blue Danube), wosu.org/news/2018-06-11 (Ugly Tuna, Too's), Wikipedia Threes_Above_High and Main_Bar, yahoo.com/news trolley car (Spaghetti Warehouse), columbusunderground.com before and after Short North (Haiku, Mercantile; search summary), bizjournals.com 2015/12/23 (Johnny Go's), yahoo.com six-story apartment (Patrick J's).
- Band reactions: `AFTER` in `src/band-lines.js`.
- Load-in walk: `src/carry-view.js`, time in `CARRY.time`.
- CD101 lines: `Down the Dial` in `src/djs.js`. Sources: en.wikipedia.org/wiki/WXGT, en.wikipedia.org/wiki/WOSA.
- Lost clubs: `tools/clubs-src.mjs` (words, placeholders), `src/club-shapes.js`. Sources: cringe.com/issues/5.1/clubs.htm (Winter 1995), downtohighstreet.blogspot.com/2018/05/columbus-alive-creating-columbus-1993.html.
- Older shop signs: `src/then-names.js` (FIRST = when a name shows, THEN = what hung there before); one board per decade in the same mesh, picked in the shader by `setBoardEra`.
- Remembering: `src/remember.js` (LINES, placeholders).
- Real bands: `tools/bands-src.mjs`, shape `src/band-boards.js`. Facts from Wikipedia: New_Bomb_Turks, Scrawl_(band), Howlin'_Maggie, Times_New_Viking, Gaunt_(band), Watershed_(American_band), Twenty_One_Pilots; the 2004 single from the Columbus Alive timeline. No invented gigs or quotes about real people.
- 
- Open mics: `src/open-mic.js` (rooms, lines, money), `src/mic-view.js`. Sources: cringe.com 1995 (Common Grounds, Luna), thelantern.com/?p=209245 and ?p=210153 (Writers' Block, Kafe Kerouac Wednesdays), thelantern.com/?p=127842 (poetry at Ruby Tuesday on Summit), matternews.org (Poetry Forum at Bossy Grrls, Mondays), a listing for Rumba Cafe's Wednesday comedy open mic. Decades rounded; Rumba in the 2010s and Kerouac in the 2000s are guesses.
- Arches: `tools/arches-src.mjs`, `src/arch-shapes.js`. Sources: hmdb.org/m.asp?m=205439, en.wikipedia.org/wiki/Columbus_streetcar_arches.
- Weekly nights: rows at the end of `tools/clubs-src.mjs`. Sources: kenyonreview.org/2015/10/the-literal-underground-on-bernies-hip-hop-night/ (every Sunday for six years, ended about ten years before 2015), columbusalive.com 2012 and 614now.com 2017 (Ladies '80s, Thursdays), thelantern.com and matternews.org (Writers' Block, Poetry Forum). Decades rounded; signs stand near, not at the door.
- Left-behind gear: `forget()` and `FORGOT` in `src/load-in.js`. Not kept in a save made between the gig and the next decade.
- More closings: end of `tools/lastcall-src.mjs`. Sources: columbusnavigator.com/?p=63585 and ?p=71254, shortnorth.com/DisData/2018-28/DisDataSept18.html, yahoo.com (Happy Greek, Mouton, Sherrie Gallerie, Japanese Oriental), abc6onyourside.com (Lemongrass), artsandsciences.osu.edu (Long's demolition). Due Amici's spot on Gay Street is a guess; Starbucks months counted from April 2025 to September 2026. Shops in today's map data can still show a closed name.
- Sound person: `src/sound-check.js` (words in SAYS, kept on the device under guber-eats-v2.sound).
- Box frame check after ship 184: steady 60, no slow frames in 30 s.
- Demo mode: src/demo-tour.js decides where to go (ROUND, COOL, TOUR), ace.js drives it (settings in ACE; tests still use the slower autopilot.js), demo-cam.js cuts between cameras (SHOTS on the road, AIR in flight). The camera frames each sight.
- Big items: the words, notes, years and shapes are the BIG list in src/haul.js; src/haul-view.js draws them; MOUNTS says where each ride carries them.
- Rent cards: tools/rent-src.mjs. Dollars: Ohio 1990 $379, 2000 $515 (www2.census.gov grossrents-unadj.txt); Columbus 2011 $776 (census.gov cb12-r15), 2019-2023 $1,224 (QuickFacts). 'A bar gig pays about $100' is national: hypebot.com, premierguitar.com, kut.org. Posters for tonight's show: words in src/bill-words.js, drawn by src/bill-view.js on the wall by the venue door (43 of 45 venues have room).
- Load-in signs: tools/loadin-src.mjs, shape in src/loadin-shapes.js. Venues, addresses and decades from src/venues.js; every rule on a sign is made up. That Skylab is upstairs is from memory.
- Big items: 'done' in src/haul.js is what is said when one is delivered.
- Demo driver numbers to beat: about 52 mph average, 0 to 1 knocks per 3 minutes, 0 resets in the full demo.
- Brass plates (kind stood) are in tools/stood-src.mjs; a test holds them to src/venue-list.js. A venue's FOR LEASE sign lasts one decade (LET in venues.js).
- City Center / Commons rows are in tools/mall-src.mjs, shapes in src/mall-shapes.js. The round mall hall is a placeholder look, not the real building.
- Late food after a gig: src/late-food.js (places, years, lines, PLACEHOLDERS) and src/late-food-view.js. It borrows the coffee row on screen and the coffee kick.
- Demo sights: COOL and LUCK in src/demo-tour.js.
- tests/placement.test.js: anything named after a street must stand on it.
- 
- Merch by decade: src/merch.js (PLACEHOLDERS). Dirty Dungarees: tools/dungarees-src.mjs and src/dungarees-shapes.js.
- Later rooms: tools/rooms-src.mjs.
- Parking after a gig: src/parking.js (amounts and jokes are PLACEHOLDERS).
- Rebuilt places: tools/rebuilt-src.mjs, src/rebuilt-shapes.js.
- Practice in the van: src/practice.js (songs, jokes and money are PLACEHOLDERS; songs learned are kept in a saved drive).
- Reviews: src/reviews.js (PLACEHOLDERS). Paper boxes and the dam: tools/press-src.mjs, src/dam-shapes.js.
- Crew and North Market lot: tools/crew-src.mjs, src/crew-shapes.js.
- Neighborhood edges: AREAS in src/config.js.
- 
- 
- 
- The station, Lazarus and Musicol: tools/station-src.mjs, src/station-shapes.js. The arch's first spot is near Ludlow and Hickory; sources differ on the exact corner.
- Getting around and the windstorm: tools/around-src.mjs, src/around-shapes.js.
- The radio and the campus strip: tools/dial-src.mjs, src/dial-shapes.js. tests/shape-names.test.js stops two shapes sharing a name and signs that are numbers.
- 
- 
- Groceries and the closing shift: tools/shift-src.mjs, src/shift-shapes.js.
- Settling up: src/settling.js (all lines and shares are PLACEHOLDERS).
- Bridges: tools/bridge-src.mjs, src/bridge-shapes.js. The tower find stands 16 m south of the road so it counts as in the river.
- Main Street arch: src/bridge-shapes.js (leanarch).
- 
- Bike share docks: src/dock-shapes.js, option n is how many bikes are left.
- Studio door scene: src/rebuild-shapes.js, option n=1 is after the rent went up.
- Placement: lettered boards and CURBSIDE kinds look for the curb first (tools/locals.mjs).
- Closing state 2026-12-29: version 217 on the box and GitHub, 565 tests pass, 2,500 finds. Open: whatever the user wants pulled out or renamed, and the full rundown when they ask.
- Bus station: src/coach-shapes.js, shape name intercity (coach is already Woody Hayes).
- Last batch of the run: 220.
- v221: main.js act(a, byDriver): the demo driver's boost and reset pass true, and endsDemo() in demo-tour.js decides what ends the demo. No free stash; ROUND starts with 'bags'. Test the demo through the title's Demo button, not ?demo (that one never quits), and count live frames: Chrome pauses an unwatched tab.
- Order to run after a rebake: `rail`, `locals`, `names`, `street`, `yards`, `flyers`.
- Rides (2026-12-27, `src/rides.js`, `rides-view.js`; the user's list, Claude's numbers): Lakehorse van (as before), Bird scooter (nimble, thin, 1.5x tips, spills 60%, rental $1 + $0.39 a minute per delivery), pedal bar (slow, 2.2x tips), COTA bus (long, shoves cars, 1.25x fares, 0.6x tips), horse (the dash jumps over cars, 1.4x tips). Picked on the title screen or with `?ride=scooter|pedal|bus|horse`; no switching mid-run. Slow rides get more time per order and slower army trucks. Bodies are invented, no real logos; "COTA" and "2 N HIGH" are plain lettering. Long rides collide at several points along the body (`ends`).
- Orders: 578 of the 606 mapped places are used (28 are over 60 m from a road or by the map edge). Four pickups are open near the van, least-used places first. Drop-offs are real streets with their real cross street; customer first names are invented.
- Pay (`Config.order`): $14 + $0.06/m, up to 60% more for speed, tips from near misses ($2) and drifts ($5) that grow with a streak. A hard crash spills 25% of the tip and ends the streak. Late means no pay. Repairs, rent and insurance: see "Money, backgrounds and the gig".
- Clock: route at 11.5 m/s plus 16 s, using the route the arrow gives, so a driver who never overtakes usually just makes it.
- DOINKs (`Config.doink`): 217 giant lit joints on street corners, at least 280 m apart. They light only when the stash is full (see Baggies). Drive into a lit one for a 14 s trip, which spends the stash; that DOINK is burnt down for 45 s. Nothing spills during a trip. First comes a flight (flight.js, `Config.flight`): up the DOINK, over the roofs to the next stop or two, tricks from a shuffled bag (TRICKS; the dash button does one too), up to 5 roofs taken off, then down with one dash in the bank. Only then do the 14 s of ramming start. Order clocks and rent wait while it flies, and street-level things do not notice the van. Every third DOINK brings a Digital DOINK (`Config.digital`): v1's $10,000 at today's prices, repairs back, record wiped. trip-sound.js bends the songs with a phaser and a lowpass.
- Baggies (`src/baggies.js`, drawn by `baggies-view.js`, `Config.baggie`): about 1,050 in the traffic lanes, worth 1/8, 1/4 or 1/2 from a shuffled deck; eight eighths fill the stash. A bag returns after 60 s. None are shown or collected during a trip or with a full stash. In three demo shifts the driver, ignoring them, filled 2 to 4 stashes in 15 minutes, about one per three deliveries.
- Gentrification (`Config.gentrify`, the user's go-ahead 2026-12-24): a building hit at over 3 m/s during a trip becomes a dazzle apartment tower on the same footprint, for good. Rent +$5 per month each, at most +$200. A finished block pays a one-off Guber Eats bonus of $25 per building replaced on it (the user asked for the bonus 2026-12-24; the amount is Claude's pick, `blockPay`), plus +25% tips and one more open order; only blocks of 3 or more buildings give that (822 can be finished). Smaller blocks still raise rent. Landmarks can be replaced too. 3 buildings are walled in and do not hold their block back (`sealed` in the map).
- Decade picker (the user, 2026-12-28): the menu starts a run in any decade, or `?era=2010s`. All four are open for testing; the user will turn this into unlocks later. That is one list, `Config.era.open`.
- Eras (`src/eras.js`, `Run`): 1990s, 2000s, 2010s and 2020s (the user's call, 2026-12-27; it was six from the 1970s), six deliveries each (`Config.era.quota`), so 24 win the run. Each sets a wage (v1's curve, 0.72 of today's prices in the 1990s up to 1.00) that scales fares, tips, rent and block bonuses, plus v1's tip and traffic figures and a colour grade in postfx (skipped at the lowest quality, which has no postfx; the 90s are faded, the 2000s blue, the 2010s warm). After the last era the run is won and driving goes on. Claude's defaults, not the user's word: towers, rent and the wallet CARRY OVER between eras. Cars, van, buildings, shops and music do not change by era.
- Bernstain files (`Config.file`, a second `Stash`): about 210 folders in the lanes, worth 1/4 or 1/2. A whole file starts the hunt (`src/hunt.js`, `Config.hunt`): 4 army trucks, and a whistle that skips the rest of the deliveries (the gig still has to be played), at the nearest of Broad, 5th, Lane or North Broadway and High that is at least 500 m off. A DOINK shakes the trucks off and leaves the whistle standing. Staying within 10 m of one spot for 4 s with a truck near = caught: the file, the stash and the current order are lost (v1 killed the van; v2 has no death). No police, unlike v1.
- Economy (2026-12-28, replaces the cut from each fare): see "Money, backgrounds and the gig" below. A fare is never touched by rent any more; rent is monthly.
- Facades are invented per building type, not real photos.
- Simplified: the city is flat; every freeway is sunk in a cut 6 m down, and freeways cross each other on one level; rail lines are baked but not drawn; van passes through trees and lamps. Streets that cross on a bridge in reality cross at the same level here but are not joined, so routes never turn there.

## Files
`tools/`: fetch_osm, bake, reach, split, ramps (see Rebake). `data/city.json` (760 KB: streets, names, places, block sizes) loads with the menu; `data/c/<i>_<j>.json` are 84 map pieces of 720 m (9 MB in all). A building's id is its piece's `first` plus its row.
Loading: city-stream (what to load, when; no rendering), city-builder (turns a piece into meshes, a few ms per frame), picker (the menu). A piece is solid (ground, walls) before it is open (all neighbours solid, furnished, drivable). Closed streets are not in the road graph; `graph.grow()` adds them as pieces open and hands the new parts to orders, baggies, folders and DOINKs. `query.gate` stops the van at the closed edge ("Road closed").
Signs: sign-spots (which wall, tested), signs (drawing); the same pair for food places: shop-spots, shops-view.
`src/`: atmosphere (sun, sky, haze), facade (wall shader), ground, buildings, water, props, postfx, city-query (collision and street lookup), driving and van (from v1), main.
Gameplay, no rendering so all testable in Node: roads (lanes, routes), traffic, orders, autopilot, doinks, gentrify (rent, blocks, bonuses). Their drawing: traffic-view (cars, beacons), gentrify-view (tower swap, dust, DOINKs) and hud.
Each building has a `block` id (1,278 blocks) and its own vertex range (`mesh.userData.ranges`), which gentrify-view collapses when the building goes. The `impact` event names the building hit. `b.h` is the live height: collision reads it, not the wall's own.

## Rebake
1. `python fetch_osm.py <raw folder>`: Overpass in four bands, saved as it goes, so rerun it after a stop. Overpass is often overloaded; it retries three servers.
2. `overturemaps download --bbox=-83.026,39.944,-82.9785,40.036 -f geojson --type=building -o <raw>/overture.geojson`. It tends to hang at the very end, leaving only the closing `]}` missing: compare the count with the OSM buildings.
   The 2026-12-27 strip came another way when the tool stalled: read the parquet footers' bbox statistics with pyarrow, then only the matching row groups (release 2026-12-16.0: part-00051, groups 218, 219, 222 cover the east side).
3. `python bake.py <raw> <map.json>` (needs shapely, about 5 min), then `reach.py <map.json>` (marks walled-in buildings, without it some blocks can never be finished), then `split.py <map.json> data`, then `venues.py <raw> <map.json> ../src/venue-list.js` (new walls can move a sign), and last `ramps.py <raw> data` (20 s; refuses to run twice on the same data). Remove the old `data/c` first.
4. `npm test`. Raw files are NOT kept in the project. Area: `BOX` in bake.py; start points and area names in config.js.

## Checked
- `npm test`, 221 tests, about 16 s: 300 random full-throttle drives (86 km) with 0 ending in a building, over a drop or NaN; 10 minutes of traffic with 0 cars in walls and none giving up; lanes, routes, pay, ramming, R from 400 random spots.
- Demo driver, 11 simulated 15 minute shifts with different seeds: 105 delivered, 4 late. `tests/shift.js` runs one shift for any seed.
- Real Chrome, 1920x1080, M4, top quality, with traffic: 16.7 ms median, p99 about 21 ms; traffic costs 0.7 ms a frame. The in-app preview pane is about 7x slower: do not judge speed there.
- Gentrification in Chrome: a DOINK, a driven hit that swapped the right building, and a finished block of 8 (the other 7 swapped by script). With 409 towers: 16.6 ms median, p99 22 ms.
- Hunt: a stopped van is caught in 24 of 24 runs, in 12 to 22 s; a demo driver reached the whistle in 16 of 16. Chrome with 4 trucks: 16.7 ms median, p99 17.5 ms.
- By script in Chrome: pickup, delivery, lateness, drift tip, ramming, pause, resume.
- Streaming, tests: every start opens on 9 to 12 of 84 pieces with 4 pickups; the city ends up identical to loading it at once; reckless driving and traffic never leave the open part; failed downloads are retried.
- Streaming, real Chrome on the M4: playing 1.2 s after the choice (local), 3.3 s from the box, whole city in 14.5 s more from the box. While it streams: 16.5 ms median, p99 28 ms, 2 to 4 frames over 33 ms (from the box: p99 37 ms, 20 over 33 ms, worst 54). No console errors. Menu fits 740x360.
- Shop signs, real Chrome 1372x874 with the demo driver, whole city loaded: 16.7 ms median, p99 33.4 ms, no console errors; a sign fell with its building.
- Rides: the demo driver delivered 3 to 4 orders in 6 simulated minutes with each, none late. Chrome with the pedal bar (the most parts): 16.7 ms median, p99 34 ms. Models looked at from the side in Chrome. The hunt was not tried with the new rides.
- Skating: 20 simulated careless runs a room stay inside it and never get stuck; best about 5,100 points, so 6,000 takes some care and 20,000 is a guess nobody has reached yet. Every letter, hidden thing and goal grind was reached in tests. Chrome 1372x874: 16.7 ms median, p99 32.5 ms. Buttons seen at 740x360 and 375x812, not tried on a real phone or with a gamepad.
- Ramps: the simulated van drives all 41 down and up; 0 of about 600 full-throttle runs at the edges fell in. Chrome on I-670: 16.7 ms median, 17.7 p99.
- The 2020 level: a careful simulated player saves 87% per stretch, one who only runs ahead saves nobody. Chrome 1372x874: 16.7 ms median, p99 52 ms while the rest of the map was still loading.
## Not checked
Feel by hand, whether pay and clock are fun, a gamepad, Safari/Firefox, weaker machines, a real phone with the bigger map (memory above all).

## Traps
- A wall skin on a flat face has zero height and divides to NaN, which bloom spreads as a cyan flare. Flat faces use `SKIN.ROOF` or later.
- The mirror pass reuses the last shadow map, so it must not run before the first one exists.

- Junction state lives on the graph's nodes, so a new `Traffic` on the same graph must clear it (its constructor does).
- Trucks must fall back after a ram and queue behind each other. Otherwise they bulldoze a stopped van along at 24 m/s and it is never caught.
- Match a road to the van with its heading (`locate(x, z, h)`): without it the route flips at crossings that are not joined and sends you round the block.

- Buildings drawn as OSM relations come through misc2.json (`relation[building]`).
- Modules used by tests must not import three: Node cannot resolve it.

## Next
The working list, in order, with the rules for carrying on without asking: `TODO.md`. The notes below are the background.
1. Rent, repair and ticket prices (`Config.money`, `HOMES` in `src/household.js`): tuned on simulated drivers only; adjust after the user has played it.
2. Confirm with the user that towers and rent carry across eras (built that way).
   - Bonus modes for later (the user, 2026-12-27): earlier decades or an alternate reality. The cut eras, ready to paste into `ERAS`: `{ id: '1970s', decade: 1970, tag: 'Gas lines and disco', cpi: 0.19, tips: 1, traffic: 0.67, grade: [[1.09, 1.0, 0.8], 0.82, 0.022] }` and `{ id: '1980s', decade: 1980, tag: 'Neon and big hair', cpi: 0.37, tips: 1.1, traffic: 0.75, grade: [[1.05, 0.9, 1.14], 1.22, 0.004] }`.
3. Facade variety, freeway ramps.
   - Legacy businesses: music venues are built (see State). Other kinds of legacy business are not started; same order of work: Claude sources a list, the user corrects it.
  - Review list drafted 2026-12-27: `claude m4/GUBER-VENUES.md`, on the user's Mac, outside this repo because it holds house addresses. Built 2026-12-27 after the user said to move on; corrections and additions from the user go into `tools/venues.py`.
   - Also wanted: house and DIY show venues of past eras, starting with Monster House and Skylab. Skylab is in the game. Monster House and the other houses are researched in the review list, not in the game or this repo. The repo is public: ask the user before committing the address of a private home.
   - Also wanted, later: Pro Skater-style mini games inside the Dude Locker and Half Baked Brew venues. Built 2026-12-27, see State.
   - Also wanted, later: a "2020 protest" bonus level: police kettling and pepper gassing protestors on the Statehouse lawn, then pushing them all the way up High Street to Kafe Kerouac. Kafe Kerouac is on the map now: 2250 N High St. Built 2026-12-27, see State.
   - Also wanted, later (the user, 2026-12-27): vehicle choice. Built the same day, see State.
4. Before publishing: Overture's height data mixes OSM (ODbL), Esri Community Maps (CC BY 4.0), Microsoft and USGS; confirm the credit line covers them.

## Phones and music (2026-12-24)
- `src/touch.js`: on-screen buttons on touch screens (steer, gas, brake, drift, boost, reset, pause, music).
- `src/music.js`: on the radio box the card's songs play (Currency first, `.m4a` copies preferred); elsewhere silent. M toggles, `?mute` disables. Effects came later, see Sound effects.
- Checked: 38 tests; touch layout and the gas button in the in-app browser at 740x360. NOT checked: a real phone (speed above all), portrait, real sound through the box.

## Performance audit off the radio box (2026-12-28)

Chrome on the M4 Mac, 1452x869 at 1x, top quality, box on Wi-Fi with Bluetooth off, one player.

- Load: page open to driving 5.5 s with nothing cached and no song. With a song playing, tap to driving 4.3 s (code already cached). Whole map standing: about 27 to 31 s without a song, 48 s with one. No failed pieces.
- The song is the one real slowdown: 14 map pieces took 2.2 s alone, 10.6 s while a song was downloading.
- Load test 2026-12-28 (firmware 1.6.0, Bluetooth off, from a script): the 84 map files one at a time, as the game does it, took 19 s alone and 66 s beside a song; none failed, and the song got 68 KB/s of the 20 it needs. Four at a time breaks the box: with a song 2 of 84 arrived and its Wi-Fi went deaf (no restart; its watchdog rejoins after about 45 s, found by the firmware session, whose fix is not finished). Never raise the game above one map download at a time.
- The box can cut a download halfway. In Chrome city.json once stopped at 120 of 223 KB while the song was loading too, and the game ended on the Stalled screen. Since then (`src/get-json.js`) the city gets 4 tries, every map download ends after 30 s, and the song waits for the city.
- Driving: 16.7 ms median everywhere, 99th percentile 33 to 34 ms, worst single frame 100 ms. Skating 17.6 ms p99, June 2020 34 ms p99.
- Render cost at 111 streets across the map: 8.5 ms median, 13.5 ms worst. River mirror costs 2 to 3 ms where it is on. At 2x pixels Downtown goes from 9.5 to 12.8 ms.
- Memory: steady at 340 to 370 MB over 45 s, no leak. Opening the game again at another address stacked up to 1 GB: Chrome keeps the old page whole for its Back button (proven; a plain reload does not stack). Fixed the same day: on `pagehide` with `persisted`, `Game.thin` keeps the pieces round the player and undresses the rest (`CityStream.thin`, `CityBuilder.undress`/`redress`). The meshes stay, so replaced houses, orders and the run survive; Back rebuilds the shapes nearest first and keeps the van out of bare pieces meanwhile. A kept page still costs 100 to 150 MB, and Chrome keeps several, so a drive that begins also posts to the `guber-eats-v2` BroadcastChannel, which makes the browser drop older kept copies. Three loads in one tab: 398, 347, 385 MB (was 1 GB). Back from another page still resumes the run; Back from one drive to an earlier drive loads that page afresh. Checked in Chrome only, not Safari.
- Unexplained: about 4 s of 23 to 30 ms draws once in a demo run; the 111 street sweep did not find it again.
- Not measured: phones, Bluetooth on, two players at once.

## Saves and the ship's drive (2026-12-28, the user's requests)
- On the device: `src/save.js`, localStorage `guber-eats-v2.run`, version 1. Written every 5 s of driving, after each delivery and tower, and when the page is hidden or closed. The title offers Continue (Enter does the same). A new run replaces the old save only once something has happened in it. The active order, traffic and an army chase are not kept. Skate records are. The demo never saves. Each address (IP or lakehorseradio.local) and each device has its own save.
- On the box: `src/box.js` and `src/box-panel.js`. Pause: Save to the radio box. Title: Load from the radio box. Four slots with a name, `/game/guber-eats-v2/saves/1.json` to `4.json`, stored through the firmware's own `POST /api/sd/game-upload`, so no firmware change. Read with `cache: 'no-store'` because the box lets browsers keep game files for an hour, and read back after writing. No password: anyone on the network can load or replace a slot (replacing asks once). A full wipe of `/game/` on the card would take the saves too.
- The encrypted drive (Drive B): one shared total, averaged in with songs and the other games (the user, 2026-12-28), at the same weight. A finished decade (its gig played) and reaching Kafe Kerouac are each a clear, 100 of 6400 points. Leaving after 10 s of play is an attempt, 5. The demo earns a tenth. Level ids 20 to 23 are the decades, 24 is June 2020; v1 has 0 to 5 and the Swimulator 16. The firmware pays repeats too, so replaying a decade keeps adding, as in the other games.
- The buttons show only under `/game/` (the box). `?box` shows them elsewhere, for tests with a stand-in for fetch.

## Sound effects (2026-12-28, the user's request; first item from the list of v1 features, TODO.md items 9 to 12)
- `src/sounds.js`, all made in the browser as in v1, so the box streams nothing extra. v1 silences its effects on the box; v2 plays them, under the songs. The songs do not run through it.
- Each ride has its own voice (`VOICES`): van and bus engines, the scooter's whine, pedal clicks, hooves. Own horn: H, B on a gamepad, HORN on phones (bell on the scooter and pedal bar, a neigh on the horse).
- Traffic honks at near misses and when stuck behind you for 1.6 s (`Config.sound`). Crashes scale with speed. Dings for tips, baggies, coffee and pay, a tune for pickups and for bad news, a whoosh for the dash, plus DOINK, whistle and falling building.
- M goes round: everything, songs only, nothing. Muted stays muted through a pause (before, resuming switched the songs back on). Not remembered between visits.
- Loudness measured in Chrome, loudest tenth of a second: van at speed -28 dB, horn -23, hard crash -22, everything at once -16.5; Currency averages -14. Judged by numbers only: nobody has listened to it yet.
- Not covered: the skating rooms and the 2020 level have no effects.

## Items, billboards, Quit to menu (2026-12-28, TODO item 10)
- Every order carries one silly thing: v1's list for homes (`ITEMS`), band things for venues (`GIG_ITEMS`), both in `src/orders.js`.
- Seven HELL IS REAL billboards on vacant ground beside the freeways (`src/billboards.js`, drawn by `src/billboards-view.js`). The back says IF YOU DIED TONIGHT WHO WOULD GET YOUR LEASE? (Claude's line). Spots come from `node tools/billboards.mjs` (about 75 s); only the legs are solid.
- Quit to menu in the pause menu starts the page over, so nothing of the old city stays in memory. The run is saved on the way out and Continue brings it back; an order in hand is lost, as with any reload.

## Money, backgrounds and the gig (2026-12-28, TODO item 12)
The user approved the plan ("I build all six parts, and going broke ends the run") and added: "id like to end a level you have to get to your gig".
- Gig (`Config.gig`, `OrderBook.booking/loadIn`, `Run.gigDue`): the sixth delivery, or a blown whistle (`Run.skip`), makes the gig due; only playing it calls `Run.advance`. It is at a reachable venue open that decade, 350 to 2200 m away if there is one; an order in the van is finished first; a venue that is torn down on the way is replaced; with none open it is a house show at an ordinary spot (no real house venues, see the rule on private homes). Pays $50 split four ways.
- Backgrounds (`src/household.js`, `HOMES`): Nepo, Middle Class, Struggle Mode. Starting cash 25000 / 3000 / 250 in 2020s money, scaled by the decade's wage like everything else. Picked on the menu, or `?home=struggle`.
- Rent: every 100 s of play (`Config.money.month`), $140 times 0.5 / 1 / 0.45, plus $5 per tower up to $200. The run ends on a rent day that leaves the wallet below zero, never between them; the rent line turns red when you cannot cover it. The demo cannot go broke.
- Repairs: hits over 6 m/s, $30 a building or $25 a car, scaled by speed. Free during a DOINK trip, and from army trucks and rival vans. Insurance covers 85% / 55% / none; each claim raises the premium 8% up to 60%, one step drops per quarter without a claim. Premiums are billed every third month.
- CEO (`src/ceo.js`): only for insured backgrounds, 110 to 420 m off under a gold beam; hit him at over 5 m/s and premiums stop counting for 2 minutes.
- Scratch-offs: a third `Stash`, 74 over the whole map, v1's odds. The stake is capped ($3000 / $300 / $300) so wins cannot compound.
- Estate screen (`#estate`, state `over`): statement and funeral at the decade's prices. Going broke deletes the browser's saved run; saves on the box stay. v1's joke asking for a card number was left out on purpose.
- Saves are still VERSION 1. One without `home` loads as Middle Class and gets the starting cash on top of its wallet.
- Nepo practically cannot lose, and that is on purpose: the user (2026-12-28) says it is good for the game's narrative. Do not balance it away.
- Left out, not in the plan: v1's tax refunds and Nepo's lawyer.
- Tuning is from 6 recorded demo shifts turned into 300 random runs per kind of driver: wins of all four decades, Middle Class: careful 100%, decent 100%, gentrifier 92%, wild 99%, bot 23%, hopeless 0%; Struggle Mode: careful 48%, decent 59%, gentrifier 2%, wild 4%, bot 0%, hopeless 0% (bot is the clumsy demo driver). Not yet played by a person.

## Rival vans and pedestrians (2026-12-28, TODO item 11)
- `src/rivals.js`: two rival Guber vans race you to the pickup you are heading for, carry the order off and deliver it. 30 s head start, 40 s between thefts, never within 16 m of you, never while you carry an order. Numbers in `Config.rival`.
- Bump one (over 2 m/s) that carries an order while your hands are empty: it is yours, same order, fresh clock. Bump an empty one while you carry: it is theirs, no penalty. 6 s before the same van can swap again. During a DOINK it flies and pays $3 to $9. The green box on the roof means it has an order.
- `src/roll.js` holds the movement they share with the army trucks (moved out of `hunt.js`).
- `src/walkers.js`: up to 70 people on the sidewalks near you, most on the busy streets. They always dive clear, nobody is hurt and nothing is charged (v1 billed for it and called the police; v2 has neither). Driving on the sidewalk gets you a shout. Drawn by `src/street-view.js` with the 2020 level's figures.
- They do not cross streets and rivals are not slowed by traffic lights or cars: they shove.
- Chrome, Short North, whole map loaded: 17.7 ms a frame on average, 23 ms for the slowest twentieth.
