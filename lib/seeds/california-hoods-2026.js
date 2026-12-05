// California light neighborhoods for the 2026 season, researched Dec 5, 2026: whole streets or
// neighborhoods that decorate together, loaded as named Neighborhood glows (hood: true), not stars.
// r is the glow's radius in meters. Spots: US Census geocoder on a mid-block address in each area.
// Five of these (Altadena, El Segundo, Rancho Cucamonga, El Cajon, Rancho Peñasquitos) are also
// display stars in us-metros-2026, which keep their dates; the glow shows the area around them.
// Hood cards show no dates, so 2026 dates are noted here only.
// Left out: single venues and ticketed shows (Christmas in the Park, Mission Inn, Imaginarium),
// single houses, boat-parade areas (Balboa Island, Huntington Harbour, Venice Canals), Upper Hastings
// Ranch in Pasadena (no spot found in time), Candy Cane Lane in Clovis (streets not named), and
// spots with no 2026 listing found (Naples, Sherwood Forest, St. Albans Rd, Alameda's Thompson Ave).
const CALIFORNIA_HOODS_2026 = [
  // Santa Rosa Ave, Woodbury Rd to Altadena Dr. Spot: 2400 Santa Rosa Ave. Read: timeout.com (Nov 23,
  // 2026), discoverlosangeles.com (Nov 1, 2026): from Dec 5 into January, tree lighting Dec 5 6 PM, lights off 10 PM.
  { hood: true, name: "Christmas Tree Lane, Altadena", lat: 34.18669, lng: -118.13754, r: 600 },
  // About 8 blocks around Lubao Ave and Oxnard St, near Pierce College. Spot: 6201 Lubao Ave.
  // Read: woodlandhillscc.net (usually first Sat of Dec to first Sat after New Year's, 6-10 PM; no 2026 dates).
  { hood: true, name: "Candy Cane Lane, Woodland Hills", lat: 34.18245, lng: -118.56602, r: 400 },
  // N Van Ness Blvd, Shields Ave to Shaw Ave (~2 miles, ~140 homes). Spot: 4100 N Van Ness Blvd.
  // Read: visitfresnocounty.org, christmastreelane.com (nightly through Christmas, 6-10 PM, Fri-Sat to 11).
  { hood: true, name: "Christmas Tree Lane, Fresno", lat: 36.7922, lng: -119.80397, r: 600 },
  // E Acacia Ave and California St. Spot: 1013 E Acacia Ave. Read: timeout.com (Nov 23, 2026): Dec 12-23, shuttle 4:30-10 PM.
  { hood: true, name: "Candy Cane Lane, El Segundo", lat: 33.93005, lng: -118.40672, r: 300 },
  // Oviedo St at Black Mountain Rd, Renato and Ellingham Sts. Spot: 9454 Oviedo St.
  // Read: theresandiego.com (2026): Dec 1 through New Year's week, dusk-10 PM, golf-cart parade Dec 23.
  { hood: true, name: "Christmas Card Lane, Rancho Penasquitos", lat: 32.97106, lng: -117.12497, r: 400 },
  // Thoroughbred St, Jennet St, Turquoise Ave. Spot: 8025 Thoroughbred St. Read: cityofrc.us/holidaylights
  // (2026): Dec 4-24, 5-11 PM, drive-through only.
  { hood: true, name: "Thoroughbred Lights, Rancho Cucamonga", lat: 34.1485, lng: -117.62968, r: 350 },
  // 500-600 block of N Yale Ave, between Chapman and Raymond. Spot: 550 N Yale Ave.
  // Read: enjoyorangecounty.com (Dec 2, 2026); no 2026 hours found.
  { hood: true, name: "Sparkle Ball Lane, Fullerton", lat: 33.87569, lng: -117.91192, r: 200 },
  // Eagle Hills, Primrose Ave area off Birch St at Starflower. Spot: 2900 Primrose Ave.
  // Read: enjoyorangecounty.com (Dec 2, 2026); no 2026 hours found.
  { hood: true, name: "Eagle Hills Lights, Brea", lat: 33.91875, lng: -117.85968, r: 400 },
  // The 40s streets between J St and Folsom Blvd. Spot: 1200 42nd St. Read: visitsacramento.com; no 2026 hours found.
  { hood: true, name: "Fab 40s, East Sacramento", lat: 38.5671, lng: -121.45144, r: 600 },
  // 1700-1800 blocks of Fulton St. Spot: 1750 Fulton St. Read: paloaltoonline.com (Nov 19, 2026): Dec 12-31, 5-11 PM.
  { hood: true, name: "Christmas Tree Lane, Palo Alto", lat: 37.44175, lng: -122.14093, r: 200 },
  // Nicolet Ave between Gibraltar Dr and Perkins St, Cripps Pl, Asquith Pl, Wellington Pl (80+ homes).
  // Spot: 4200 Nicolet Ave. Read: theatlasheart.com (2026 guide): Dec 5-31.
  { hood: true, name: "Crippsmas Place, Fremont", lat: 37.56371, lng: -122.02454, r: 350 },
  // Pepper Dr to Solomon Ave, entry at Pepper Dr and Lindenwood Dr. Spot: 1370 Lindenwood Dr.
  // Read: theresandiego.com (2026): Nov 27-Jan 1, 5-10 PM.
  { hood: true, name: "Jingle Bell Hill, El Cajon", lat: 32.82546, lng: -116.94978, r: 300 },
  // Eucalyptus Ave (about the 1900-2000 blocks). Spot: 2001 Eucalyptus Ave. Read: paloaltoonline.com
  // (Nov 19, 2026): December evenings, one-way traffic Dec 4-28.
  { hood: true, name: "Eucalyptus Avenue Lights, San Carlos", lat: 37.49497, lng: -122.26146, r: 250 },
  // Seaside Ranchos: Robert Rd off PCH, Reese Rd and nearby. Spot: 5300 Reese Rd. Read: timeout.com (2026):
  // dates TBA; past years nightly 6-10 PM until New Year's.
  { hood: true, name: "Seaside Holiday Lights, Torrance", lat: 33.81899, lng: -118.36975, r: 400 },
];

export const SEEDS = { "california-hoods-2026": CALIFORNIA_HOODS_2026 };
