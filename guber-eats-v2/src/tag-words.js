/* What is painted on the alley walls and down on the freeway. Thirty-two to a sheet: these and the decade's own. All made up. ~ in front: the city painted over it. ! in front: a stencil. */
export const TAGS_ALWAYS = ['DOINK', 'SKRONK', 'LOAD OUT', 'NO DEPOSIT', '614', 'BASS CLEF', 'FEEDBAK', 'TINNITUS', 'WHO BOOKED THIS', '!STILL HERE', '~', '~', '~KRONK', '~?', 'MERCH GIRL WAS HERE', '!RENT IS DUE'];
export const TAGS_BY_DECADE = {
  1990: ['ZINE KID', '4 TRACK', 'TAPE HISS', 'NO SELLOUTS', 'DUB THIS', 'XEROX', 'SKA IS COMING', '!ALL AGES', 'PAGE ME', 'FLANNEL', 'DEMO TAPE', 'BOOTLEG', 'B SIDE', '!KILL YOUR TV', 'STAPLE GUN', 'VAN 4 SALE'],
  2000: ['TOP 8', 'BURNED CD', 'EMO NITE', '!NO CONDOS', 'MYSPAZE', 'SCREAMO', 'FREE DOWNLOAD', 'NEW LOFTS LOL', 'DIAL UP', 'BLOGGED', 'SIDE PROJECT', '!ART WAS HERE', 'LASER CAT', 'MIX CD', 'STREET TEAM', 'DRUM MACHINE'],
  2010: ['FROM THE 400S', '!WHO IS THIS FOR', 'SMALL PLATES', 'POP UP', '!KEEP CBUS BROKE', 'SYNTH WAVE', 'FOOD HALL', 'DAD BOD', 'VENUE WAS HERE', 'CASSETTES AGAIN', 'BRUNCH', 'LUXURY DUST', '!FORMER VENUE', 'VAPOR', 'GUBER THIS', 'MURAL PENDING'],
  2020: ['MASK UP', '!TIP YOUR DRIVER', 'APP FEE', 'ALGO RHYTHM', 'NOT A BOT', 'STREAMS $0.003', 'LIVE LAUGH LEASE', '!THIS WAS A VENUE', 'SOLD OUT 2 LLC', 'RATS', 'GOOSE', 'BUY MERCH', 'FEE FEE FEE', '!5 STARS PLS', 'SIX FEET', 'AI WROTE THIS'],
};
export const tagsOf = (decade) => [...TAGS_ALWAYS, ...TAGS_BY_DECADE[decade]];
