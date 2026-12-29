/* The bike share and the scooters. Sources, read 2026-12-29. CoGo opened July 30, 2013 with 30 stations and 300 bikes and shut in spring 2025 when the city went with Veo and Spin (wikipedia.org CoGo, axios.com 2024-12-12). Bird put about 500 scooters on the street in July 2018 with little notice (smart.columbus.gov playbook). Where each dock stands here is made up, and so are the jokes.
   kind|Name|x|z|years|line|options */
export const DOCKS = `
bikedock|The Bikes Arrive|-20|-60|2010 - 2019|July 30, 2013. Thirty stations, three hundred bikes. None of them has a place for an amp. People checked|n=5
bikedock|The Dock At The Bottom Of The Hill|-440|-3150|2010 - 2019|Full, always. Everybody rides down to campus and nobody rides back up|n=6
bikedock|The Empty Dock|-300|-1880|2010 - 2019|Gallery Hop. Six bikes left at six. It is ten past six|n=0
bikedock|One Bike, No Seat|-250|185|2010 - 2019|Still a dollar cheaper than your parking ticket|n=1
sign|Birds, Without Warning|-230|-1560|2010 - 2019|July 2018. About five hundred scooters turned up overnight and nobody asked. It is how you book shows, too|t=PLEASE DO NOT/FEED/the scooters,bg=2f5a4a
bikedock|The Last Of The Docks|-190|-1330|2020 -|Spring 2025, the bikes went away. You can still see where the old way of getting around used to be bolted down|n=0
`.trim();
