/* One radio station, four numbers' worth of moving, and the south campus strip before and after. Sources, read 2026-12-29. WWCD: on the air August 1990 at 101.1, to 102.5 in 2010, off that on October 31, 2020, back November 21, 2020 at 92.9, off the air January 31, 2024 (wikipedia.org WXGT and WOSA, radioinsight.com 201628 and 268014, axios.com 2024-01-31). The radios are placed where a driver would see them, not where the station was. South campus: the strip came down for the Gateway (thelantern.com ?p=32832); University Square North opened in August 2021 (fdc.osu.edu). The jokes are ours.
   kind|Name|x|z|years|line|options */
export const DIAL = `
dashradio|Preset One, 101.1|-470|-390|1990 - 1999|A real one: CD101 came on the air in August 1990. This was the only button on the van that worked|t=101.1,k=3f6a8a,far=80
dashradio|Preset One, Still 101.1|-470|-390|2000 - 2009|Same number for ten years. You painted it on the van. Do not paint it on the van|t=101.1,k=7a3f5a,far=80
dashradio|Preset One, Now 102.5|-470|-390|2010 - 2019|In 2010 the station moved up the dial to 102.5. Rent does that|t=102.5,k=4f7a4a,far=80
dashradio|Preset One, Now 92.9, Now Static|-470|-390|2020 -|Off 102.5 in October 2020, back in three weeks at 92.9, off the air in January 2024. You still have not changed the button|t=92.9,k=5a5a62,far=80
stripline|South Campus, Line For The Line|-548|-3660|1990 - 1999|The strip on a Friday. Wear the other shoes|t=SOUTH CAMPUS/NICKEL SOMETHING,far=80
sign|University Square, Grand Opening|-625|-4290|2020 -|Opened in August 2021 where the record store, the bookstore and the basement were. There is a lawn now. Please keep it down|t=UNIVERSITY SQUARE/NOW WITH LAWN/quiet hours apply,bg=6a6f78,far=80
`.trim();
