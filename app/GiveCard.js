"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { track } from "../lib/analytics";

// The Santa hat glows once someone has zoomed in on an area (or lit their first house), and keeps
// glowing until they open it once. Both are remembered per device for the season. A season runs
// from July to June, so Christmas 2026 and New Year 2027 share one key.
const READY_EVENT = "hh:give-ready";

function season() {
  const d = new Date();
  return d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
}
const readyKey = () => `hh:hat:ready:${season()}`;
const seenKey = () => `hh:hat:seen:${season()}`;

function get(key) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
function set(key) {
  try {
    localStorage.setItem(key, "1");
  } catch {}
}

// Call after someone zooms in on an area, or lights a house or block.
export function markGiveReady() {
  if (typeof window === "undefined" || get(readyKey())) return;
  set(readyKey());
  window.dispatchEvent(new Event(READY_EVENT));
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

// Same fixed bulbs as the welcome, so the two cards feel like a set.
const BULBS = Array.from({ length: 11 }, (_, i) => ({
  t: `${(1.6 + ((i * 7) % 5) * 0.25).toFixed(2)}s`,
  d: `${-(((i * 37) % 23) / 10).toFixed(1)}s`,
}));

function GiveSheet({ onClose }) {
  const cardRef = useRef(null);

  useEffect(() => {
    const back = document.activeElement;
    cardRef.current && cardRef.current.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab" && cardRef.current) {
        const items = [...cardRef.current.querySelectorAll("a, button")];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || !cardRef.current.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !cardRef.current.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      back && back.focus && back.focus();
    };
  }, [onClose]);

  return (
    <div className="welcome give-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={cardRef}
        tabIndex={-1}
        className="welcome-card give-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="give-title"
        aria-describedby="give-lead"
      >
        <div className="welcome-lights" aria-hidden="true">
          {BULBS.map((b, i) => (
            <i key={i} style={{ "--t": b.t, "--d": b.d }} />
          ))}
        </div>
        <span className="give-card-gift" aria-hidden="true">
          🎁
        </span>
        <h2 id="give-title">Brighten your community</h2>
        <p id="give-lead" className="welcome-lead">
          The lights are for everyone. Help a neighbor have a merry one too.
        </p>
        <ul className="give-list">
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
        <button type="button" className="welcome-go" onClick={onClose}>
          Back to the lights
        </button>
        <p className="give-note">Each link opens the charity's own site.</p>
        <footer className="hat-foot">
          <span className="hat-links">
            <a href="/about">How it works</a> · <a href="/lights">Lights by city</a>
          </span>
          <span className="hat-map">
            Map:{" "}
            <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">
              OpenFreeMap
            </a>{" "}
            <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">
              © OpenMapTiles
            </a>{" "}
            Data from{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
              OpenStreetMap
            </a>{" "}
            ·{" "}
            <a className="hat-by" href="https://ant.cat/writing/2026-11-21-hohohomes" target="_blank" rel="noopener">
              Created by Ant.Cat
            </a>
          </span>
        </footer>
      </div>
    </div>
  );
}

// The Santa hat in the corner. Tapping it opens the ways-to-help card, with the credits at the
// bottom. Once someone has zoomed in on an area it glows and wiggles with a gold dot, until they
// open it once.
export default function SantaHat() {
  const [fresh, setFresh] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const check = () => setFresh(get(readyKey()) && !get(seenKey()));
    check();
    window.addEventListener(READY_EVENT, check);
    return () => window.removeEventListener(READY_EVENT, check);
  }, []);

  const show = () => {
    track("give_open", { fresh: fresh ? "yes" : "no" });
    set(seenKey());
    setFresh(false);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        className={`credits-btn${fresh ? " fresh" : ""}`}
        onClick={show}
        aria-haspopup="dialog"
        aria-label={fresh ? "Brighten your community: ways to help, and about HoHoHomes" : "Ways to help, and about HoHoHomes"}
        title="Brighten your community"
      >
        <svg className="hat" width="26" height="26" viewBox="3.5 4.5 26 23" aria-hidden="true">
          <path d="M6 22C7 12 12 6 17 6c5 0 8.5 3 9.5 8L24 15c-1-3-3-4.5-5-4 2 3 3 7 3.5 11z" fill="#9c4a52" />
          <rect x="4.5" y="20.5" width="20" height="5.5" rx="2.75" fill="#e6dccb" />
          <circle cx="25.6" cy="16" r="3" fill="#e6dccb" />
        </svg>
        {fresh && <span className="give-dot" aria-hidden="true" />}
      </button>
      {open && createPortal(<GiveSheet onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
