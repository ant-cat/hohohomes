// The card shown when someone taps a lit neighborhood's label.

const MINE_KEY = (id) => `hh:hood:${id}`;
const SEEN_KEY = (id) => `hh:hoodseen:${id}`;
const KEEP_MS = 14 * 24 * 60 * 60 * 1000;

function div(cls, text) {
  const el = document.createElement("div");
  el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v && Date.now() - v.at < KEEP_MS ? v : null;
  } catch {
    return null;
  }
}

function write(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify({ ...v, at: Date.now() }));
  } catch {}
}

// A neighborhood you tagged on this phone, so its card can say so while it waits for a second look.
export function rememberMyHood(id, name) {
  write(MINE_KEY(id), { n: name });
}
export function forgetMyHood(id) {
  try {
    localStorage.removeItem(MINE_KEY(id));
  } catch {}
}
export function rememberSawHood(id) {
  write(SEEN_KEY(id), {});
}
export const myHoodName = (id) => (read(MINE_KEY(id)) || {}).n || "";

function seen(ms) {
  if (!ms) return "";
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 60) return "Last seen just now";
  if (m < 24 * 60) return `Last seen ${Math.round(m / 60)}h ago`;
  const d = Math.round(m / (24 * 60));
  return `Last seen ${d} day${d === 1 ? "" : "s"} ago`;
}

export function hoodNode(hood, { onSee, onRemove }) {
  const el = div("pop pop-hood");
  const mine = myHoodName(hood.id);
  const saw = Boolean(read(SEEN_KEY(hood.id)));

  const see = document.createElement("button");
  see.type = "button";
  see.className = "lit-btn hood-see";
  const label = hood.ok ? "✨ I drove it too" : "✨ I see it too";
  see.textContent = saw ? "Thanks! ✨" : mine ? "🏘️ You tagged this" : label;
  see.disabled = saw || Boolean(mine);
  see.addEventListener("click", () => {
    see.disabled = true;
    see.textContent = "Thanks! ✨";
    see.classList.add("pulse");
    onSee(hood).catch(() => {
      see.disabled = false;
      see.textContent = label;
      see.classList.remove("pulse");
    });
  });

  if (hood.ok) {
    el.appendChild(div("pop-kind", "🏘️ Lit neighborhood"));
    el.appendChild(div("pop-title display", hood.n));
    const c = hood.c || 1;
    el.appendChild(div("pop-meta", c === 1 ? "1 person says the whole area is lit" : `${c} people say the whole area is lit`));
    el.appendChild(div("lit-ago", seen(hood.u || hood.t)));
    el.appendChild(see);
  } else {
    el.appendChild(div("pop-kind", "🏘️ Lit neighborhood?"));
    const box = div("pop-pending");
    if (mine) {
      box.appendChild(div("pop-pending-text", `You tagged this ${mine}. It glows with its name once someone else confirms it.`));
    } else {
      box.appendChild(div("pop-pending-text", "Someone says this whole area is lit up. Been through it? Confirm it and it goes on the map with its name."));
      box.appendChild(see);
    }
    el.appendChild(box);
  }

  const a = document.createElement("a");
  a.className = "pop-dir";
  a.href = `https://www.google.com/maps/dir/?api=1&destination=${hood.lat.toFixed(5)},${hood.lng.toFixed(5)}`;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = "Directions →";
  el.appendChild(a);

  if (onRemove) {
    const rm = document.createElement("button");
    rm.type = "button";
    rm.className = "rm-btn";
    rm.textContent = "Remove neighborhood";
    rm.addEventListener("click", () => {
      if (!window.confirm("Remove this neighborhood from the map for everyone?")) return;
      rm.disabled = true;
      rm.textContent = "Removing…";
      onRemove(hood).catch(() => {
        rm.disabled = false;
        rm.textContent = "Remove neighborhood";
      });
    });
    el.appendChild(rm);
  }
  return el;
}
