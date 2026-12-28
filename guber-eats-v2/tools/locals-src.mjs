/* The local details, by hand. tools/locals.mjs moves each to where it can stand and be reached, and writes src/local-list.js.
   Columns: kind | name (none = scenery, not a find) | x | z | years ("from to", empty = always, ? = years not certain) | line shown when found | options.
   Positions are OpenStreetMap's (c) contributors, read 2026-12-28, unless a line says otherwise.
   By hand: the Santa Maria (Battelle Riverfront Park, 1991 to August 2014, 98 ft: Wikipedia, WOSU) and Columbus at City Hall (its south front; it came down in July 2020, so it stands through the 2010s).
   Options: near = metres at which it counts as found, h0 = heading, afloat = stands in the river, y = height of its foot, the rest belongs to the shape. */
export const ROWS = `
flex|Arnold Schwarzenegger Statue|-136|-1089|2014 -|He has been flexing at the Convention Center since before your last raise|
gavel|Hammer of Justice|-132|309|2008 -|A gavel the size of a bus. Your lease is still binding|
arch|Union Station Arch|-573|-652|1999 -|All that is left of the station front. It had to move across town, like everybody|
head|As We Are|-151|-1262|2017 -|A giant head that shows anybody's face. Tonight it is showing yours, and you look tired|
stag|Scioto Lounge Stag|-378|536|2014 -|A bronze deer looking at the skyline. He remembers when it was cheap|
cannon|Northeast Cannon|186|39||Statehouse cannon 1 of 4. Pointed at Broad Street traffic, correctly|
cannon|Northwest Cannon|62|52||Statehouse cannon 2 of 4. Free parking has been defended|
cannon|Southeast Cannon|204|159||Statehouse cannon 3 of 4. Load in is around back|
cannon|Southwest Cannon|83|184||Statehouse cannon 4 of 4. That is the set|
statue|William McKinley Statue|46|121||Governor, then President, then a place to meet before the show|plinth=2.6
statue|These Are My Jewels|80|55||A bronze mother showing off seven Ohio sons|n=7,plinth=2.4
statue|Spirit of '98|102|141||A soldier in bronze, still waiting for the light at Broad and High|
statue|Ohio World War Memorial|93|86||The Doughboy. Kids have climbed him for generations|
statue|Peace|123|22||An angel with an olive branch, facing Broad Street at rush hour|wings=1
statue|Christopher Columbus Discovery Monument|101|175||The one on the Statehouse grounds. The one at City Hall came down in 2020|
wall|Ohio Holocaust and Liberators Memorial|114|200|2014 -|Take a minute here|
stone|Lest We Forget|164|43||A memorial on the Statehouse lawn|
plaque|The Underground Railroad|221|4||Columbus was a stop on the way north. Real history, on a post|
plaque|The State House|53|209||It took 22 years to build. So did your album|
artsign|CCAD's ART Sign|904|-341|2001 -|Ten stories of ART, because rent on the word MUSIC was too high|
figure|Our Single Garment of Destiny|927|-153|?2021 -|A figure that thins out as you drive past it|
bust|Lincoln Goodale|-411|-1361||He gave the city this park. ComFest gave it a drum circle|
ring|The Makers Monument|-281|-1851|?2018 -|For everybody who made the neighborhood worth pricing them out of|
star|Sun|-1086|-4619||The solar system starts here, on 18th Avenue. The planets are down the walk|r=1.5,c=ffb52e
star|Mercury|-1101|-4620||Closest to the Sun, no atmosphere. Like the merch table by the door|r=0.35,c=9a8f86
star|Venus|-1113|-4621||900 degrees and no air conditioning. You have played that basement|r=0.6,c=e0b36a
star|Earth|-1121|-4621||Mostly harmless. Mostly condos|r=0.62,c=3f7fc4
star|Mars|-1138|-4622||Cheaper than the Short North, for now|r=0.45,c=c4532e
star|Jupiter|-1261|-4631||So big it has its own booking agent|r=1.25,c=c99a6b
star|Saturn|-1394|-4639||Comes with a ring. Deposit not included|r=1.05,c=d9bd82,ring=1
star|Uranus|-1722|-4642||All the way out here. Neptune is not on our map. We looked|r=0.8,c=8fd0d6
digit||-1338|-4428|2004 -||d=0
digit|Garden of Constants|-1342|-4449|2004 -|A lawn full of giant numbers. None of them is your bank balance|d=1
digit||-1342|-4454|2004 -||d=2
digit||-1340|-4457|2004 -||d=3
digit||-1327|-4448|2004 -||d=4
digit||-1339|-4460|2004 -||d=5
digit||-1332|-4438|2004 -||d=6
digit||-1341|-4464|2004 -||d=7
digit||-1338|-4443|2004 -||d=8
digit||-1324|-4436|2004 -||d=9
mounds|Groundswell|-759|-4195|1993 -|Hills of broken glass by Maya Lin. Do not do a donut on it|
slab|Modern Head|-1032|-4427||A Lichtenstein outside the engineers' windows|c=2f5fb0
beam|Gnomon|-701|-3817||Points at the time. The time is load in|c=8a4b32
wave|Breaker|-1942|-5981|1982 -|A big wave on the river bank at Dodridge. Paddle accordingly|c=e6b422
beam|Steel Connection|-1280|-4567||A teaching sculpture. Every way two beams can meet, bolted into one|c=b8433a
beam|Totem|-407|-4507||Tall, on Indianola, minding its business|c=6b4a34
pavilion|Penultimate Curving Pavilion|-1251|-3882||Glass by Dan Graham. You can see yourself being late|
slab|Petit Five|-818|-4048||Bright boxes you can sit on, between classes you skipped|c=e2574c
slab|Color Block|-787|-4222||A block. It is colored. Art school was worth it|c=e8b23a
slab|Color Block No. 2|-765|-4176||The sequel. Critics preferred the first one|c=3a8fb7
column|Columns|-1422|-4591||Columns that hold up nothing at all, like your drummer|
statue|William Oxley Thompson Statue|-1131|-4121||He has watched the Oval since the thirties and seen every frisbee|plinth=2.2
coach|Woody Hayes|-1400|-4907||Three yards and a cloud of dust|
player|Archie Griffin|-1598|-4515||Two Heismans. You have two unpaid invoices|
stone|Celebration for a Champion|-1601|-4575||For Jesse Owens, who trained in this town|
statue|Dr. Samuel Mitchel Smith and Sons Memorial Fountain|-1652|-3680||A doctor on a fountain by the hospital|plinth=2.4
statue|Dr. Willoughby Dayton Miller|-1305|-3748||A statue of a dentist. Yes, floss|plinth=1.8
sundial|Sundial|-1199|-4177||Accurate, unless you are in the band|
plaque|Site of Ohio Field|-716|-4489||Football was played here before the Horseshoe opened in 1922|
rock|Alpha Zeta Rock|-1265|-4044||A rock with a plaque. Campus has a lot of these|
rock|Bucket and Dipper Rock|-1176|-3992||Another rock. There is a society for it|
rock|Five Brothers Rock|-969|-4124||A rock with five brothers. Not a band, we asked|
rock|Latitude Stone|-1213|-4199||It says exactly where it is. Be like the Latitude Stone|
plaque|Orton Hall|-974|-4030||The bells above were cast in E flat, and they do not take requests|
plaque|Old Ohio Union|-908|-3851||The union before the union|
plaque|Roy J. Plunkett|-942|-4446||He found Teflon by accident. Nothing sticks to him|
plaque|Vietnam War Memorial|-1158|-4034||On the edge of the Oval|
plaque|World War 1 Memorial|-1104|-4230||The trees around it were planted for students who did not come back|
plaque|NPHC Plaza|-942|-3897|?2020 -|A plaza for the Divine Nine, one marker each|
plaque|The Underground Railroad on University Land|-761|-3973||The route ran through here before there was a university|
plaque|First Streamflow Measurement in Ohio|-1917|-3151||Somebody measured the river here first. Now there is a sign about it|
plaque|The Dodridge Street Bridge|-1283|-5994|2012 -|The bridge has a plaque. You have a parking ticket|
buttercow|The Butter Cow|648|-3950||Two thousand pounds of butter. She only works two weeks a year and she is still ahead of you|
bear|Smokey Bear|1035|-3645||Fourteen feet tall at the State Fair, and he knows your name|
fish|Dunkleosteus|993|-3676||Ohio's armored fish, 360 million years old, still touring|
tower|Armintrout Fire Tower|1035|-3659||A fire tower with nothing to look at but the fair|h=20
bird|Northern Cardinal Statue|833|-4575||The state bird. Seven states claim it, the way everybody claims to have been at that one show|
tree|Ohio Tree|735|-3933||A tree made of art, next to trees made of tree|
beam|Expo Sculpture|639|-4154||You have driven past it for years and never once looked|c=c23b3b
tipi|Teepee|266|-6362||In a park in Clintonville. OpenStreetMap says teepee, so here it is|
bookcase|Little Free Library, East|148|-3557||Three Grishams and somebody's thesis|
bookcase|Little Free Library, West|-17|-3456||Take a book, leave a demo|
fountain|Bicentennial Park Fountain|-275|646|2011 -|Everybody's kid is in this fountain|r=7
fountain|Bishops Walk Fountain|436|-231||Quiet, behind the cathedral|r=2.5
fountain|News Fountain|563|-248||Outside where the news came from|r=3
pole|Bricker Hall Flagpole|-1065|-4241||The top of the Oval. Meet here, everybody always has|h=24
wall|Honoring All Veterans Past Present and Future|-660|-18||On the peninsula, by the river|
rock|Willie J. Young, Sr.|-374|-4191||A memorial off campus. Somebody worth remembering|
cabin|Beers Family Log Cabin|-647|-5059||Built in the early 1800s. Still not the oldest thing in a Campus rental|
plaque|Historic Franklinton Post Office|-1243|378||Franklinton was here first. Columbus is the new development|
plaque|Flytown|-754|-1117||A whole neighborhood stood here. The city cleared it and kept the name for a sign|
plaque|Milo|1070|-2300||A school, then studios. Milo had a town once|
plaque|The Alhambra Theater|-764|-4900||A movie house on High Street, long before your streaming plan|
plaque|Northwood School|-784|-5062||A schoolhouse on High Street. Class is dismissed|
ship|Santa Maria|-422|-44|1991 - 2014|A full size Santa Maria, moored on the Scioto. She left in 2014 and never got her deposit back|afloat=1,y=-7,near=42,h0=0.66
statue|Columbus at City Hall|-222|12|1955 - 2019|A gift from Genoa. The city took it down in 2020|plinth=2.8
mast|WBNS Radio Tower|-573|-895||This tower has played everybody but you|h=60
mast|WNCI Tower|-132|-698||The morning zoo lives up there|h=32
`;
