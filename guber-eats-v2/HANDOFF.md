# Guber Eats v2 handoff (Columbus, Ohio)

Separate desktop version of Guber Eats: real Columbus streets and buildings, Ruhrside-style sunset (https://ruhrside.com). v1 (`../guber-eats/`) is untouched. Plan, findings and the user's gentrification design: `../guber-eats/HANDOFF.md`, last two sections.

Run: the `guber-eats` launch.json entry (port 8778), open `/guber-eats-v2/`. `?go` skips the title, `?q=0..3` pins quality. `?mute` silences it. Tests: `npm test`. Console handle `GuberV2`: `look(x, z, heading)` moves the van, `free = [[camera],[target]]` pins the camera, `pilot = (car, dt) => input` drives it. `?demo` lets the demo driver work the shift. `?at=<id>` picks a start area (`STARTS` in config.js), with `?go` it starts there at once.

## State (2026-12-27): drive, traffic, orders, DOINKs, gentrification, eras and Bernstain files. On the radio box only: the user does not want it on the website
- Map (extended north 2026-12-24, east 2026-12-27): 3.8 x 9.8 km, German Village to just past North Broadway, east to Olde Towne East. 29,959 buildings, 738 named streets, 28,081 trees (9,999 real), Scioto with mirror reflections, bridges, parked cars, Short North arches. LeVeque Tower, the Statehouse and Ohio Stadium have own shapes (`SPECIAL` in buildings.js). Real courtyards stay open: the bake cuts a ring into two C shapes.
- Start areas (user's wish: local names such as SoHud and Clintonville): Clintonville, SoHud, Campus, Short North, Downtown, Franklinton, German Village. The chosen area loads first, play starts, the rest streams in nearest first. `AREAS` names the part of town on the street sign; its borders are Claude's from street positions, for the user to correct.
- *exner signs (the user's design, 2026-12-24): "Wexner" everywhere, W blurred under a red duct tape X, like campus crosses out its M's before the Michigan game. 2,192 building signs, lamp post banners, every gentrification tower (*EXNER LOFTS), the two real Wexner buildings, and any on-screen text (`writeText` in signs.js). Never show the W uncensored.
- Heights: 25,800 Overture, 2,267 OSM levels, 73 OSM height, 1,813 estimated, 6 typed in by hand from memory (`LANDMARKS` in bake.py) plus Ohio Stadium at 40 m, unchecked.
- Traffic: 110 cars within 430 m, in the painted lanes, obeying one-way streets. Junctions let one direction go for up to 7 s, then the longest waiter; there are no visible signals. Rammed cars slide, spin and recover.
- Music venues (2026-12-27, `src/venues.js`, `venues-view.js`): 43 signs of real past and present venues at their addresses, each up only in its decades, then a *EXNER REALTY lease sign. In range, 30% of orders (`Config.venue.share`) go to an open venue. Gentrify its building and the sign falls, orders stop and the message says it is condos. The table is in `tools/venues.py`; it picks the wall and writes `src/venue-list.js` (last column 1 = years not certain; decades are plain years). Five that closed before 1990 (Agora, Mr. Brown's, Sugar Shack, Sufa Cough, Garden Theater) stay in the file but not in the game; they return by themselves if an earlier era is added. Left out: house venues (private homes, public repo), Mekka (address not found), Club Regal (no sign of it after the 1960s), Alrosa Villa and Thirsty Ear (off the map). Era-correct names only where sourced; what stands at an address today is a present-day building.
- Caffeine stops (2026-12-27, `src/coffee.js`, `coffee-view.js`, `Config.coffee`): 29 real coffee shops from the map's food places, by name. Stop under the turning cup for 0.6 s: $4.50 at today's prices (era wage applies, the wallet may go below zero) buys 20 s of +20% top speed, more pull and dashes that recharge twice as fast. A shop serves again after 90 s. Amounts are Claude's picks. The same shops trade in every decade.
- Shop signs (2026-12-27, `src/shop-spots.js`, `shops-view.js`): 587 of the 606 mapped food places have their real name on the wall nearest their door that faces the street; the other 19 have no free wall. Colours and lettering are invented, no logos. A sign falls with its gentrified building. A *EXNER sign that would cover a shop name is dropped. The names are today's in every decade.
- Rides (2026-12-27, `src/rides.js`, `rides-view.js`; the user's list, Claude's numbers): Lakehorse van (as before), Bird scooter (nimble, thin, 1.5x tips, spills 60%, rental $1 + $0.39 a minute per delivery), pedal bar (slow, 2.2x tips), COTA bus (long, shoves cars, 1.25x fares, 0.6x tips), horse (the dash jumps over cars, 1.4x tips). Picked on the title screen or with `?ride=scooter|pedal|bus|horse`; no switching mid-run. Slow rides get more time per order and slower army trucks. Bodies are invented, no real logos; "COTA" and "2 N HIGH" are plain lettering. Long rides collide at several points along the body (`ends`).
- Orders: 578 of the 606 mapped places are used (28 are over 60 m from a road or by the map edge). Four pickups are open near the van, least-used places first. Drop-offs are real streets with their real cross street; customer first names are invented.
- Pay (`Config.order`): $14 + $0.06/m, up to 60% more for speed, tips from near misses ($2) and drifts ($5) that grow with a streak. A hard crash spills 25% of the tip and ends the streak. Late means no pay. No damage, running costs other than rent, saving or end of shift yet.
- Clock: route at 11.5 m/s plus 16 s, using the route the arrow gives, so a driver who never overtakes usually just makes it.
- DOINKs (`Config.doink`): 217 giant lit joints on street corners, at least 280 m apart. They light only when the stash is full (see Baggies). Drive into a lit one for a 14 s trip, which spends the stash; that DOINK is burnt down for 45 s. Nothing spills during a trip. Simpler than v1: no flying.
- Baggies (`src/baggies.js`, drawn by `baggies-view.js`, `Config.baggie`): about 1,050 in the traffic lanes, worth 1/8, 1/4 or 1/2 from a shuffled deck; eight eighths fill the stash. A bag returns after 60 s. None are shown or collected during a trip or with a full stash. In three demo shifts the driver, ignoring them, filled 2 to 4 stashes in 15 minutes, about one per three deliveries.
- Gentrification (`Config.gentrify`, the user's go-ahead 2026-12-24): a building hit at over 3 m/s during a trip becomes a dazzle apartment tower on the same footprint, for good. Rent +$5 per delivery each. A finished block pays a one-off Guber Eats bonus of $25 per building replaced on it (the user asked for the bonus 2026-12-24; the amount is Claude's pick, `blockPay`), plus +25% tips and one more open order; only blocks of 3 or more buildings give that (822 can be finished). Smaller blocks still raise rent. Landmarks can be replaced too. 3 buildings are walled in and do not hold their block back (`sealed` in the map).
- Eras (`src/eras.js`, `Run`): 1990s, 2000s, 2010s and 2020s (the user's call, 2026-12-27; it was six from the 1970s), six deliveries each (`Config.era.quota`), so 24 win the run. Each sets a wage (v1's curve, 0.72 of today's prices in the 1990s up to 1.00) that scales fares, tips, rent and block bonuses, plus v1's tip and traffic figures and a colour grade in postfx (skipped at the lowest quality, which has no postfx; the 90s are faded, the 2000s blue, the 2010s warm). After the last era the run is won and driving goes on. Claude's defaults, not the user's word: towers, rent and the wallet CARRY OVER between eras. Cars, van, buildings, shops and music do not change by era.
- Bernstain files (`Config.file`, a second `Stash`): about 210 folders in the lanes, worth 1/4 or 1/2. A whole file starts the hunt (`src/hunt.js`, `Config.hunt`): 4 army trucks, and a whistle that skips to the next era, at the nearest of Broad, 5th, Lane or North Broadway and High that is at least 500 m off. A DOINK shakes the trucks off and leaves the whistle standing. Staying within 10 m of one spot for 4 s with a truck near = caught: the file, the stash and the current order are lost (v1 killed the van; v2 has no death). No police, unlike v1.
- Economy (2026-12-27, Claude's pick, not yet played by the user): rent keeps climbing $5 per tower without limit, but it can take at most 80% of a fare (`Config.gentrify.rentShare`) and never the tips. So a delivery always pays something. Test run of 24 deliveries at top speed bonus with 6 near misses each: $2,741 with no towers, $1,308 with 15, $1,303 with 45, $1,756 with 90. The first towers hurt, then block tips (+25% each) carry you. Before the cap, about 15 towers made every delivery lose money. Only coffee can put the wallet below zero. Nothing resets rent; a reload starts over.
- Facades are invented per building type, not real photos. No people or engine sounds.
- Simplified: the city is flat; every freeway is sunk in a cut and cannot be driven; rail lines are baked but not drawn; van passes through trees and lamps. Streets that cross on a bridge in reality cross at the same level here but are not joined, so routes never turn there.

## Files
`tools/`: fetch_osm, bake, reach, split (see Rebake). `data/city.json` (670 KB: streets, names, places, block sizes) loads with the menu; `data/c/<i>_<j>.json` are 84 map pieces of 720 m (9 MB in all). A building's id is its piece's `first` plus its row.
Loading: city-stream (what to load, when; no rendering), city-builder (turns a piece into meshes, a few ms per frame), picker (the menu). A piece is solid (ground, walls) before it is open (all neighbours solid, furnished, drivable). Closed streets are not in the road graph; `graph.grow()` adds them as pieces open and hands the new parts to orders, baggies, folders and DOINKs. `query.gate` stops the van at the closed edge ("Road closed").
Signs: sign-spots (which wall, tested), signs (drawing); the same pair for food places: shop-spots, shops-view.
`src/`: atmosphere (sun, sky, haze), facade (wall shader), ground, buildings, water, props, postfx, city-query (collision and street lookup), driving and van (from v1), main.
Gameplay, no rendering so all testable in Node: roads (lanes, routes), traffic, orders, autopilot, doinks, gentrify (rent, blocks, bonuses). Their drawing: traffic-view (cars, beacons), gentrify-view (tower swap, dust, DOINKs) and hud.
Each building has a `block` id (1,278 blocks) and its own vertex range (`mesh.userData.ranges`), which gentrify-view collapses when the building goes. The `impact` event names the building hit. `b.h` is the live height: collision reads it, not the wall's own.

## Rebake
1. `python fetch_osm.py <raw folder>`: Overpass in four bands, saved as it goes, so rerun it after a stop. Overpass is often overloaded; it retries three servers.
2. `overturemaps download --bbox=-83.026,39.944,-82.9785,40.036 -f geojson --type=building -o <raw>/overture.geojson`. It tends to hang at the very end, leaving only the closing `]}` missing: compare the count with the OSM buildings.
   The 2026-12-27 strip came another way when the tool stalled: read the parquet footers' bbox statistics with pyarrow, then only the matching row groups (release 2026-12-16.0: part-00051, groups 218, 219, 222 cover the east side).
3. `python bake.py <raw> <map.json>` (needs shapely, about 5 min), then `reach.py <map.json>` (marks walled-in buildings, without it some blocks can never be finished), then `split.py <map.json> data`, then `venues.py <raw> <map.json> ../src/venue-list.js` (new walls can move a sign). Remove the old `data/c` first.
4. `npm test`. Raw files are NOT kept in the project. Area: `BOX` in bake.py; start points and area names in config.js.

## Checked
- `npm test`, 97 tests, about 16 s: 300 random full-throttle drives (86 km) with 0 ending in a building, over a drop or NaN; 10 minutes of traffic with 0 cars in walls and none giving up; lanes, routes, pay, ramming, R from 400 random spots.
- Demo driver, 11 simulated 15 minute shifts with different seeds: 105 delivered, 4 late. `tests/shift.js` runs one shift for any seed.
- Real Chrome, 1920x1080, M4, top quality, with traffic: 16.7 ms median, p99 about 21 ms; traffic costs 0.7 ms a frame. The in-app preview pane is about 7x slower: do not judge speed there.
- Gentrification in Chrome: a DOINK, a driven hit that swapped the right building, and a finished block of 8 (the other 7 swapped by script). With 409 towers: 16.6 ms median, p99 22 ms.
- Hunt: a stopped van is caught in 24 of 24 runs, in 12 to 22 s; a demo driver reached the whistle in 16 of 16. Chrome with 4 trucks: 16.7 ms median, p99 17.5 ms.
- By script in Chrome: pickup, delivery, lateness, drift tip, ramming, pause, resume.
- Streaming, tests: every start opens on 9 to 12 of 84 pieces with 4 pickups; the city ends up identical to loading it at once; reckless driving and traffic never leave the open part; failed downloads are retried.
- Streaming, real Chrome on the M4: playing 1.2 s after the choice (local), 3.3 s from the box, whole city in 14.5 s more from the box. While it streams: 16.5 ms median, p99 28 ms, 2 to 4 frames over 33 ms (from the box: p99 37 ms, 20 over 33 ms, worst 54). No console errors. Menu fits 740x360.
- Shop signs, real Chrome 1372x874 with the demo driver, whole city loaded: 16.7 ms median, p99 33.4 ms, no console errors; a sign fell with its building.
- Rides: the demo driver delivered 3 to 4 orders in 6 simulated minutes with each, none late. Chrome with the pedal bar (the most parts): 16.7 ms median, p99 34 ms. Models looked at from the side in Chrome. The hunt was not tried with the new rides.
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
1. Rent economy: built 2026-12-27 (see State); adjust `rentShare` after the user has played it.
2. Confirm with the user that towers and rent carry across eras (built that way).
   - Bonus modes for later (the user, 2026-12-27): earlier decades or an alternate reality. The cut eras, ready to paste into `ERAS`: `{ id: '1970s', decade: 1970, tag: 'Gas lines and disco', cpi: 0.19, tips: 1, traffic: 0.67, grade: [[1.09, 1.0, 0.8], 0.82, 0.022] }` and `{ id: '1980s', decade: 1980, tag: 'Neon and big hair', cpi: 0.37, tips: 1.1, traffic: 0.75, grade: [[1.05, 0.9, 1.14], 1.22, 0.004] }`.
3. Facade variety, freeway ramps.
   - Legacy businesses: music venues are built (see State). Other kinds of legacy business are not started; same order of work: Claude sources a list, the user corrects it.
  - Review list drafted 2026-12-27: `claude m4/GUBER-VENUES.md`, on the user's Mac, outside this repo because it holds house addresses. Built 2026-12-27 after the user said to move on; corrections and additions from the user go into `tools/venues.py`.
   - Also wanted: house and DIY show venues of past eras, starting with Monster House and Skylab. Skylab is in the game. Monster House and the other houses are researched in the review list, not in the game or this repo. The repo is public: ask the user before committing the address of a private home.
   - Also wanted, later: Pro Skater-style mini games inside the Dude Locker and Half Baked Brew venues.
   - Also wanted, later: a "2020 protest" bonus level: police kettling and pepper gassing protestors on the Statehouse lawn, then pushing them all the way up High Street to Kafe Kerouac. Kafe Kerouac is on the map now: 2250 N High St.
   - Also wanted, later (the user, 2026-12-27): vehicle choice. Built the same day, see State.
4. Before publishing: Overture's height data mixes OSM (ODbL), Esri Community Maps (CC BY 4.0), Microsoft and USGS; confirm the credit line covers them.

## Phones and music (2026-12-24)
- `src/touch.js`: on-screen buttons on touch screens (steer, gas, brake, drift, boost, reset, pause, music).
- `src/music.js`: on the radio box the card's songs play (Currency first, `.m4a` copies preferred); elsewhere silent. M toggles, `?mute` disables. This replaces the "no audio" notes above; there are still no engine or effect sounds.
- Checked: 38 tests; touch layout and the gas button in the in-app browser at 740x360. NOT checked: a real phone (speed above all), portrait, real sound through the box.
