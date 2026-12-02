"use client";

import { useEffect, useState } from "react";
import { isLaunchDay, phLink } from "../lib/productHunt";
import { track } from "../lib/analytics";

// "We're on Product Hunt today", under the top bar on launch day only. It checks the clock every
// minute, so it turns itself on and off without a deploy. Add ?ph=1 to the address to preview it.
export default function LaunchPill({ hidden }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("ph") === "1";
    const check = () => setOn(preview || isLaunchDay());
    check();
    if (preview) return;
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!on || hidden) return null;
  return (
    <div className="ph-row">
      <a
        className="ph-pill glass"
        href={phLink("launch_pill")}
        target="_blank"
        rel="noopener"
        onClick={() => track("product_hunt_pill")}
      >
        <span className="ph-mark" aria-hidden="true">
          P
        </span>
        <span>
          We&apos;re on <b>Product Hunt</b> today
        </span>
        <span className="ph-spark" aria-hidden="true">
          ✨
        </span>
      </a>
    </div>
  );
}
