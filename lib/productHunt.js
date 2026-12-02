// HoHoHomes on Product Hunt. The launch goes live at 12:01 AM Pacific on Saturday, Dec 5, 2026
// and runs for that whole Pacific day.
export const PH_PRODUCT_URL = "https://www.producthunt.com/products/hohohomes";
export const PH_LOGO =
  "https://ph-files.imgix.net/403271af-079f-4ebb-a0f4-ed330909734c.png?auto=compress,format&codec=mozjpeg&cs=strip&fit=crop&h=80&w=80";

export const LAUNCH_START = Date.parse("2026-12-05T08:01:00Z"); // 12:01 AM PT, Dec 5
export const LAUNCH_END = Date.parse("2026-12-06T08:00:00Z"); // midnight PT, Dec 6

export const phLink = (medium) => `${PH_PRODUCT_URL}?utm_source=hohohomes&utm_medium=${medium}`;

export const isLaunchDay = (now = Date.now()) => now >= LAUNCH_START && now < LAUNCH_END;
