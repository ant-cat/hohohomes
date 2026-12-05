// Reno and Sparks, Nevada light displays for the 2026 season, researched Dec 5, 2026.
// The two big shows have 2026 dates on their own or current guide pages. The ten home shows are the
// ones noelly.app/christmas-lights/reno lists as current for 2026 (snapshot Dec 3, 2026); that page
// gives no street numbers or 2026 hours, so each home's street address comes from the 2025-season
// list on newtoreno.com and its radio station from both pages. Spots: US Census geocoder.
// Left out: Dragon Lights (ended Nov 29), the City Plaza and Sparks tree lightings and 39 North Pole
// Village (over by Dec 5), and Virginia City and Carson City shows (outside Reno and Sparks).
const RENO_2026 = [
  // Greater Nevada Field, 250 Evans Ave, Reno. Read: milb.com/reno (Jul 24, 2026), travelnevada.com,
  // findlittleoutings.com (Dec 4, 2026): nights Nov 27-29, Dec 3-6, 10-13, 16-23, 5-9 PM, ticketed.
  { name: "Home for the Holidays at Greater Nevada Field", lat: 39.52815, lng: -119.80943, when: { f: "2026-11-27", e: "2026-12-23", h: "5-9 PM, select nights" } },
  // Hidden Valley neighborhood, south-east Reno (Jagged Rock, Clear Creek, Pebble Beach, Hidden Valley
  // Dr). Read: findlittleoutings.com (Dec 4, 2026): 44th year, nightly through Dec 31, 6-9:30 PM, free.
  // Spot: midway between 3995 Sleepy Hollow Dr and 4930 W Hidden Valley Dr (Census).
  { name: "Hidden Valley Parade of Lights", lat: 39.4883, lng: -119.72272, when: { e: "2026-12-31", h: "6-9:30 PM" } },
  // 16180 Tanea Dr, Reno (south Reno). Synced to 106.1 FM. Read: noelly.app, newtoreno.com
  { name: "Lights of Tanea", lat: 39.39978, lng: -119.76303, when: { h: "Evenings, 106.1 FM" } },
  // 290 Omni Dr, Sparks. Synced to 89.9 FM. Read: noelly.app, newtoreno.com
  { name: "Lights of Omni", lat: 39.65736, lng: -119.68801, when: { h: "Evenings, 89.9 FM" } },
  // 2190 Peavine Creek Rd, Reno. Synced to 91.1 FM. Read: noelly.app, newtoreno.com
  { name: "Lights on Peavine", lat: 39.53863, lng: -119.91583, when: { h: "Evenings, 91.1 FM" } },
  // 7540 Gold Dr, Golden Valley (Reno). Synced to 89.9 FM, collects for charity. Read: noelly.app, newtoreno.com
  { name: "Gold Drive Christmas Lights", lat: 39.5991, lng: -119.82292, when: { h: "Evenings, 89.9 FM" } },
  // 2094 Long Meadow Dr, Reno (Cyan, off Echo Valley Pkwy). Synced to 98.5 FM. Read: noelly.app, newtoreno.com
  { name: "Cyan Lights on Long Meadow", lat: 39.4441, lng: -119.72981, when: { h: "Evenings, 98.5 FM" } },
  // 2000 Peaceful Valley Dr, Reno (Cyan, off Echo Valley Pkwy). Synced to 98.5 FM. Read: noelly.app, newtoreno.com
  { name: "Cyan Lights on Peaceful Valley", lat: 39.45087, lng: -119.73207, when: { h: "Evenings, 98.5 FM" } },
  // 3953 Kentwood Ct, northwest Reno. Read: noelly.app, newtoreno.com
  { name: "Kentwood Court Light Display", lat: 39.54338, lng: -119.86118 },
  // 10235 Lucente Way, Reno (Double Diamond). Read: noelly.app, newtoreno.com
  { name: "Lucente Way Inflatables", lat: 39.43188, lng: -119.73579 },
  // 4435 Dancing Moon Ct, Sparks. Read: noelly.app, newtoreno.com
  { name: "Dancing Moon Court Singing Santa", lat: 39.57343, lng: -119.70054 },
  // 7450 Ambush Cir, Sparks (Wingfield Springs), mailbox for letters to Santa. Read: noelly.app, newtoreno.com
  { name: "Ambush Circle Lights", lat: 39.62423, lng: -119.68378 },
];

export const SEEDS = { "reno-2026": RENO_2026 };
