// Lit neighborhoods: a whole area worth driving through ("Lana Drive loop"), tagged with a name.
// Shared by the API and the map.
//
// Hood shape:
//   id   "n" + random
//   lat, lng  the middle of the area (where it was tagged)
//   r    radius in meters (the glow covers this circle)
//   n    name. With NEEDS_CONFIRM on, it stays private until a second, different device confirms
//        it, like a public display's name (lib/displays.js). Off for now: it shows right away.
//   ok   confirmed at (set when tagged while NEEDS_CONFIRM is off, else by the second device)
//   by   device keys that vouched (private, never sent to browsers)
//   t    first tagged, u last vouched
//   k    undo receipts (private)
//   s    1 when the owner loaded it from a seed list
//
// A tag within CONFIRM_METERS of a neighborhood that's already there counts as a second look at
// it instead of making a new one. Houses and lit blocks inside a neighborhood stay as they are.

import { checkName } from "./displays";

// Off for now (Anthony, Nov 30): a new neighborhood shows with its name right away.
// Turn it back on to need a second device before it goes public.
export const NEEDS_CONFIRM = false;
export const HOOD_RADIUS_M = 250;
export const CONFIRM_METERS = 300;
const MAX_KEYS = 40;
const MAX_HOODS_PER_CELL = 500;

export const isHoodId = (id) => typeof id === "string" && /^n[a-z0-9]{4,24}$/.test(id);
export const isConfirmedHood = (h) => Boolean(h && h.n && (h.ok || !NEEDS_CONFIRM));

function meters(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const s =
    Math.sin(toRad(b.lat - a.lat) / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// Names: the same rules as a display's name, with neighborhood wording.
export function checkHoodName(raw) {
  const checked = checkName(raw);
  if (checked.error === "Give it a name, like Sunny Acres Farm.") return { error: "Give it a name, like Lana Drive loop." };
  if (checked.error === "Use the display's name, not an address.") return { error: "Name the area, not one house's address." };
  if (!checked.error && !checked.name) return { error: "Give it a name, like Lana Drive loop." };
  return checked;
}

// What browsers see: the name only once a second device has confirmed it.
export function publicHood(h) {
  const out = { id: h.id, lat: h.lat, lng: h.lng, r: h.r || HOOD_RADIUS_M, t: h.t, u: h.u };
  if (isConfirmedHood(h)) {
    out.n = h.n;
    out.ok = 1;
    out.c = Math.max(NEEDS_CONFIRM ? 2 : 1, (h.by || []).length);
  } else out.p = 1;
  return out;
}

export function nearestHood(hoods, spot, max = CONFIRM_METERS) {
  let best = null;
  let bestD = max;
  for (const h of hoods) {
    const d = meters(spot, h);
    if (d <= bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

// One more device vouches. Returns "confirmed" (it just went public), "seen" (one more look at a
// public one), "same" (the device that tagged it) or "already".
function vouch(h, key, now) {
  const by = (h.by ||= []);
  if (by[0] === key) return "same";
  if (by.includes(key)) return "already";
  const was = Boolean(h.ok);
  if (by.length < MAX_KEYS) by.push(key);
  h.u = now;
  if (!was) h.ok = now;
  return was ? "seen" : "confirmed";
}

// Tag a neighborhood: a new one, or a second look at one within CONFIRM_METERS.
// Returns { hood, status, receipt }.
export function tagHood(hoods, now, { lat, lng, name, key, token, expires }) {
  const near = nearestHood(hoods, { lat, lng });
  if (near) {
    const status = vouch(near, key, now);
    if (status === "same" || status === "already") return { hood: near, status, receipt: null };
    const receipt = { t: token, e: expires, at: now, h: key, c: 1 };
    near.k = [...(near.k || []), receipt].slice(-20);
    return { hood: near, status, receipt };
  }
  if (hoods.length >= MAX_HOODS_PER_CELL) {
    const e = new Error("This area of the map is full for now.");
    e.status = 503;
    throw e;
  }
  const receipt = { t: token, e: expires, at: now, h: key };
  const hood = {
    id: `n${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    lat,
    lng,
    r: HOOD_RADIUS_M,
    n: name,
    by: [key],
    t: now,
    u: now,
    k: [receipt],
  };
  if (!NEEDS_CONFIRM) hood.ok = now;
  hoods.push(hood);
  return { hood, status: NEEDS_CONFIRM ? "pending" : "added", receipt };
}

// The owner loads a known neighborhood from a seed list (lib/seeds). One already tagged within
// CONFIRM_METERS takes the seeded name and size instead of a second glow. Returns { hood, added }.
export const SEED_RADIUS_MIN = 150;
export const SEED_RADIUS_MAX = 800;
export function seedHood(hoods, now, { lat, lng, name, r }) {
  const radius = Math.min(SEED_RADIUS_MAX, Math.max(SEED_RADIUS_MIN, Math.round(r || HOOD_RADIUS_M)));
  const near = nearestHood(hoods, { lat, lng });
  if (near) {
    near.n = name;
    near.r = radius;
    near.ok = near.ok || now;
    near.s = 1;
    return { hood: near, added: false };
  }
  if (hoods.length >= MAX_HOODS_PER_CELL) {
    const e = new Error("This area of the map is full for now.");
    e.status = 503;
    throw e;
  }
  const hood = {
    id: `n${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    lat,
    lng,
    r: radius,
    n: name,
    ok: now,
    s: 1,
    by: [],
    t: now,
    u: now,
  };
  hoods.push(hood);
  return { hood, added: true };
}

// "I see it too" from the neighborhood's card.
export function seeHood(hoods, id, key, now) {
  const h = hoods.find((x) => x.id === id);
  if (!h) {
    const e = new Error("That neighborhood isn't on the map anymore.");
    e.status = 404;
    throw e;
  }
  const status = vouch(h, key, now);
  if (status === "same") {
    const e = new Error(NEEDS_CONFIRM ? "Thanks! It needs someone else to see it too." : "You tagged this one 🏘️");
    e.status = 409;
    throw e;
  }
  if (status === "already") {
    const e = new Error("You've already confirmed this one 🏘️");
    e.status = 409;
    throw e;
  }
  return { hood: h, status };
}

// Takes one tag back out. The one who started it takes it off the map while it's still waiting;
// a second look taken back puts it back to waiting. Returns the hood, or null if it's gone.
export function untagHood(hoods, token) {
  for (const h of hoods) {
    const receipt = h.k && h.k.find((r) => r.t === token);
    if (!receipt) continue;
    h.k = h.k.filter((r) => r !== receipt);
    if (!h.k.length) delete h.k;
    h.by = (h.by || []).filter((x) => x !== receipt.h);
    if (!h.by.length) {
      hoods.splice(hoods.indexOf(h), 1);
      return null;
    }
    if (NEEDS_CONFIRM && h.by.length < 2) delete h.ok;
    return h;
  }
  const e = new Error("Too late to change that one.");
  e.status = 410;
  throw e;
}
