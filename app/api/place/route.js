import { inUSA } from "../../../lib/region";
import { json, clientIp, rateLimiter } from "../../../lib/http";

export const dynamic = "force-dynamic";

// The name of a place on the map ("Jacksonville", "San Marco"), from Photon reverse geocoding.
// The map asks for one per area label. Spots are rounded to at most 3 decimals, so the same few
// thousand answers are cached on Vercel's edge for a month and shared by every visitor: a first
// visit on a wide screen names its 20 labels at once instead of waiting on Photon for each one.
const COORD = /^-?\d{1,3}(\.\d{1,3})?$/;
const SCALES = new Set(["city", "hood"]);
const limited = rateLimiter(600, 60 * 60 * 1000);

export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const lat = q.get("lat") || "";
  const lng = q.get("lng") || "";
  const scale = q.get("scale") || "";
  if (!COORD.test(lat) || !COORD.test(lng) || !SCALES.has(scale)) return json({ error: "Bad request." }, 400);
  if (!inUSA(Number(lat), Number(lng))) return json({ error: "Outside the United States." }, 400);
  if (limited(clientIp(req))) return json({ error: "Slow down a little and try again." }, 429);
  try {
    const res = await fetch(`https://photon.komoot.io/reverse?lon=${lng}&lat=${lat}&limit=1&lang=en`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`photon ${res.status}`);
    const pr = ((await res.json()).features || [])[0]?.properties || {};
    const name =
      scale === "city"
        ? pr.city || pr.county || pr.state || ""
        : pr.district || pr.locality || pr.street || pr.city || "";
    return json({ name }, 200, "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000");
  } catch (err) {
    console.error(err);
    return json({ error: "Could not name that place right now." }, 502);
  }
}
