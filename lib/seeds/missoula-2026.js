// Missoula, Montana public light events with confirmed 2026 dates, researched Nov 30, 2026.
// Only Holidays on Higgins has a 2026 date and an exact spot. Left out: Christmas on Snapdragon and
// the Spurgin Road show (home displays last dated 2024 and 2025), the Washburn Avenue house (ended
// 2017), and Fort Missoula's Holiday Lantern Tours (a ticketed museum tour, partly indoors).
const MISSOULA_2026 = [
  {
    // missouladowntown.com/holidays-on-higgins and visitmt.com: Sat Dec 5, 2026, evening 3-7 PM,
    // stationary float parade on North Higgins Ave from Broadway, tree lighting with Santa at 6 PM
    // in front of the North Higgins train station. Spot: 100 Railroad St W, Census geocoder.
    name: "Holidays on Higgins",
    lat: 46.87531,
    lng: -113.99192,
    when: { f: "2026-12-05", e: "2026-12-05", h: "3-7 PM, tree lighting 6 PM", x: ["2026-12-05"] },
  },
];

export const SEEDS = { "missoula-2026": MISSOULA_2026 };
