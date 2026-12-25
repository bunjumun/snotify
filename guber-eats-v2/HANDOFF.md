# Guber Eats v2 handoff (Columbus, Ohio)

Separate desktop version of Guber Eats: real Columbus streets and buildings, Ruhrside-style sunset (https://ruhrside.com). v1 (`../guber-eats/`) is untouched. Plan, findings and the user's gentrification design: `../guber-eats/HANDOFF.md`, last two sections.

Run: the `guber-eats` launch.json entry (port 8778), open `/guber-eats-v2/`. `?go` skips the title, `?q=0..3` pins quality. Silent: no audio yet. Tests: `npm test`. Console handle `GuberV2`: `look(x, z, heading)` moves the van, `free = [[camera],[target]]` pins the camera, `pilot = (car, dt) => input` drives it. `?demo` lets the demo driver work the shift.

## State (2026-12-24): drive, traffic, orders, DOINKs, gentrification, eras and Bernstain files. On the radio box only: the user does not want it on the website
- Map: 3 x 4.4 km, 6,921 buildings, 353 named streets, 9,089 trees (3,918 real, rest filled in parks and along kerbs), Scioto with mirror reflections, bridges, parked cars, Short North arches. LeVeque Tower and the Statehouse have own shapes (`SPECIAL` in buildings.js).
- Heights: 5,375 Overture, 655 OSM levels, 10 OSM height, 6 typed in by hand from memory (`LANDMARKS` in bake.py, unchecked), 875 estimated.
- Traffic: 110 cars within 430 m, in the painted lanes, obeying one-way streets. Junctions let one direction go for up to 7 s, then the longest waiter; there are no visible signals. Rammed cars slide, spin and recover.
- Orders: 249 of the 269 mapped places are used (20 are over 60 m from a road or by the map edge). Four pickups are open near the van, least-used places first. Drop-offs are real streets with their real cross street; customer first names are invented.
- Pay (`Config.order`): $14 + $0.06/m, up to 60% more for speed, tips from near misses ($2) and drifts ($5) that grow with a streak. A hard crash spills 25% of the tip and ends the streak. Late means no pay. No damage, running costs, saving or end of shift yet.
- Clock: route at 11.5 m/s plus 16 s, using the route the arrow gives, so a driver who never overtakes usually just makes it.
- DOINKs (`Config.doink`): about 68 giant lit joints on street corners, at least 280 m apart. They light only when the stash is full (see Baggies). Drive into a lit one for a 14 s trip, which spends the stash; that DOINK is burnt down for 45 s. Nothing spills during a trip. Simpler than v1: no flying.
- Baggies (`src/baggies.js`, drawn by `baggies-view.js`, `Config.baggie`): 336 in the traffic lanes, worth 1/8, 1/4 or 1/2 from a shuffled deck; eight eighths fill the stash. A bag returns after 60 s. None are shown or collected during a trip or with a full stash. In three demo shifts the driver, ignoring them, filled 2 to 4 stashes in 15 minutes, about one per three deliveries.
- Gentrification (`Config.gentrify`, the user's go-ahead 2026-12-24): a building hit at over 3 m/s during a trip becomes a dazzle apartment tower on the same footprint, for good. Rent +$5 per delivery each. A finished block pays a one-off Guber Eats bonus of $25 per building replaced on it (the user asked for the bonus 2026-12-24; the amount is Claude's pick, `blockPay`), plus +25% tips and one more open order; only blocks of 3 or more buildings give that (369 can be finished). Smaller blocks still raise rent. Landmarks can be replaced too. 10 buildings are walled in and do not hold their block back (`sealed` in the map).
- Eras (`src/eras.js`, `Run`): 1970s to 2020s, six deliveries each (`Config.era.quota`), as in v1. Each sets a wage (v1's curve, 0.40 of today's prices in the 1970s up to 1.00) that scales fares, tips, rent and block bonuses, plus v1's tip and traffic figures and a colour grade in postfx (skipped at the lowest quality, which has no postfx; the 1990s, 2000s and 2010s look alike). After the last era the run is won and driving goes on. Claude's defaults, not the user's word: towers, rent and the wallet CARRY OVER between eras. Cars, van, buildings, shops and music do not change by era.
- Bernstain files (`Config.file`, a second `Stash`): about 64 folders in the lanes, worth 1/4 or 1/2. A whole file starts the hunt (`src/hunt.js`, `Config.hunt`): 4 army trucks, and a whistle at Broad and High that skips to the next era. A DOINK shakes the trucks off and leaves the whistle standing. Staying within 10 m of one spot for 4 s with a truck near = caught: the file, the stash and the current order are lost (v1 killed the van; v2 has no death). No police, unlike v1.
- ECONOMY, unsettled: demo shifts average about $73 a delivery, so about 15 towers make a typical delivery lose money, and the wallet can go below zero. The median block has 9 buildings: $45 rent a delivery against a $225 bonus, so the bonus covers that block's rent for 5 deliveries. Nothing resets rent; a reload starts over.
- Facades are invented per building type, not real photos. No shop signs, people or sound.
- Simplified: the city is flat; every freeway is sunk in a cut and cannot be driven; rail lines are baked but not drawn; van passes through trees and lamps. Streets that cross on a bridge in reality cross at the same level here but are not joined, so routes never turn there.

## Files
`tools/bake.py` raw map to `data/columbus.json` (2.9 MB, 1 MB gzipped). `src/`: atmosphere (sun, sky, haze), facade (wall shader), ground, buildings, water, props, postfx, city-query (collision and street lookup), driving and van (from v1), main.
Gameplay, no rendering so all testable in Node: roads (lanes, routes), traffic, orders, autopilot, doinks, gentrify (rent, blocks, bonuses). Their drawing: traffic-view (cars, beacons), gentrify-view (tower swap, dust, DOINKs) and hud.
Each building has a `block` id (500 blocks) and its own vertex range (`mesh.userData.ranges`), which gentrify-view collapses when the building goes. The `impact` event names the building hit. `b.h` is the live height: collision reads it, not the wall's own.

## Rebake
After `bake.py`, always run `tools/reach.py data/columbus.json` (needs shapely): it adds `sealed`, and without it a few blocks can never be finished.
Raw files are NOT kept in the project. Overpass, bbox 39.944,-83.020,39.986,-82.984, `out body geom`: roads2.json (way[highway], way[railway=rail]), bld2.json (way[building]), misc2.json (water, parks, grass, parking, building:part, building relations), salvage.json (natural=tree and food nodes). Overture: `overturemaps download --type=building -f geojson`, saved as overture.geojson. Overpass truncates or refuses big queries: split them, and check each file parses.

## Checked
- `npm test`, 52 tests: 300 random full-throttle drives (86 km) with 0 ending in a building, over a drop or NaN; 10 minutes of traffic with 0 cars in walls and none giving up; lanes, routes, pay, ramming, R from 400 random spots.
- Demo driver, 11 simulated 15 minute shifts with different seeds: 105 delivered, 4 late. `tests/shift.js` runs one shift for any seed.
- Real Chrome, 1920x1080, M4, top quality, with traffic: 16.7 ms median, p99 about 21 ms; traffic costs 0.7 ms a frame. The in-app preview pane is about 7x slower: do not judge speed there.
- Gentrification in Chrome: a DOINK, a driven hit that swapped the right building, and a finished block of 8 (the other 7 swapped by script). With 409 towers: 16.6 ms median, p99 22 ms.
- Hunt: a stopped van is caught in 24 of 24 runs, in 12 to 22 s; a demo driver reached the whistle in 16 of 16. Chrome with 4 trucks: 16.7 ms median, p99 17.5 ms.
- By script in Chrome: pickup, delivery, lateness, drift tip, ramming, pause, resume.
## Not checked
Feel by hand, whether pay and clock are fun, a gamepad, Safari/Firefox, weaker machines, phones (no touch controls).

## Traps
- A wall skin on a flat face has zero height and divides to NaN, which bloom spreads as a cyan flare. Flat faces use `SKIN.ROOF` or later.
- The mirror pass reuses the last shadow map, so it must not run before the first one exists.

- Junction state lives on the graph's nodes, so a new `Traffic` on the same graph must clear it (its constructor does).
- Trucks must fall back after a ram and queue behind each other. Otherwise they bulldoze a stopped van along at 24 m/s and it is never caught.
- Match a road to the van with its heading (`locate(x, z, h)`): without it the route flips at crossings that are not joined and sends you round the block.

## Next
1. Settle the rent economy (see State) after the user has played it.
2. Confirm with the user that towers and rent carry across eras (built that way).
3. Facade variety, shop signs, freeway ramps.
   - The user wants, later: legacy businesses, mainly music venues, at their real addresses in the eras they were open. Claude can draft the better-known ones; addresses and years must be checked against sources, and the user fills in the small ones. Campus venues (Newport/Agora, Bernie's, Stache's) lie north of the map.
     Order of work: Claude sources a list (address, open and close years, source for each, uncertain ones marked); the user reviews it and adds what is missing; only then is it built.
   - Also wanted: house and DIY show venues of past eras, starting with Monster House and Skylab. Nothing about either is checked yet. The repo is public: ask the user before committing the address of a private home.
   - Also wanted, later: Pro Skater-style mini games inside the Dude Locker and Half Baked Brew venues.
   - Also wanted, later: a "2020 protest" bonus level: police kettling and pepper gassing protestors on the Statehouse lawn, then pushing them all the way up High Street to Kafe Kerouac. Kafe Kerouac is probably north of the map (from memory, unchecked), so this and the campus venues need the map extended north.
   - Also wanted, later: coffee shops such as Cafe Brioso and Kafe Kerouac as stops where the driver gets a caffeine boost. Cafe Brioso is already a pickup in the map data; Kafe Kerouac is not.
   - MAP: the user wants it extended north to North Broadway at least. It now stops at latitude 39.986. This comes before the campus venues, Kafe Kerouac and the protest level. North Broadway is at about 40.03 (from memory, check it), so the map would be roughly twice as long: expect a bigger map file and longer load, and recheck frame time, phones and the radio box.
4. Before publishing: Overture's height data mixes OSM (ODbL), Esri Community Maps (CC BY 4.0), Microsoft and USGS; confirm the credit line covers them.

## Phones and music (2026-12-24)
- `src/touch.js`: on-screen buttons on touch screens (steer, gas, brake, drift, boost, reset, pause, music).
- `src/music.js`: on the radio box the card's songs play (Currency first, `.m4a` copies preferred); elsewhere silent. M toggles, `?mute` disables. This replaces the "no audio" notes above; there are still no engine or effect sounds.
- Checked: 38 tests; touch layout and the gas button in the in-app browser at 740x360. NOT checked: a real phone (speed above all), portrait, real sound through the box.
