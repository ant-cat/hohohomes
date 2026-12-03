"use client";

import { useEffect, useState } from "react";
import { Caveat } from "next/font/google";

// A handwriting font just for this note. Loaded only when the note shows.
const hand = Caveat({ subsets: ["latin"], weight: "700", display: "swap", preload: false });

// A little hand-drawn note that floats above the dock when the map is looking at a dark patch:
// "Pin lights that you see!" with a loopy arrow down to the add button. It writes itself in,
// bobs gently, and fades away the moment the visitor touches anything (LightsMap decides when).
export default function EmptyNudge({ show }) {
  const [state, setState] = useState(show ? "in" : "gone");

  useEffect(() => {
    if (show) {
      setState("in");
      return;
    }
    setState((s) => (s === "gone" ? s : "out"));
    const t = setTimeout(() => setState("gone"), 450);
    return () => clearTimeout(t);
  }, [show]);

  if (state === "gone") return null;
  return (
    <div className={`nudge${state === "out" ? " out" : ""}`} role="status">
      <div className="nudge-bob">
        <p className={`nudge-text ${hand.className}`}>
          <span>Pin lights</span>
          <span>that you see!</span>
        </p>
        <svg className="nudge-arrow" viewBox="0 0 240 100" aria-hidden="true">
          <path
            className="nudge-line"
            pathLength="1"
            d="M112 18c30-12 78-12 87 8 6 14-10 22-17 13-7-10 8-20 19-11 10 9 6 34 2 66"
          />
          <path className="nudge-head" pathLength="1" d="M192 82l11 16 10-17" />
        </svg>
        <i className="nudge-spark s1" aria-hidden="true" />
        <i className="nudge-spark s2" aria-hidden="true" />
        <i className="nudge-spark s3" aria-hidden="true" />
      </div>
    </div>
  );
}
