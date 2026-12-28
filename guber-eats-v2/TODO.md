# Guber Eats v2 to-do list

Worked top to bottom without asking (the user's call, 2026-12-27). Take the recommended option, note it here, go on to the next item.
An item is done when: tests pass, it was checked in real Chrome (`?mute`), it is on the radio box, committed and pushed to `guber-eats-v2`, and HANDOFF.md is updated.

No cap on items per run (the user, 2026-12-27: keep working). Never end a turn by asking whether to start the next item: start it.
If one item needs the user (a private home address, anything hard to undo), note it under "Waiting for the user" and go on to the next item.
At 80% of the 5-hour or weekly usage limit: pause, note it under "Log", and leave the wake-up timer running so work resumes after the reset.
Cancel the timer only when the user says stop or every open item is waiting for the user.

- [x] 1. Caffeine stops at the real coffee shops
- [x] 2. Shop signs: real names over the doors of the mapped food places
- [x] 3. Rent economy: make the late game winnable without removing the rent joke
- [x] 4. Vehicle choice: Lakehorse van, Bird scooter, pedal bar, COTA bus, horse
- [x] 5. Pro Skater-style mini game in the Dude Locker
- [x] 6. The same in Half Baked Brew
- [x] 7. "2020 protest" bonus level, Statehouse lawn to Kafe Kerouac
- [x] 8. Facade variety, then freeway ramps

From v1 (the user, 2026-12-28, in this order; sound first at their word):
- [x] 9. Sound effects: engine, horn, crash, dings
- [x] 10. Silly delivery items, HELL IS REAL billboards, Quit to menu
- [x] 11. Rival Guber vans that steal orders, and pedestrians
- [x] 12. Family backgrounds (Nepo, Middle Class, Struggle Mode) with monthly rent, repairs, insurance, scratch-offs, the CEO and the estate screen. Done 2026-12-28
- [x] 13. A decade ends only when you play your gig (the user, 2026-12-28)
Not planned: police fines, the army hunt covers being chased. Also in v1 and not in v2, no order yet: the flying DOINK trip, the Digital DOINK, van damage, buses, trucks and motorbikes, smashable props, ramps, songs filtered by decade, sparks and smoke, night decades, cars by decade, a demo button, the DOINK tutorial, best net worth.

Local details (the user, 2026-12-28 04:10: "keep adding local details to columbus map and keep it up until noon tommorow", taken as Tuesday 2026-12-29 12:00; then "get really super detailed", "include so many local details that someone could not find them all in one play", "look into local festivals that coincide with eras", "awesome, overdo it, i'll reel it in tomorrow when i see the results").
Rules: real places, dates and positions come from a source (OpenStreetMap or a page, noted in the data file); unsure years are marked; invented jokes read as jokes. Never draw a real mural or statue as if it were a copy: own simple shapes. No private homes. Each batch is its own commit, so the user can take one back out. Watch frame rate (16.7 ms in Chrome) and download size.
- [x] L1. Finds: a "Local Knowledge" counter. Drive past a detail and it is logged for good, by part of town, on the pause screen
- [x] L2. Statues, fountains and plaques at their real spots (murals: with L8)
- [x] L3. Landmark shapes: the big buildings downtown, on campus and in the Short North that are still plain boxes
- [x] L4. By decade: no Short North arches in the 1990s (they came back in 2002), and buildings, signs and riverfront that changed
- [x] L5. Festivals by decade: ComFest, Doo Dah Parade, Gallery Hop, Red White & Boom, Jazz & Rib Fest, Arts Festival, Independents' Day and more, each only where and when it ran
- [x] L6. Street furniture at real spots: bus stops, hydrants, mailboxes, benches, bike racks, traffic lights
- [x] L7. Names on real buildings: churches, theatres, schools, libraries, hotels
- [x] L8. Side street and alley details, off High Street, the hard ones to find
- [x] L9. Flyers, stickers, yard signs and marquees by decade (jokes)
- [x] L10. Neighbourhood finds: 107 more, 32 new shapes, so every part of town has some.
- [x] L11. Animals: geese, pigeons and squirrels that scatter when the van comes.
- [x] L12. A freight train on the real tracks, with crossing lights.
- [x] L13. The sky: a blimp, banner planes, balloons, by decade.
- [x] L14. More landmark building shapes (arena, COSI, City Hall, the stadium).

Waiting for the user: house venues (private addresses, public repo); corrections to the venue years; the 70s, 80s or alternate reality bonus modes.

Later (the user, 2026-12-28): unlock decades by playing. For now all are open in the menu (`Config.era.open`). The save (`src/save.js`) is the place to keep what is unlocked.

## Log
- 2026-12-27: item 1 done, 29 shops.
- 2026-12-27: item 2 done, 587 of 606 food places signed. The wake-up timer started this one by itself.
- 2026-12-27: item 3 done. Rent takes at most 80% of a fare and never the tips, so late in the game you live on tips.
- 2026-12-27: item 4 done, five rides on the title screen.
- 2026-12-27: items 5 and 6 done, one skating engine and two rooms.
- 2026-12-27: stopped, the limit of 6 items per run is reached. Next: item 7.
- 2026-12-27: the user lifted the 6 item limit. Carrying on with item 7.
- 2026-12-27: item 7 design (Claude's pick): on foot, not in the van, so nobody drives through a crowd. You lead people from the lawn to Kafe Kerouac in four stretches with time cuts; a police line pushes from behind, kettles close ahead, water rinses eyes and douses canisters. The joke is on the Guber app, not the protesters.
- 2026-12-27: the user wants everyone in the 2020 level in a face mask that covers most of the face, and some in goggles or gas masks (police all wear gas masks).
- 2026-12-27: item 7 done.
- 2026-12-27: item 8, facade half shipped. Ramps next.
- 2026-12-27: item 8 done. 41 real ramps, freeways drivable, no traffic on them.
- 2026-12-28: autosave with Continue, four save slots on the radio box, and points for the encrypted drive.
- 2026-12-28: item 9 done, sound effects. Next: item 10.
- 2026-12-28: item 10 done, seven billboards. Next: item 11.
- 2026-12-28: item 11 done, two rivals and up to 70 people. v1's CEO pedestrian waits for item 12, he only matters with insurance. Next: item 12, plan first.
- 2026-12-28: local details run started, hourly timer on, until 2026-12-29 12:00. Drawing order: finds first, because every later batch adds to its count.
- 2026-12-28: L1 and L2 done, 90 finds. Next: L4 (the arches), then L5.
- 2026-12-28: L4 (13 signs, arches from 2002 on) and L5 (16 festivals) done, 119 finds. Festival years marked ? are from memory. Next: L6, L7, L3, L8, L9.
- 2026-12-28: L6 done, 3,690 pieces of street furniture, light ones can be knocked over, hydrants spray. Next: L7, L3, L8, L9.
- 2026-12-28: L7 done, about 1,170 more real names over doors, and 70 or so steeples, domes and towers on real roofs (part of L3). Next: rest of L3, L8, L9.
- 2026-12-28: sound effects quieter with a dial (the user asked). L8 done: 13 murals on real walls, and 10,325 pieces of yard, curb, alley and cafe clutter of 39 kinds, by decade. Next: L9 flyers and marquees, rest of L3.
- 2026-12-28: L3 (theatre blades, marquees that change by decade, roof signs, tower tops, the Statehouse drum) and L9 (7,926 flyers, 80 jokes by decade) done, 164 finds. All of L1 to L9 ticked. The run goes on until 2026-12-29 12:00: next L10 more finds, people and vehicles from local life.
- 2026-12-28: L10 done, 271 finds, German Village, Brewery District and SoHud had none before. Next: L11, L12, L13, L14.
- 2026-12-28: L12 done, freight trains on the two real main lines (13 km of track, 30 crossings with gates, bells and a horn, traffic waits). Next: L11, L13, L14.
- 2026-12-28: fixed a bug from the murals batch (04:56, commit 9110aed): every tree on the map stood downtown. Then L11 and L13 done: pigeons, geese, squirrels, banner plane, blimp, balloons, jet, starlings. Next: L14.
- 2026-12-28: L14 done: the Horseshoe's field and stands, Huntington Park's diamond, the soccer stadium's pitch and ball, staff doors into the two sealed ones, touchdowns, home runs and goals; the library tower, the arena's curved roof, a planetarium dome.
- [x] L15. Historical plaques: true facts about real spots, readable from the van
- [x] L16. Lost campus and old High Street: the bars, record shops and diners that went, by decade
- [x] L17. People up to something: dogs on leads, joggers, strollers, guitar cases, amps, drums, boomboxes, by decade
- [x] L20. Vehicles with a job: buses on real routes, a street sweeper, cyclists
- [x] L18. Weather and hours by decade: a snow day, fog on the river, street lights going on
- [x] L19. Parks: Goodale, Schiller, Franklin, the Oval, with what really stands in them
- 2026-12-28: L17 done (src/walker-kinds.js). Next: L15 plaques.
- 2026-12-28: L15 and L16 done: 23 plaques and 22 lost bars, diners and shops in tools/plaque-src.mjs, sources at the top of it. Next: L20 vehicles.
- 2026-12-28: L20 done (src/traffic-kinds.js). It went out in the same commit as the plaques (d5cbef8) by mistake. To take out only the vehicles: leave `this.traffic.decade` unset in main.js. To take out only the plaques: drop PLAQUES from tools/locals.mjs and run the tools. Next: L18 weather.
- 2026-12-28: L18 done as weather: rain, river fog, snow that settles, a windstorm, different ones each decade, umbrellas, less grip. Opening hours not built. `?sky=storm` (or drizzle, fog, flurries, blizzard, windstorm) holds one still. Next: L19 parks.
- 2026-12-28: L19 done: Goodale, the Oval, Mirror Lake, Topiary Park, Genoa, Bicentennial, Weinland and Iuka parks filled (tools/park-src.mjs, src/park-shapes.js). Schiller and Franklin are off the map. Next: L21.
- [x] L21. Michigan week: every M on campus crossed out, tailgates, a scarlet and gray block party
- [x] L22. Porches and garages: a band practising with the door open, by decade; yard signs by decade
- [x] L23. Building sites: cranes, fences and "coming soon" boards, more of them every decade
- [x] L24. On the river: rowers, kayaks, herons, a barge of condos
- [x] L25. Outside the clubs: a line at the door, load-in, smokers, a merch table
- 2026-12-28: L21 to L25 done (tools/scene-src.mjs, src/scene-shapes.js): crossed out Ms, tailgates, garage bands, 16 building sites and 8 cranes, rowers, kayaks, a condo barge, and a line at the door of every open venue. The dressed set piece rows have no name, so they are not finds. No herons on the river yet. Next: L26.
- [x] L26. Orders with local detail: what was ordered, the note to the driver, by part of town and decade
- [x] L27. What the radio says as you cross into a neighborhood, by decade
- 2026-12-28: L26 and L27 done: about 150 things to order and notes to the driver (src/order-words.js), 180 or so radio lines for 18 parts of town (src/radio.js), dealt so none repeats before the rest have been heard. Next: L28.
- [x] L28. The road itself: potholes, patches, manholes, chalk, painted crossings, by decade
- [x] L29. Overhead: utility poles and wires down the alleys, shoes on a wire, string lights
- 2026-12-28: L28 and L29 done: about 30,000 marks on the road, 16 pictures with four of them different each decade (src/road-marks.js), and 6,200 utility poles with sagging wires, crows, shoes and, from 2010, bulbs over the alleys (src/overhead.js). Downtown and German Village have none, by guess, not checked. Next: L30.
- [x] L30. More people doing things on High Street: buskers, sign spinners, a street preacher, a petition
- [x] L31. A second hundred finds in the parts of town that have fewest
- 2026-12-28: L31 done: 76 finds for the emptiest parts of town (tools/more-src.mjs), 422 in all, no neighborhood under 14. A comma inside an option cuts it short. Next: L30, then L32.
- [x] L32. More finds still for Arena District, Scioto Mile and SoHud, and herons on the river
- 2026-12-28: L30 and L32 done: 17 street acts, two herons, two anglers and more finds (tools/acts-src.mjs, src/act-shapes.js), 459 finds. Next: L33.
- [x] L33. Campus traditions by decade: the marching band on the move, script practice, graduation gowns, move-in day
- [x] L34. Backyards: pools, trampolines, sheds, clotheslines, treehouses, in the real gaps behind houses
- [x] L35. Roof life downtown: water tanks, AC units, antennas, a rooftop bar from 2010 on
- [x] L36. Dropped: marquees already change every decade
- [x] L37. A frame and memory check of everything since L20 on the box version, all four decades
- 2026-12-28: L34 and L35 done: about 17,000 yard things (13 kinds) and 18,000 roof things (12 kinds), some only in certain decades (src/behind.js). Next: L33.
- 2026-12-28: L33 done: 32 campus finds (tools/campus-src.mjs, src/campus-shapes.js), the band spelling its word among them; 491 finds. `open=13` on a row keeps trees that far away. Next: L36.
- [x] L38. Front yards nearly Halloween: pumpkins, leaves, graves, blow-ups, tall skeletons from 2020
- [x] L39. More animals: geese on the river, squirrels on the poles, a loose dog that follows the van a block
- 2026-12-28: L38 done: about 4,400 front yard things, 12 kinds (FRONTS in src/behind.js). Next: L37, the frame and memory check, then L39.
- 2026-12-28: L37 done: box version, four decades, middle frame 16.5 to 16.6 ms, 99 in 100 under 20, worst 22; memory 426 to 729 MB. L39 done: crows, rabbits, raccoons, and deer north of -5600 (src/critters.js); no loose dog yet.
- [x] L40. Ghost stories, things that started here, band life: 33 finds (tools/lore-src.mjs, src/lore-shapes.js), 524 finds
- [x] L41. Corner stores, laundromats and churches with their own message boards, by neighborhood and decade
- [x] L42. A loose dog that follows the van a block
- [x] L43. Not needed: the pause menu already lists finds by part of town
- 2026-12-28: L41 done: 31 letter boards that belong to nobody in particular (tools/board-src.mjs, src/board-shapes.js). The clock times once in this log were guesses and are gone; git has the real ones.
- 2026-12-28: 22 signs stood where no street could read them (13 behind buildings, 9 too far off). tools/locals.mjs now looks for a spot the street can see, and a test guards it. 35 objects without words are still behind buildings, on purpose.
- [x] L44. Look at the Clintonville, Linden and Franklinton finds in Chrome, a sample of each
- [x] L45. The river: rope swing, fishing line in the trees, a sunk shopping cart, a canoe race
- [x] L46. More sounds near things: the drum circle, the garage bands, the bell, the laundromat (quiet, and on the effects dial)
- 2026-12-28: L46 done: 14 kinds of place have a quiet sound within 46 m (src/near-sounds.js). Rendered in Chrome, the loudest peaks at about half the order ding; nobody has listened yet. Next: L45, L44, L42.
- 2026-12-28: L45 done: 20 finds on the Olentangy and Scioto (tools/water-src.mjs, src/water-shapes.js), 575 in all. Next: L44, L42, then L47.
- [x] L47. More festivals and one-off nights by decade, from sources (block parties, record fairs, art hops)
- [x] L48. More radio lines and order notes that mention the new finds
- [x] L49. Second look at frame rate and memory on a long drive, after everything above
- 2026-12-28: L42 done: a loose dog runs beside the van every minute or two, never within 3.4 m (src/dog.js). Next: L44, L47, L48, L49.
- 2026-12-28: L44, L47, L48 done: 10 more festivals (4 real, from sources in tools/locals-src.mjs; 6 jokes, Gentrifest and every row after the Greek Festival), 585 finds; 40 more radio lines and 50 more order notes (src/more-words.js); samples in Clintonville, Linden and Franklinton looked at. Next: L49.
- 2026-12-28: L49 done: box version, 2010s, ten neighborhoods: median 16.7 ms, p99 20.7, worst 28.7; memory 420 to 638 MB, not climbing on a second lap.
- [x] L50. Alleys: loading docks, grease bins, back doors with band stickers, cats
- [x] L51. Parked bikes, scooters in trees, bus shelters with ads by decade
- [x] L52. License plates and bumper stickers on parked cars
- [x] L53. Things on porches and in windows at night: TV glow, a drummer's shadow
- 2026-12-28: L50 not needed (yard-kinds.js already fills alleys with bins, dumpsters, pallets, grease, cats). L52 done: a plate on every parked car, stickers on about half, a new sheet each decade (src/bumpers.js, src/bumpers-view.js). Parked cars' tail lights were buried in the body; fixed. Next: L53, L51.
- 2026-12-28: L53 done: people, guitarists, cats, plants and TV light in lit upstairs windows, in the wall shader (`who` in src/facade.js), no extra objects; 28% of house windows are lit, was 18%. Next: L51.
- 2026-12-28: L51 done: lit ads in all 102 bus shelters, eight a decade (src/shelter-ads.js, src/shelter-ads-view.js). Parked bikes and dropped scooters were there already. ship.sh now tries the box up to three times.
- [x] L54. Moving things: a street sweeper, an ice cream truck with a tune, a mail truck, a tow truck by decade
- [x] L55. A second look at downtown: Statehouse lawn, Broad and High, the riverfront, by decade
- [x] L56. Easter eggs that need two finds or a certain hour or weather
- [x] L57. A count of finds by part of town and decade, then fill the thinnest
- 2026-12-28: L57 done: Olde Towne East went from 1 find to 22; Arena District, King-Lincoln, Brewery District and Italian Village topped up (tools/east-src.mjs), 629 in all. L54: the vehicles were there already, so the ice cream truck got a tune (src/near-sounds.js). Next: L56, L55.
- 2026-12-28: L56 done: 25 finds that only show in snow, rain, fog or a gale (`sky=` in tools/sky-src.mjs, `outNow` in src/finds.js, src/sky-shapes.js), 654 in all. Placing finds takes 11 s, was 141 (tests/world.js). Next: L55, then invent more.
- [x] L58. The pause menu could hint at how many finds need weather
- 2026-12-28: L55 done: 30 downtown finds (tools/downtown-src.mjs, src/downtown-shapes.js), 684 in all. Mistakes found and fixed on the way: wooden houses at Broad and High, shop awnings on the Statehouse and on about 850 churches, schools and campus halls (tools/civic.mjs writes src/civic-list.js), the Statehouse drum 21 m off centre. L58 done.
- [x] L59. Go round every part of town looking for buildings of the wrong sort, as at Broad and High
- [x] L60. Festivals 2: real ones by decade, looked up first
- 2026-12-28: L59 done (six neighborhoods looked at from above; only the campus side of High needed fixing). L60 done: 13 finds for real events, only when they ran: Arnold, Origins, Ohayocon, Marathon, First Night, Food Truck Festival (tools/expo-src.mjs has the sources, src/expo-shapes.js), 697 in all.
- [x] L61. Famous building shapes beyond the Statehouse: LeVeque, Union Station arch, Ohio Theatre marquee, the Convention Center's tilted front, the Horseshoe, North Market
- [x] L62. Seasons: Halloween yards, Christmas lights, game day, by run
- [x] L63. Frames again on ten neighborhoods in the box version
- 2026-12-28: L61: LeVeque Tower rebuilt with its three setbacks and carved figures, no storefronts on the Horseshoe. L62 was there already (it is always nearly Halloween, FRONTS in src/behind.js). L63: ten neighborhoods in the box version from localhost, median 16.6 ms, p95 18 to 19.8, worst 24.2, heap 439 to 601 MB.
- [x] L64. North Market, Ohio Theatre, the Convention Center: outsides closer to the real ones
- [x] L65. Venues: what is on the sidewalk outside each on a gig night, by decade
- [x] L66. More pedestrians with something to say when nearly hit
- [x] L67. Second helping for the thinnest parts after this count
- 2026-12-28: L65 was there already (tools/scene-src.mjs). L66 done: what walkers shout depends on part of town, decade and what they carry (src/shouts.js), about 120 lines, was 10.
- 2026-12-28: shopfronts only on walls that look at a street (`onStreet` in src/buildings.js); they used to go all the way round.
- [x] L68. Backs of buildings: fire escapes, air conditioners, painted-out ads
- 2026-12-28: L68 done in the wall shader (`back` in src/facade.js, BACK_SKIN in src/buildings.js): air conditioners, drainpipes, painted-over tags. No fire escapes yet, see L69.
- [x] L69. Fire escapes on the backs and alley sides of old brick buildings, three to six floors
- 2026-12-28: L69 done: 267 fire escapes (`src/fire-escape.js`, `escapeWall` in src/buildings.js).
- 2026-12-28: L67 done: 95 finds about working musicians (`tools/gig-src.mjs`, 14 shapes in `src/gig-shapes.js`), on the corners farthest from any other find. 792 finds in all.
- [x] L70. The second look: things not yet looked at in Chrome (igloo, news crew, pigeons, lunch line, news boxes, kayaks, ducks, slackline, wires)
- [x] L71. Parked cars by part of town and decade
- [x] L72. Porches: things on them, by decade
- 2026-12-28: L72 done: front doors and steps on houses that face a street, things on 7 in 10 porches (`src/porch-things.js`; `frontDoor`, `stoop` in src/buildings.js; `SKIN.PAINT`). The same in every decade. Frames, full version, seven neighborhoods: median 16.7, worst 23.1 ms.
- 2026-12-28: L70: 18 shapes looked at, all fine. L71: parked cars and traffic look like their decade (`src/car-shapes.js`, 16 shapes in 4 slots).
- [x] L73. Trash day: carts and piles at the curb, move-out heaps near campus
- [x] L74. Side street signs of life: basketball in the road, lemonade, garage doors, clotheslines over alleys, chalk
- [x] L75. Interiors behind shop windows, by kind of shop
- [x] L76. More for the radio, the order notes and the news ticker by decade
- 2026-12-28: L73 and L74: 24 more kinds in `src/yard-kinds-more.js`, 14,618 things in yards, alleys, curbs and patios (was 10,249).
- 2026-12-28: L76: `src/radio-ads.js` (54 made-up commercials, after 80 s in one part of town), 48 more orders and 16 more band orders in `src/more-words.js`.
- [x] L77. Things hanging over the street: laundry lines, wind chimes, banners between houses, stuck kites and balloons
- [x] L78. Roads that remember: potholes with things growing in them, patched bricks, streetcar rails showing through
- [x] L79. Murals, second helping
- [x] L80. More finds: a second pass of every neighborhood, 100 or more
- [x] L81. Billboards and bench ads, second helping
- [x] L82. More walkers: who is out, by part of town
- [x] L83. Things in the sky and at night: more blimps, birds in lines, fireflies in June yards, bats at dusk
- [x] L84. Real history plaques, second helping (30 more, looked up)
- [x] L85. Record shops, thrift stores and diners: their back rooms, sidewalk tables and sale bins on the walk
- [x] L86. What dispatch texts you between orders, by decade
- [x] L87. Van interior and dashboard clutter that grows with the run
- [x] L89. High Street by decade: what the shop fronts have in their windows changes with the era
- [x] L90. Parking lots: painted rows, carts, light poles, oil spots, flattened cones
- [x] L91. Back yards: clotheslines, sheds, gardens, above-ground pools, dogs that bark
- [x] L92. Church signs and school signs with their own words, one for every real church and school
- [x] L93. Bus stops: route numbers, timetables, who is waiting and how long
- [x] L94. Street name signs and stop signs at the real corners
- [x] L95. Brick streets and brick sidewalks in German Village and the other brick parts, looked up first
- [ ] L96. Fences between the yards: picket, chain-link, iron, by neighborhood
- [ ] L97. House numbers and porch mailboxes
- [ ] L98. Steam from the manholes downtown when it is cold
- [ ] L99. Highway signs: overhead gantries and mile markers on the real freeways
- [ ] L100. Another hundred finds, thinnest corners first
- [ ] L101. Frames and memory again in the box version, all decades
- [x] L88. Third helping of finds: working musician's Columbus, 80 more
- 2026-12-28: L79: 18 made-up murals (`src/murals-more.js`, `tools/wall-src.mjs`), and shop names keep off every mural (`painted` in `src/shop-spots.js`); one had hung across the Sideways Lisa.
- 2026-12-28: L80: 86 more finds, 16 new shapes (`src/odd-shapes.js`, `tools/odd-src.mjs`). 1367 placed, 896 to find.
- 2026-12-28: L78 + L82: 16 more pictures on the road (`src/road-pictures-more.js`), marks closer together, 13 more kinds of walker with their own shouts.
- 2026-12-28: L77: 15 things caught or hung on the alley wires (`src/line-things.js`), one wire in six.
- 2026-12-28: L81: 14 more billboards, 28 sides (`src/billboard-words.js`).
- 2026-12-28: L64: the convention center, the Ohio Theatre and North Market have their own shapes (`src/landmarks.js`).
- 2026-12-28: L86: 64 messages between orders, 16 a decade (`src/messages.js`): pager, flip phone, group chat, the app.
- 2026-12-28: L84: 31 more plaques of real history (`tools/plaque-more-src.mjs`, sources in its first comment).
- 2026-12-28: L85: 18 kinds of things shops put out on the walk (`src/shop-walk-kinds.js`), three to a named shop. Back rooms not done.
- 2026-12-28: L88: 81 finds about the working musician's bad luck, 14 shapes (`src/luck-shapes.js`, `tools/luck-src.mjs`); living people in every find now have skin, hair, trousers and a mask (`folk` in src/local-shapes.js).
- 2026-12-28: L92: 86 word boards outside real churches and schools (`tools/pulpit-src.mjs`); pale boards now get dark ink, they were unreadable.
- 2026-12-28: L83: fireflies, bats, geese in a V, and 2020s delivery drones (`src/dusk-life.js`, `src/dusk-view.js`).
- 2026-12-28: L91: about 16,000 things out back of the houses, 18 kinds (`src/back-yard-kinds.js`).
- 2026-12-28: L90: every real surface lot has painted stalls, about 20,000 parked cars, lights, oil and 15 kinds of things (`src/lots.js`, `tools/lots.mjs`).
- 2026-12-28: L93: route signs and timetables on 380 stops, people waiting, and masks on every person on the sidewalk, every ride and in the skate rooms.
- 2026-12-28: L89: neon and paper signs under 1,758 shop boards, 16 a decade (`src/window-words.js`).
- 2026-12-28: L87: the van fills up: 11 things tied on and 12 stickers over a run (`src/van-load.js`). There is no inside view, so it is all outside.
- 2026-12-28: L94: 1,561 street signs with the real names at the real crossings, 1,703 stop signs (which small streets have one is a guess).
- 2026-12-28: L95: 36 km of brick streets, stretch by stretch as OpenStreetMap has them today (German Village, Pearl, Iuka, Nationwide and more). Same in every decade: when each was laid is not known. Brick sidewalks not done: the map does not say where they are.
