import { VIBES, FRESH_MS, lastLit, isShowstopper } from "../lib/vibes";
import { isDisplay, isPendingDisplay, displayPhase, dateRange, shortDay, nightsOf, nextNight } from "../lib/displays";

const LIT_KEY = (id) => `hh:lit:${id}`;
const WOW_KEY = (id) => `hh:wow:${id}`;
const WOW_WINDOW = 12 * 60 * 60 * 1000;
const DISP_KEY = (id) => `hh:disp:${id}`;
const DISP_WINDOW = 14 * 24 * 60 * 60 * 1000;
const MINE_WINDOW = 6 * 60 * 60 * 1000;
const ASKED_KEY = (id) => `hh:rm:${id}`;

function short(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  return `${Math.round(m / 60)}h ago`;
}

export function litLabel(ms) {
  if (!ms) return "Not confirmed yet";
  const age = Date.now() - ms;
  if (age < 24 * 60 * 60 * 1000) return `Confirmed ${short(age)}`;
  const d = Math.max(1, Math.round(age / 86400000));
  return `Last lit ${d} day${d === 1 ? "" : "s"} ago`;
}

export function isFresh(p, now = Date.now()) {
  return now - lastLit(p) < FRESH_MS;
}

export function confirmedByMe(id) {
  try {
    return Date.now() - Number(localStorage.getItem(LIT_KEY(id)) || 0) < MINE_WINDOW;
  } catch {
    return false;
  }
}

export function rememberConfirmed(id) {
  try {
    localStorage.setItem(LIT_KEY(id), String(Date.now()));
  } catch {}
}

export function votedByMe(id) {
  try {
    return Date.now() - Number(localStorage.getItem(WOW_KEY(id)) || 0) < WOW_WINDOW;
  } catch {
    return false;
  }
}

export function rememberVoted(id) {
  try {
    localStorage.setItem(WOW_KEY(id), String(Date.now()));
  } catch {}
}

// A display you named on this phone, so its card can say so while it waits for a second look.
export function rememberMyDisplay(id, name) {
  try {
    localStorage.setItem(DISP_KEY(id), JSON.stringify({ n: name, at: Date.now() }));
  } catch {}
}

export function forgetMyDisplay(id) {
  try {
    localStorage.removeItem(DISP_KEY(id));
  } catch {}
}

function myDisplay(id) {
  try {
    const d = JSON.parse(localStorage.getItem(DISP_KEY(id)) || "null");
    return d && Date.now() - d.at < DISP_WINDOW ? d.n : "";
  } catch {
    return "";
  }
}

const wowText = (n) => `🤩 ${n} ${n === 1 ? "person says" : "people say"} it's worth the drive`;

function div(cls, text) {
  const el = document.createElement("div");
  el.className = cls;
  if (text) el.textContent = text;
  return el;
}

// The card shown when someone taps a house.
export function popupNode(pin, { onLit, onWow, onSeeDisplay, onRemove, onAskRemove }) {
  const el = div("pop");

  // Only ever celebrate upward: Showstoppers get a badge, every other house is simply "Lights!".
  const show = isShowstopper(pin);
  const c = pin.c || 1;
  const phase = isDisplay(pin) ? displayPhase(pin.d) : "";
  if (isDisplay(pin)) {
    el.classList.add("pop-display");
    if (phase === "soon" || phase === "over") el.classList.add("pop-soon");
    el.appendChild(div("pop-kind", show ? "⭐ Public display · 🤩 Showstopper" : "⭐ Public display"));
    el.appendChild(div("pop-title display", pin.d.n));
    // Its season: "Nov 27 – Jan 3 · 6-10 PM", with a note when it hasn't started or has ended.
    const range = dateRange(pin.d);
    const when = [range, pin.d.h].filter(Boolean).join(" · ");
    const nights = nightsOf(pin.d);
    if (nights) {
      // A one-night or select-nights event: say plainly whether tonight's the night.
      const one = nights.length === 1;
      const next = nextNight(pin.d);
      if (phase === "tonight") el.appendChild(div("pop-phase tonight", one ? "✨ Tonight only" : "✨ On tonight"));
      else if (phase === "soon" && next) el.appendChild(div("pop-phase", one ? `One night only · ${shortDay(next)}` : `Next night · ${shortDay(next)}`));
      else if (phase === "over") el.appendChild(div("pop-phase", one ? "That was the night. See you next year" : "All done for this season"));
    } else {
      if (phase === "soon" && pin.d.f) el.appendChild(div("pop-phase", `Not lit yet · starts ${shortDay(pin.d.f)}`));
      if (phase === "over") el.appendChild(div("pop-phase", "Done for this season"));
    }
    if (when) el.appendChild(div("pop-when", `🗓️ ${when}`));
  } else {
    el.appendChild(div(`pop-title${show ? " show" : ""}`, show ? "🤩 Showstopper" : "✨ Lights!"));
  }
  el.appendChild(div("pop-meta", `Seen by ${c} ${c === 1 ? "person" : "people"}`));

  // A display someone named, waiting for a second pair of eyes. Its name stays hidden until then.
  if (isPendingDisplay(pin)) {
    const mine = myDisplay(pin.id);
    const box = div("pop-pending");
    if (mine) {
      box.appendChild(div("pop-pending-text", `⭐ You named this ${mine}. It shows as a public display once someone else confirms it.`));
    } else {
      box.appendChild(div("pop-pending-text", "⭐ Someone says this is a public display, like a farm, park or business. Is it?"));
      const see = document.createElement("button");
      see.type = "button";
      see.className = "see-btn";
      see.textContent = "I see this display too";
      see.addEventListener("click", () => {
        see.disabled = true;
        see.textContent = "Thanks! ⭐";
        see.classList.add("pulse");
        onSeeDisplay(pin.id).catch(() => {
          see.disabled = false;
          see.textContent = "I see this display too";
          see.classList.remove("pulse");
        });
      });
      box.appendChild(see);
    }
    el.appendChild(box);
  }
  const wowLine = div("pop-wow", pin.w ? wowText(pin.w) : "");
  if (!pin.w) wowLine.hidden = true;
  el.appendChild(wowLine);

  const tags = VIBES.filter((v) => pin.v && pin.v[v.id] > 0);
  if (tags.length) {
    const row = div("pop-vibes");
    for (const v of tags) {
      const n = pin.v[v.id];
      row.appendChild(div("pop-vibe", `${v.emoji} ${v.label}${n > 1 ? ` ×${n}` : ""}`));
    }
    el.appendChild(row);
  }

  for (const n of pin.n || []) el.appendChild(div("pop-note", `“${n}”`));

  const lit = div("pop-lit");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "lit-btn";
  const ago = div("lit-ago", litLabel(lastLit(pin)));
  if (!isFresh(pin)) ago.classList.add("stale");
  const mine = confirmedByMe(pin.id);
  btn.textContent = mine ? "Thanks! ✨" : "Lit Tonight ✨";
  btn.disabled = mine;
  btn.addEventListener("click", () => {
    btn.disabled = true;
    btn.textContent = "Thanks! ✨";
    btn.classList.add("pulse");
    ago.textContent = litLabel(Date.now());
    ago.classList.remove("stale");
    onLit(pin.id).catch(() => {
      btn.disabled = false;
      btn.textContent = "Lit Tonight ✨";
      btn.classList.remove("pulse");
      ago.textContent = litLabel(lastLit(pin));
    });
  });
  lit.appendChild(btn);
  lit.appendChild(ago);
  // Nothing to confirm before a display opens or after it closes.
  if (phase !== "soon" && phase !== "over") el.appendChild(lit);

  const wow = document.createElement("button");
  wow.type = "button";
  wow.className = "wow-btn";
  const voted = votedByMe(pin.id);
  wow.textContent = voted ? "🤩 You said it's worth the drive" : "🤩 Worth the Drive";
  wow.disabled = voted;
  wow.addEventListener("click", () => {
    wow.disabled = true;
    wow.textContent = "🤩 You said it's worth the drive";
    wow.classList.add("pulse");
    wowLine.hidden = false;
    wowLine.textContent = wowText((pin.w || 0) + 1);
    onWow(pin.id).catch(() => {
      wow.disabled = false;
      wow.textContent = "🤩 Worth the Drive";
      wow.classList.remove("pulse");
      wowLine.hidden = !pin.w;
      wowLine.textContent = pin.w ? wowText(pin.w) : "";
    });
  });
  el.appendChild(wow);

  const a = document.createElement("a");
  a.className = "pop-dir";
  a.href = `https://www.google.com/maps/dir/?api=1&destination=${pin.lat.toFixed(5)},${pin.lng.toFixed(5)}`;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = "Directions →";
  // Directions on the left, a quiet "Your home?" on the right, so the card stays the same height.
  const foot = div("pop-foot");
  foot.appendChild(a);
  if (onAskRemove && !onRemove) askRemoval(pin, foot, el, onAskRemove);
  el.appendChild(foot);

  // Only shown to the owner in admin mode.
  if (onRemove) {
    const rm = document.createElement("button");
    rm.type = "button";
    rm.className = "rm-btn";
    rm.textContent = "Remove house";
    rm.addEventListener("click", () => {
      if (!window.confirm("Remove this house from the map for everyone?")) return;
      rm.disabled = true;
      rm.textContent = "Removing…";
      onRemove(pin.id).catch(() => {
        rm.disabled = false;
        rm.textContent = "Remove house";
      });
    });
    el.appendChild(rm);
  }
  return el;
}

function askedToRemove(id) {
  try {
    return Boolean(localStorage.getItem(ASKED_KEY(id)));
  } catch {
    return false;
  }
}

function rememberAsked(id) {
  try {
    localStorage.setItem(ASKED_KEY(id), String(Date.now()));
  } catch {}
}

// "Your home?" opens a small form under the card: an optional note and Send. Nothing about the
// person is asked for. The owner sees the request on /admin and takes the house off from there.
function askRemoval(pin, foot, card, onAskRemove) {
  const home = !isDisplay(pin);
  if (askedToRemove(pin.id)) {
    foot.appendChild(div("pop-ask done", "Removal requested"));
    return;
  }
  const open = document.createElement("button");
  open.type = "button";
  open.className = "pop-ask";
  open.textContent = home ? "Your home?" : "Your place?";
  open.setAttribute("aria-expanded", "false");
  foot.appendChild(open);

  open.addEventListener("click", () => {
    if (card.querySelector(".ask-box")) return;
    open.setAttribute("aria-expanded", "true");
    open.hidden = true;
    const box = div("ask-box");
    box.appendChild(
      div("ask-text", home ? "Rather not have your home on the map? Ask and we'll take it off." : "Rather not have this place on the map? Ask and we'll take it off.")
    );
    const note = document.createElement("textarea");
    note.className = "ask-note";
    note.rows = 2;
    note.maxLength = 240;
    note.placeholder = "Anything we should know? (optional)";
    note.setAttribute("aria-label", "Anything we should know? (optional)");
    box.appendChild(note);
    const row = div("ask-row");
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "ask-cancel";
    cancel.textContent = "Never mind";
    const send = document.createElement("button");
    send.type = "button";
    send.className = "ask-send";
    send.textContent = "Ask to remove";
    row.appendChild(cancel);
    row.appendChild(send);
    box.appendChild(row);
    card.appendChild(box);
    note.focus({ preventScroll: true });

    cancel.addEventListener("click", () => {
      box.remove();
      open.hidden = false;
      open.setAttribute("aria-expanded", "false");
    });
    send.addEventListener("click", () => {
      send.disabled = true;
      cancel.disabled = true;
      send.textContent = "Sending…";
      onAskRemove(pin.id, note.value)
        .then(() => {
          rememberAsked(pin.id);
          box.replaceChildren(div("ask-thanks", "✨ Got it. We'll take a look soon."));
          box.classList.add("sent");
          open.replaceWith(div("pop-ask done", "Removal requested"));
        })
        .catch(() => {
          send.disabled = false;
          cancel.disabled = false;
          send.textContent = "Ask to remove";
        });
    });
  });
}
