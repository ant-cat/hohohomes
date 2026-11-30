"use client";

import { track } from "../lib/analytics";

// Each season's card can be closed for good, and comes back the next season.
// A season runs from July to June, so Christmas 2026 and New Year 2027 share one key.
function seasonKey() {
  const d = new Date();
  const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  return `hh:give:${y}`;
}

export function giveDismissed() {
  try {
    return localStorage.getItem(seasonKey()) === "closed";
  } catch {
    return false;
  }
}

export function rememberGiveDismissed() {
  try {
    localStorage.setItem(seasonKey(), "closed");
  } catch {}
}

export function forgetGiveDismissed() {
  try {
    localStorage.removeItem(seasonKey());
  } catch {}
}

// National finders that lead to a local program. Each one checked by hand on Nov 30, 2026.
const WAYS = [
  {
    id: "toys",
    e: "🧸",
    name: "Toys for Tots",
    what: "Drop off a new toy nearby",
    href: "https://www.toysfortots.org/find-your-local-chapter/",
  },
  {
    id: "angel",
    e: "👼",
    name: "Angel Tree",
    what: "Grant a child's Christmas wish",
    href: "https://www.salvationarmyusa.org/angel-tree/",
  },
  {
    id: "food",
    e: "🥫",
    name: "Your food bank",
    what: "Share a meal. Find yours by zip",
    href: "https://www.feedingamerica.org/find-your-local-foodbank",
  },
];

// A small card above the dock: light up your block, then brighten someone's Christmas.
export default function GiveCard({ open, onOpen, onDismiss }) {
  return (
    <section className={`give glass${open ? " open" : ""}`} aria-label="Brighten your community">
      <div className="give-head">
        <span className="give-gift" aria-hidden="true">
          🎁
        </span>
        <span className="give-words">
          <b>Brighten your community</b>
          <span>Toy drives, Angel Trees and food banks near you</span>
        </span>
        {!open && (
          <button
            type="button"
            className="give-more"
            aria-expanded="false"
            aria-controls="give-list"
            onClick={() => {
              track("give_open");
              onOpen();
            }}
          >
            Ways to help
          </button>
        )}
        <button
          type="button"
          className="give-x"
          aria-label="Close"
          onClick={() => {
            track("give_dismiss", { open: open ? "yes" : "no" });
            onDismiss();
          }}
        >
          ✕
        </button>
      </div>
      {open && (
        <>
          <ul id="give-list" className="give-list">
            {WAYS.map((w, i) => (
              <li key={w.id} style={{ "--i": i }}>
                <a href={w.href} target="_blank" rel="noopener" onClick={() => track("give_link", { to: w.id })}>
                  <span className="e" aria-hidden="true">
                    {w.e}
                  </span>
                  <span className="give-way">
                    <b>{w.name}</b>
                    <span>{w.what}</span>
                  </span>
                  <span className="give-go" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="give-note">Each link opens the charity's own site.</p>
        </>
      )}
    </section>
  );
}
