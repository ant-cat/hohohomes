import { askRemoval, listRemovals, settleRemoval } from "../../../lib/removals";
import { isAdmin, adminKeyFrom } from "../../../lib/admin";
import { json, clientIp, rateLimiter, readJson } from "../../../lib/http";

export const dynamic = "force-dynamic";

const HOUR = 60 * 60 * 1000;
const askLimited = rateLimiter(5, HOUR);
// One ask per visitor per house a day; repeats are thanked and dropped.
const repeat = rateLimiter(1, 24 * HOUR);

function failure(err, fallback) {
  if (!err.status) console.error(err);
  return json({ error: err.status ? err.message : fallback }, err.status || 500);
}

// Anyone: ask for a house to come off the map. { cell, id, reason? }
export async function POST(req) {
  const body = await readJson(req);
  if (!body) return json({ error: "Bad request." }, 400);
  const ip = clientIp(req);
  if (askLimited(ip)) return json({ error: "That's a lot of requests. Try again in a bit." }, 429);
  if (repeat(`${ip}:${body.id}`)) return json({ ok: true, repeat: true });
  try {
    return json(await askRemoval({ cell: body.cell, id: body.id, reason: body.reason }));
  } catch (err) {
    return failure(err, "Could not send that, try again.");
  }
}

// Owner only: the open requests. Send the key in the x-admin-key header.
export async function GET(req) {
  if (!isAdmin(adminKeyFrom(req))) return json({ error: "Not allowed." }, 403);
  try {
    return json({ requests: await listRemovals() });
  } catch (err) {
    return failure(err, "Could not load requests, try again.");
  }
}

// Owner only: { cell, id, action: "remove" | "dismiss" }.
export async function PATCH(req) {
  if (!isAdmin(adminKeyFrom(req))) return json({ error: "Not allowed." }, 403);
  const body = await readJson(req);
  if (!body) return json({ error: "Bad request." }, 400);
  try {
    return json(await settleRemoval({ cell: body.cell, id: body.id, action: body.action }));
  } catch (err) {
    return failure(err, "Could not do that, try again.");
  }
}
