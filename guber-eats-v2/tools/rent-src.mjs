/* What the rent was. The dollars are real: median gross rent, Ohio 1990 $379 and 2000 $515 (Census, coh-grossrents), city of Columbus 2011 $776 and 2019 to 2023 $1,224 (American Community Survey).
   A bar gig paying about $100 a player, then and now, is what musicians report. The people and the jokes are made up.
   A sign cannot hold a comma, because commas split the options: write $1224.
   kind|Name|x|z|years|line|options */
export const RENT = `
forrent|Rent, Four Gigs|-236|-3698|1990 - 1999|The middle rent in Ohio was $379 in 1990. A bar gig paid each of you about $100. Four gigs and you were square|t=FOR RENT/$379/4 gigs,k=2f5a4a
forrent|Five Ways, Or Six|-255|-4235|1990 - 1999|$379 in 1990, says the census. Split five ways it was a band house. Split six ways it was a fire code|t=FOR RENT/$379/heat extra,k=2f4a6a
forrent|A Whole House On Beck|1103|1315|1990 - 1999|$379 was the middle of Ohio in 1990. This one has a yard, and the landlord lives upstairs and likes the drums|t=WHOLE HOUSE/$379/or best offer,k=6a4a2f
forrent|Rent On Parsons|1576|754|1990 - 1999|The middle rent was $379, and nobody called it up and coming. It was just Parsons Avenue|t=FOR RENT/$379/ask for Ray,k=5a2f3a
forrent|Rent, Six Gigs|-676|-2213|2000 - 2009|$515 in the 2000 census. A bar gig still paid about $100. That is one more gig, plus the one that did not pay|t=FOR RENT/$515/6 gigs,k=2f5a4a
forrent|Loft Style|224|-1602|2000 - 2009|$515 was the middle of Ohio in 2000. Loft style means there is no closet|t=LOFT STYLE/$515/no closet,k=3a3a44
forrent|Room For A Drummer|-165|-5227|2000 - 2009|The middle rent was $515. It says no pets, no smoking, and in smaller letters, no drummers|t=FOR RENT/$515/no drummers,k=6a4a2f
forrent|Rent On Neil|-1105|-3095|2000 - 2009|$515 in 2000, up from $379 in ten years. The gig was up from $100 to $100|t=FOR RENT/$515/gig: $100,k=2f4a6a
forrent|Rent, Eight Gigs|-234|-2782|2010 - 2019|$776 in Columbus in 2011, says the census people. The gig still pays $100, and now there is an app that takes some of it|t=FOR LEASE/$776/8 gigs,k=2f5a4a
forrent|Exposed Brick|215|-1412|2010 - 2019|$776 was the middle of the city in 2011. The brick was always there. They charge you for seeing it|t=EXPOSED BRICK/$776/brick extra,k=3a3a44
forrent|Steps From The Venue|-425|-5180|2010 - 2019|$776, steps from the venue. In a year the building will complain about the venue|t=STEPS FROM/THE VENUE/$776,k=5a2f3a
forrent|Rent On West Town|-1514|641|2010 - 2019|The middle rent was $776 in 2011. Franklinton is Next, it says. Nobody asked who was Last|t=FOR LEASE/$776/it is next,k=6a4a2f
forrent|Rent, Thirteen Gigs|101|-2880|2020 -|$1,224 is the middle rent in Columbus, 2019 to 2023. The gig pays $100. There are not thirteen Fridays in a month. You checked|t=NOW LEASING/$1224/13 gigs,k=2f5a4a
forrent|First, Last And A Kidney|-1057|-6690|2020 -|$1,224 is only the middle. This one wants first, last, a deposit, an application fee and a letter about yourself|t=NOW LEASING/$1224/plus fees,k=2f4a6a
forrent|The Same House On Beck|465|1272|2020 -|You looked at a whole house near here for $379 once. $1,224 is the middle now, and this is the carriage house|t=CARRIAGE/HOUSE/$1224,k=6a4a2f
forrent|Rent On East Main|1752|469|2020 -|$1,224, the middle of the city. Ray sold. The new owner is three letters and a mailbox in Delaware|t=NOW LEASING/$1224/no Ray,k=5a2f3a
`.trim();
