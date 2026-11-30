import { put, list, del } from "@vercel/blob";
import { CELL_RE } from "./region";
import { readCells, removePin } from "./pins";
import { isDisplay } from "./displays";

/*
 Removal requests
 ----------------
 Anyone can ask for a house to come off the map from its card. Each ask is one small file,
 removals/<cell>/<pin id>/<time>-<random>.json, holding { pin, cell, reason, at }. Nothing about
 the person is kept: no name, contact or network address. The owner sees them on /admin, grouped
 by house, and either removes the house (the same removal as admin mode's "Remove house") or
 dismisses the ask. Either way every ask for that house is cleared.
*/

const ROOT = "removals/";
const PIN_RE = /^[a-z0-9]{4,24}$/;
const MAX_REASON = 240;
// A house can't pile up more than this many open asks; extras are thanked and dropped.
const MAX_PER_PIN = 5;

const MEMORY = !process.env.BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV !== "production";
const mem = (globalThis.__hohoRemovals ||= []);

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

export const isPinId = (id) => typeof id === "string" && PIN_RE.test(id);
export const isCell = (cell) => typeof cell === "string" && CELL_RE.test(cell);

export function cleanReason(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001f\u007f<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_REASON);
}

async function allAsks(prefix = ROOT) {
  if (MEMORY) return mem.filter((a) => a.path.startsWith(prefix)).map((a) => ({ path: a.path, url: null, data: a.data }));
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix, limit: 1000, cursor });
    for (const b of page.blobs) out.push({ path: b.pathname, url: b.url });
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

async function readAsk(a) {
  if (a.data) return a.data;
  try {
    const res = await fetch(a.url, { cache: "no-store" });
    return res.ok ? JSON.parse(await res.text()) : null;
  } catch {
    return null;
  }
}

async function findPin(cell, id) {
  const { cells } = await readCells([cell]);
  return (cells[cell] || []).find((p) => p.id === id) || null;
}

// Someone asks for a house to come off the map.
export async function askRemoval({ cell, id, reason }) {
  if (!isCell(cell) || !isPinId(id)) throw httpError(400, "Bad request.");
  if (!(await findPin(cell, id))) throw httpError(404, "That house isn't on the map anymore.");
  const prefix = `${ROOT}${cell}/${id}/`;
  if ((await allAsks(prefix)).length >= MAX_PER_PIN) return { ok: true };
  const at = Date.now();
  const data = { pin: id, cell, reason: cleanReason(reason), at };
  const path = `${prefix}${at}.json`;
  if (MEMORY) {
    mem.push({ path, data });
  } else {
    await put(path, JSON.stringify(data), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: true,
    });
  }
  return { ok: true };
}

// Owner only: open asks, one entry per house, newest first, with what the house looks like now.
export async function listRemovals() {
  const asks = await allAsks();
  const byPin = new Map();
  for (const a of asks) {
    const [cell, id] = a.path.slice(ROOT.length).split("/");
    if (!isCell(cell) || !isPinId(id)) continue;
    const key = `${cell}/${id}`;
    if (!byPin.has(key)) byPin.set(key, { cell, id, asks: [] });
    byPin.get(key).asks.push(a);
  }
  const groups = [...byPin.values()];
  const cells = [...new Set(groups.map((g) => g.cell))];
  const { cells: pinsByCell } = cells.length ? await readCells(cells) : { cells: {} };
  const out = await Promise.all(
    groups.map(async (g) => {
      const datas = (await Promise.all(g.asks.map(readAsk))).filter(Boolean).sort((a, b) => b.at - a.at);
      const pin = (pinsByCell[g.cell] || []).find((p) => p.id === g.id) || null;
      return {
        cell: g.cell,
        id: g.id,
        count: g.asks.length,
        at: datas.length ? datas[0].at : 0,
        reasons: datas.map((d) => d.reason).filter(Boolean).slice(0, 3),
        gone: !pin,
        house: pin
          ? {
              lat: pin.lat,
              lng: pin.lng,
              kind: isDisplay(pin) ? "display" : "home",
              name: pin.d && pin.d.n ? pin.d.n : "",
              seen: pin.c || 1,
              notes: (pin.n || []).slice(0, 2),
            }
          : null,
      };
    })
  );
  return out.sort((a, b) => b.at - a.at);
}

// Owner only: "remove" takes the house off the map, "dismiss" keeps it. Both clear its asks.
export async function settleRemoval({ cell, id, action }) {
  if (!isCell(cell) || !isPinId(id) || (action !== "remove" && action !== "dismiss")) throw httpError(400, "Bad request.");
  if (action === "remove") {
    try {
      await removePin(cell, id);
    } catch (err) {
      // Already gone is fine: the ask is done either way.
      if (err.status !== 404) throw err;
    }
  }
  const prefix = `${ROOT}${cell}/${id}/`;
  if (MEMORY) {
    for (let i = mem.length - 1; i >= 0; i--) if (mem[i].path.startsWith(prefix)) mem.splice(i, 1);
  } else {
    const asks = await allAsks(prefix);
    if (asks.length) await del(asks.map((a) => a.url));
  }
  return { ok: true };
}
