"use client";

import { useCallback, useEffect, useState } from "react";
import { snapNear } from "../../../lib/region";

const errorOf = (data, fallback) => (data && typeof data.error === "string" ? data.error : fallback);

function ago(ms) {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 60) return m < 1 ? "just now" : `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

// Requests from the "Your home?" link on house cards. Remove takes the house off the map for
// everyone; Keep it clears the request and leaves the house. Both clear every request for that house.
export default function AdminRemovals({ adminKey, onBadKey }) {
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/removals", { headers: { "x-admin-key": adminKey }, cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.status === 403) return onBadKey();
      if (!res.ok || !data || !Array.isArray(data.requests)) throw new Error(errorOf(data, "Could not load requests, try again."));
      setRequests(data.requests);
    } catch (err) {
      setError(err.message);
    }
  }, [adminKey, onBadKey]);

  useEffect(() => {
    load();
  }, [load]);

  async function settle(r, action) {
    if (busy) return;
    if (action === "remove" && !r.gone && !window.confirm("Remove this house from the map for everyone?")) return;
    const k = `${r.cell}/${r.id}`;
    setBusy(k);
    setError("");
    try {
      const res = await fetch("/api/removals", {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ cell: r.cell, id: r.id, action }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 403) return onBadKey();
      if (!res.ok) throw new Error(errorOf(data, "Could not do that, try again."));
      setRequests((list) => list.filter((x) => `${x.cell}/${x.id}` !== k));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="admin-card admin-removals">
      <div className="admin-head">
        <h2>Removal requests</h2>
        {requests && requests.length ? <span className="admin-count">{requests.length}</span> : null}
      </div>
      {error ? <p className="admin-error" role="alert">{error}</p> : null}
      {!requests && !error ? <p className="admin-note">Loading…</p> : null}
      {requests && !requests.length ? <p className="admin-note">No requests right now.</p> : null}
      {requests && requests.length ? (
        <ul className="admin-sets">
          {requests.map((r) => {
            const k = `${r.cell}/${r.id}`;
            const h = r.house;
            const title = r.gone ? "Already off the map" : h.kind === "display" ? `⭐ ${h.name}` : "🏠 Home";
            return (
              <li key={k} className="admin-req">
                <div className="admin-req-top">
                  <b>{title}</b>
                  <small>
                    {r.count > 1 ? `${r.count} requests · ` : ""}
                    {ago(r.at)}
                    {h ? ` · seen by ${h.seen}` : ""}
                  </small>
                </div>
                {r.reasons.map((text, i) => (
                  <p key={i} className="admin-reason">“{text}”</p>
                ))}
                {h ? (
                  <p className="admin-view">
                    <a href={`/?near=${snapNear(h.lat, h.lng)}&z=15`} target="_blank" rel="noopener">
                      Area on HoHoHomes ↗
                    </a>
                    {" · "}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${h.lat.toFixed(5)},${h.lng.toFixed(5)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Exact spot ↗
                    </a>
                  </p>
                ) : null}
                <div className="admin-req-actions">
                  <button className="admin-keep" type="button" disabled={!!busy} onClick={() => settle(r, "dismiss")}>
                    {r.gone ? "Clear" : "Keep it"}
                  </button>
                  {r.gone ? null : (
                    <button className="admin-remove" type="button" disabled={!!busy} onClick={() => settle(r, "remove")}>
                      {busy === k ? "Removing…" : "Remove"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
