import { addHoodTag, undoHoodTag } from "../../../lib/pins";
import { checkHoodName } from "../../../lib/hoods";
import { inUSA } from "../../../lib/region";
import { json, clientIp, rateLimiter, readJson, deviceKey } from "../../../lib/http";

export const dynamic = "force-dynamic";

const HOUR = 60 * 60 * 1000;
const tagLimited = rateLimiter(10, HOUR);
const undoLimited = rateLimiter(60, HOUR);

function failure(err) {
  if (!err.status) console.error(err);
  return json({ error: err.status ? err.message : "Could not save that, try again." }, err.status || 500);
}

// Tag a lit neighborhood: { lat, lng, name }. Near one that's already tagged, it counts as a
// second look at that one. Returns the neighborhood, what happened and a short-lived token for Undo.
export async function POST(req) {
  if (tagLimited(clientIp(req))) return json({ error: "That's a lot of neighborhoods! Try again in a bit." }, 429);
  const body = await readJson(req);
  if (!body) return json({ error: "Bad request." }, 400);
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return json({ error: "Missing location." }, 400);
  if (!inUSA(lat, lng)) return json({ error: "For now HoHoHomes only covers the United States." }, 400);
  const checked = checkHoodName(body.name);
  if (checked.error) return json({ error: checked.error }, 400);
  try {
    return json(await addHoodTag({ lat, lng, name: checked.name, key: deviceKey(req) }));
  } catch (err) {
    return failure(err);
  }
}

// Take back your own recent tag: { token, action: "undo" }.
export async function PATCH(req) {
  if (undoLimited(clientIp(req))) return json({ error: "Slow down a little and try again." }, 429);
  const body = await readJson(req);
  if (!body || typeof body.token !== "string" || body.action !== "undo") return json({ error: "Bad request." }, 400);
  try {
    return json(await undoHoodTag(body.token));
  } catch (err) {
    return failure(err);
  }
}
