# Guber Eats v2 handoff (Columbus, Ohio)

Separate desktop version of Guber Eats: real Columbus streets and buildings, Ruhrside-style sunset (https://ruhrside.com). v1 (`../guber-eats/`) is untouched. Plan, findings and the user's gentrification design: `../guber-eats/HANDOFF.md`, last two sections.

Run: the `guber-eats` launch.json entry (port 8778), open `/guber-eats-v2/`. `?go` skips the title, `?q=0..3` pins quality. Silent: no audio yet. Tests: `npm test`. Console handle `GuberV2`: `look(x, z, heading)` moves the van, `free = [[camera],[target]]` pins the camera, `pilot = (car, dt) => input` drives it. `?demo` lets the demo driver work the shift.

## State (2026-12-24): drive, traffic and orders. Not on the box or the live site
- Map: 3 x 4.4 km, 6,921 buildings, 353 named streets, 9,089 trees (3,918 real, rest filled in parks and along kerbs), Scioto with mirror reflections, bridges, parked cars, Short North arches. LeVeque Tower and the Statehouse have own shapes (`SPECIAL` in buildings.js).
- Heights: 5,375 Overture, 655 OSM levels, 10 OSM height, 6 typed in by hand from memory (`LANDMARKS` in bake.py, unchecked), 875 estimated.
- Traffic: 110 cars within 430 m, in the painted lanes, obeying one-way streets. Junctions let one direction go for up to 7 s, then the longest waiter; there are no visible signals. Rammed cars slide, spin and recover.
- Orders: 249 of the 269 mapped places are used (20 are over 60 m from a road or by the map edge). Four pickups are open near the van, least-used places first. Drop-offs are real streets with their real cross street; customer first names are invented.
- Pay (`Config.order`): $14 + $0.06/m, up to 60% more for speed, tips from near misses ($2) and drifts ($5) that grow with a streak. A hard crash spills 25% of the tip and ends the streak. Late means no pay. No damage, running costs, saving or end of shift yet.
- Clock: route at 11.5 m/s plus 16 s, using the route the arrow gives, so a driver who never overtakes usually just makes it.
- Facades are invented per building type, not real photos. No shop signs, people or sound.
- Simplified: the city is flat; every freeway is sunk in a cut and cannot be driven; rail lines are baked but not drawn; van passes through trees and lamps. Streets that cross on a bridge in reality cross at the same level here but are not joined, so routes never turn there.

## Files
`tools/bake.py` raw map to `data/columbus.json` (2.9 MB, 1 MB gzipped). `src/`: atmosphere (sun, sky, haze), facade (wall shader), ground, buildings, water, props, postfx, city-query (collision and street lookup), driving and van (from v1), main.
Gameplay, no rendering so all testable in Node: roads (lanes, routes), traffic, orders, autopilot. Their drawing: traffic-view (cars, beacons) and hud.
Each building has a `block` id (500 blocks) and its own vertex range (`mesh.userData.ranges`), ready for one-at-a-time replacement. A wall hit's `building` is in `collide()`'s hits but not yet in the `impact` event.

## Rebake
Raw files are NOT kept in the project. Overpass, bbox 39.944,-83.020,39.986,-82.984, `out body geom`: roads2.json (way[highway], way[railway=rail]), bld2.json (way[building]), misc2.json (water, parks, grass, parking, building:part, building relations), salvage.json (natural=tree and food nodes). Overture: `overturemaps download --type=building -f geojson`, saved as overture.geojson. Overpass truncates or refuses big queries: split them, and check each file parses.

## Checked
- `npm test`, 24 tests: 300 random full-throttle drives (86 km) with 0 ending in a building, over a drop or NaN; 10 minutes of traffic with 0 cars in walls and none giving up; lanes, routes, pay, ramming, R from 400 random spots.
- Demo driver, 11 simulated 15 minute shifts with different seeds: 105 delivered, 4 late. `tests/shift.js` runs one shift for any seed.
- Real Chrome, 1920x1080, M4, top quality, with traffic: 16.7 ms median, p99 about 21 ms; traffic costs 0.7 ms a frame. The in-app preview pane is about 7x slower: do not judge speed there.
- By script in Chrome: pickup, delivery, lateness, drift tip, ramming, pause, resume.
## Not checked
Feel by hand, whether pay and clock are fun, a gamepad, Safari/Firefox, weaker machines, phones (no touch controls).

## Traps
- A wall skin on a flat face has zero height and divides to NaN, which bloom spreads as a cyan flare. Flat faces use `SKIN.ROOF` or later.
- The mirror pass reuses the last shadow map, so it must not run before the first one exists.

- Junction state lives on the graph's nodes, so a new `Traffic` on the same graph must clear it (its constructor does).
- Match a road to the van with its heading (`locate(x, z, h)`): without it the route flips at crossings that are not joined and sends you round the block.

## Next
1. Gentrification needs numbers from the user: rent step, tip and order boost per finished block, smallest block that counts.
2. Gentrification: crash during a DOINK swaps that building for a dazzle highrise, cost of living up each time, full block means better tips and more orders.
3. Eras, DOINKS, Bernstain files, music. Then facade variety, signs, freeway ramps.
4. Before publishing: Overture's height data mixes OSM (ODbL), Esri Community Maps (CC BY 4.0), Microsoft and USGS; confirm the credit line covers them.
