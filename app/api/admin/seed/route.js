import { isAdmin, adminKeyFrom } from "../../../../lib/admin";
import { seedDisplays, seedHoods, inUSA } from "../../../../lib/pins";
import { checkName, checkNights } from "../../../../lib/displays";
import { checkHoodName } from "../../../../lib/hoods";
import { SEEDS } from "../../../../lib/seeds";
import { json } from "../../../../lib/http";

export const dynamic = "force-dynamic";

// Owner only: POST /api/admin/seed?set=<name> (see lib/seeds) with the x-admin-key header puts a known
// list of public displays (or lit neighborhoods) on the map, already confirmed. Running it again changes nothing new.
export async function POST(req) {
  if (!isAdmin(adminKeyFrom(req))) return json({ error: "Not allowed." }, 403);
  const set = new URL(req.url).searchParams.get("set") || "";
  const list = Object.hasOwn(SEEDS, set) ? SEEDS[set] : null;
  if (!list) return json({ error: `Unknown set. Try one of: ${Object.keys(SEEDS).join(", ")}` }, 400);
  for (const item of list) {
    const x = item.when && item.when.x;
    const badNights = x !== undefined && checkNights(x)?.join() !== x.join();
    const nameOk = item.hood ? checkHoodName(item.name).name === item.name : checkName(item.name).name === item.name;
    if (!nameOk || !inUSA(item.lat, item.lng) || badNights) {
      return json({ error: `Seed entry "${item.name}" doesn't check out.` }, 500);
    }
  }
  try {
    // Items with hood: true are lit neighborhoods (a named glow); the rest are display stars.
    const displays = list.filter((item) => !item.hood);
    const hoods = list.filter((item) => item.hood);
    const results = [];
    if (displays.length) results.push(...(await seedDisplays(displays)).results);
    if (hoods.length) results.push(...(await seedHoods(hoods)).results);
    return json({ ok: true, set, results });
  } catch (err) {
    if (!err.status) console.error(err);
    return json({ error: err.status ? err.message : "Could not save that, try again." }, err.status || 500);
  }
}
