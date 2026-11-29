// Jacksonville-area public displays with confirmed 2026 dates, researched Nov 23, 2026, and checked
// against the (904) "2026 Christmas Lights guide" on Nov 29, 2026 (new entries at the end).
// Each spot is the street address the display's own listing gives, geocoded with the US Census
// geocoder. Downtown Fernandina Beach's lights are left out: no listing gives a spot for them.
const JACKSONVILLE_2026 = [
  {
    // jacksonvillezoo.org/zoolights: 370 Zoo Parkway. Select nights; closed Thanksgiving and Christmas.
    name: "ZOOLights at Jacksonville Zoo",
    lat: 30.40068,
    lng: -81.64455,
    when: { f: "2026-11-20", e: "2027-01-03", h: "6-10 PM, select nights" },
  },
  {
    // Visit Jacksonville's Glowing Gardens listing: 1445 Millcoe Rd. Hours not posted yet.
    name: "Glowing Gardens",
    lat: 30.34603,
    lng: -81.54376,
    when: { f: "2026-11-27", e: "2027-01-03" },
  },
  {
    // deckthechairs.org and Visit Jacksonville: Seawalk Pavilion, 75 1st St N.
    name: "Deck the Chairs",
    lat: 30.28981,
    lng: -81.3897,
    when: { f: "2026-11-25", e: "2027-01-01" },
  },
  {
    // visitstaugustine.com: 22 King Street, throughout historic downtown, dusk to dawn.
    name: "Nights of Lights",
    lat: 29.89228,
    lng: -81.31331,
    when: { f: "2026-11-21", e: "2027-01-18", h: "Dusk to dawn" },
  },
  {
    // Visit Jacksonville and the 2026 Jax Beach Moms post: 1435 Blackhawk Trail East.
    name: "Blackhawk Bluff Lights",
    lat: 30.34973,
    lng: -81.4597,
    when: { f: "2026-11-27", e: "2027-01-01", h: "6-10 PM, Fri-Sat to 11" },
  },
  {
    // wizlights.com: 2026 show starts Dec 1 at 6 PM and runs 37 nights. Address from local listings.
    name: "Wizlights",
    lat: 30.11983,
    lng: -81.79068,
    when: { f: "2026-12-01", h: "From 6 PM" },
  },
  // --- Added Nov 29, 2026 from the (904) guide, each checked on another listing ---
  {
    // Jacksonville Beach Moms 2026 page: 3710 Beauclerc Road, Dec 1 - Jan 1, free, park and walk the driveway.
    name: "Beauclerc Christmas Lights",
    lat: 30.21082,
    lng: -81.6196,
    when: { f: "2026-12-01", e: "2027-01-01" },
  },
  {
    // staugustinelighthouse.org and floridashistoriccoast.com: Wed Dec 2, 6-9 PM, free, 100 Red Cox Dr.
    name: "Luminary Night at the Lighthouse",
    lat: 29.88474,
    lng: -81.28742,
    when: { f: "2026-12-02", e: "2026-12-02", h: "6-9 PM, free", x: ["2026-12-02"] },
  },
  {
    // visitstaugustine.com: Sat Dec 12, 6-7:30 PM, boats from Vilano Pier to the Bridge of Lions.
    // Spot: the Bridge of Lions (Wikipedia), one of the two viewing spots the page names.
    name: "Regatta of Lights",
    lat: 29.8925,
    lng: -81.3075,
    when: { f: "2026-12-12", e: "2026-12-12", h: "6-7:30 PM boat parade", x: ["2026-12-12"] },
  },
  {
    // visitjacksonville.com/events/luminaria: Sun Dec 20, 5-8 PM, the historic Riverside Avondale
    // district; spot is the point that listing maps.
    name: "Riverside Avondale Luminaria",
    lat: 30.31524,
    lng: -81.68568,
    when: { f: "2026-12-20", e: "2026-12-20", h: "5-8 PM, whole neighborhood", x: ["2026-12-20"] },
  },
];

export const SEEDS = { "jacksonville-2026": JACKSONVILLE_2026 };
