/* The local details, by hand. tools/locals.mjs moves each to where it can stand and be reached, and writes src/local-list.js.
   Columns: kind | name (none = scenery, not a find) | x | z | years ("from to", empty = always, ? = years not certain) | line shown when found | options.
   Positions are OpenStreetMap's (c) contributors, read 2026-12-28, unless a line says otherwise.
   By hand: the Santa Maria (Battelle Riverfront Park, 1991 to August 2014, 98 ft: Wikipedia, WOSU) and Columbus at City Hall (its south front; it came down in July 2020, so it stands through the 2010s).
   Murals: places are OpenStreetMap's where it has them. The Mona Lisa (1990, Pearl and Cedar Alleys) and Short North Gothic (2002) are matched to unnamed mural points by Claude; sources disagree on where the second one was. Arena District Wall, The Clintonville Cardinal and Budget Soup are made up. The pictures are our own.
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
sign|City Center|100|330|1989 - 2009|Three floors of mall, and your mom is still looking for the car. Closed in 2009, torn down after|t=CITY CENTER/Park free with/nothing you can afford,bg=7a2f45
sign|Columbus Commons|100|330|2011 -|A park where the mall was. The carousel costs less than parking|t=COLUMBUS COMMONS/Formerly a mall/Formerly a neighborhood,bg=2f6b46
sign|Nationwide Arena, Coming Soon|-462|-779|1990 - 1999|Hockey is on the way. So is a word for this part of town: District|t=COMING IN 2000/AN ARENA/You will not get the gig,bg=1f3a63,far=130
sign|The Old Ohio Penitentiary|-640|-800|1990 - 1998|The Pen stood on Spring Street until the late nineties. Now it is parking and patios|t=OHIO PENITENTIARY/Closed 1984/Condos pending,bg=55504a,far=90
sign|COSI, Coming Soon|-504|292|1990 - 1998|The old Central High School, about to fill with field trips|t=COSI/ARRIVING 1999/Ride the high wire bike,bg=b3541e,far=130
sign|Veterans Memorial Hall|-628|34|1990 - 2014|The old Vets Memorial. Everybody saw one loud show here|t=VETS MEMORIAL/TONIGHT: LOUD BAND/Bring earplugs,bg=6a1f24,far=130
sign|Huntington Park, Coming Soon|-880|-701|2000 - 2008|The Clippers are moving downtown in 2009. Dime a Dog Night is coming with them|t=BASEBALL/COMING 2009/Hot dogs already priced,bg=1f3a63,far=130
sign|South Campus Bars|-480|-3518|1990 - 1999|A strip of bars, sticky to the ankle. The Gateway went up on top of it|t=SOUTH CAMPUS/LAST CALL/The floor is part of you now,bg=3b2a55,far=90
sign|The Cap at Union Station|-190|-1180|2004 -|Shops on a bridge over I-670, so you can cross a freeway without noticing|t=YOU ARE ON/A FREEWAY/Rent includes traffic,bg=6b5a3a,far=60
sign|Before the Cap|-190|-1180|1990 - 2003|A bare bridge over the freeway. Hold on to your hat and your flyers|t=NOTHING HERE YET/Walk faster,bg=6b5a3a,far=60
sign|Arches, Coming Soon|-215|-1480|1990 - 2001|The Short North lost its arches early in the last century. They come back in 2002|t=ARCHES/BACK IN 2002/Lights not included,bg=2b3336
sign|Lazarus|-10|420|1851 - 2004|The department store downtown grew up in. Closed in 2004, and people still miss the food|t=LAZARUS/MEET ME AT THE CLOCK/Everything must go,bg=7c1f2a,far=90
sign|Scioto Mile, Coming Soon|-290|600|2000 - 2010|They are moving a whole road to make room for a park|t=SCIOTO MILE/OPENING 2011/Please enjoy this fence,bg=24607a
mural|The Sideways Lisa|-222|-1629|1990 -|On her side since 1990, watching you look for parking|m=lisa,w=10,t=5
mural|Short North Gothic|-270|-1740|2002 -|The farm couple of the arts district. They were priced out in 2009|m=gothic,w=7,t=5
mural|Peace Train|-275|-1650|?2000 -|All aboard. No outside instruments|m=train,w=10,t=4.6
mural|Arena District Wall|-173|-1040||Your van, the moon, and a load out that never ends|m=moon,w=9,t=4.6
mural|Glen Echo Bird Tunnel|-105|-6296|?2010 -|Every bird of the ravine, and not one of them pays rent|m=birds,w=11,t=4
mural|The Old North Wall|-951|-5865|?2010 -|Old enough to be north of everything, once|m=oldnorth,w=9,t=4
mural|This Is Native Land|-577|-3545|2018 -|A reminder, painted large. Read it slowly|m=native,w=10,t=4.6
mural|Ohio Versus|-563|-3499|?2015 -|Ohio against everybody, but mostly against the rent|m=ohio,w=9,t=4
mural|Be Kind|-1160|-4725|2018 -|Two words your dispatcher has not seen|m=kind,w=8,t=3.6
mural|Peach District|-1031|-3092|?2015 -|A district named for a color of house nobody could agree on|m=peach,w=9,t=4
mural|The Natures|466|0|?2018 -|Faces and flowers on Broad Street. The flowers got the grant|m=natures,w=9,t=4.6
mural|The Clintonville Cardinal|-1020|-6900||The state bird, in state colors, on a wall somebody else owns|m=cardinal,w=6,t=3.6
mural|Budget Soup|-900|330|2010 -|Franklinton pop art. Every flavor is a bill|m=soup,w=9,t=4.4
`;
/* Festivals. name | x | z | years | line | colours of the tents | extras (any of: chairs, wheel, float, easels, tubes, flags) | how many tents.
   Sources, searched 2026-12-28: ComFest at Goodale Park since 1993 (WOSU); Doo Dah Parade since 1983 or 1984 (Short North Gazette, PBS); Gallery Hop since 1984 (Short North Alliance);
   Boom since 1981; Arts Festival since the early 1960s on the riverfront; Jazz and Rib Fest at Bicentennial Park (city, 2025); Independents' Day on Gay Street, then East Franklinton (Lantern, Free Press);
   Fashion Meets Music 2014 to about 2017 (Stereogum); Hot Times since 1977 at Main and Parsons (Free Press); Pride since 1981 (Stonewall Columbus). From memory, marked ?: Rock on the Range, HighBall, the Italian Festival, Festival Latino. */
export const FESTIVALS = `
ComFest|-590|-1470|1993 -|The party with a purpose. Everybody you owe money is here, volunteering|c2447a,e8b23a,4f8f5b|flags|7
Doo Dah Parade|-560|-1600|1983 -|Liberty and lunacy for all. The lawn chair drill team has been practicing, sitting down|e8b23a,3d5a8a|chairs,float|2
Gallery Hop|-262|-1720|1984 -|First Saturday. Free wine, and art you will describe as interesting|f0e6d0,2b2d30|easels|2
Red, White and Boom|-300|560|1981 -|Four hundred thousand people and one way out of the garage|b3273a,f0e6d0,27406f|tubes,flags|4
Columbus Arts Festival|-300|330|1961 -|Booth 214 has a wind chime that costs more than your amp|f0e6d0|easels|7
Jazz and Rib Fest|-330|690|?1990 -|Six bones for your fare, and a saxophone solo you can taste|b8452e,f0e6d0|flags|6
Independents' Day on Gay Street|140|-140|?2008 - 2012|The block shut for bands nobody had heard of, on purpose|3fa38f,e8683a|flags|4
Independents' Day in Franklinton|-900|420|?2013 - 2017|Over the river, where artists could still afford a wall|3fa38f,e8683a|easels,flags|5
Fashion Meets Music Festival|-560|-700|2014 - 2017|Fashion met music. They saw other people after four years|e04c8b,1c1c20|flags|4
Hot Times Festival|1330|640|1977 -|Olde Towne East's own. Bring a chair, stay for the drums|d8622b,3d7a5a,e8b23a|chairs,flags|5
Pride Festival|-520|-1380|1981 -|From a few hundred marchers in 1981 to all of High Street|d8282f,ef8a2c,f2d13a,3f9a51,2f62b5,7b3f98|flags|6
Italian Festival|15|-1650|?1980 -|Cavatelli, bocce, and somebody's uncle on the accordion|3f8f4f,f0e6d0,b3273a|flags|4
Ohio State Fair|760|-4250||The wheel, the sky ride, and something deep fried that should not be|b3273a,f0e6d0,e8b23a|wheel,flags|7
Rock on the Range|860|-5180|?2007 - 2018|Three days of riffs next to the soccer stadium. Your ears are still there|1c1c20,b3273a|flags|5
HighBall Halloween|-175|-1240|?2008 -|A costume party in the street. You came as a delivery driver|e8792b,4a2a63|flags|3
Festival Latino|-420|430|?1996 -|A dance floor on the riverfront. Your drummer finally met the clave|e8b23a,3f8f4f,c4333b|flags|5
`;
