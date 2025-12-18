import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Shell from "../components/Layout/Shell";
import ListingsTable from "../components/Tables/ListingsTable";
import { getOrder, resetOrder, trackingPlaceholder } from "../api/orders";
import { fmtDate } from "../utils/formatters";
import { stateBadgeClass } from "../utils/constants";

/**
 * Expected API shape from backend:
 * GET /api/orders/:id/tracking  -> { ok: true, trackers: [ { tracking_id, courier, status, message, events: [...] } ] }
 * We also support legacy placeholder shapes to avoid UI breakage.
 */

function safeArray(v) {
  return Array.isArray(v) ? v : [];
}

function normString(v) {
  return String(v ?? "").trim();
}

function pickTrackerStatus(t) {
  return (
    normString(t?.status) ||
    normString(t?.state) ||
    normString(t?.tracking_status) ||
    ""
  );
}

function pickTrackerMessage(t) {
  return (
    normString(t?.message) ||
    normString(t?.error) ||
    normString(t?.detail) ||
    ""
  );
}

function parseDateLike(v) {
  const s = normString(v);
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleString();
}

function statusPillClass(status) {
  const s = normString(status).toLowerCase();
  if (!s) return "pill";
  if (s.includes("delivered")) return "pill ok";
  if (s.includes("error") || s.includes("failed")) return "pill err";
  if (s.includes("out_for_delivery") || s.includes("out for delivery")) return "pill warn";
  if (s.includes("in_transit") || s.includes("in transit")) return "pill";
  if (s.includes("pre_transit") || s.includes("pre transit")) return "pill";
  return "pill";
}

function normalizeTrackingResponse(tr) {
  // Current: { ok: true, trackers: [...] }
  if (tr && typeof tr === "object" && Array.isArray(tr.trackers)) {
    return { ok: !!tr.ok, trackers: tr.trackers };
  }

  // Legacy placeholder: { ok: true, trackers: [...] } or { trackers: [...] }
  if (tr && typeof tr === "object" && Array.isArray(tr.items)) {
    return { ok: true, trackers: tr.items };
  }

  // If backend mistakenly returns an array
  if (Array.isArray(tr)) {
    return { ok: true, trackers: tr };
  }

  return { ok: !!tr?.ok, trackers: [] };
}

function normalizeEvents(events) {
  const list = safeArray(events);

  const mapped = list.map((e) => {
    const datetime = normString(e?.datetime || e?.time || e?.created_at || e?.createdAt || "");
    const status = normString(e?.status || e?.event || e?.type || "");
    const message = normString(e?.message || e?.description || e?.detail || "");
    const loc =
      e?.location ||
      e?.tracking_location ||
      e?.trackingLocation ||
      null;

    let where = "";
    if (loc && typeof loc === "object") {
      const city = normString(loc.city);
      const state = normString(loc.state);
      const zip = normString(loc.zip);
      const country = normString(loc.country);
      where = [city, state, zip, country].filter(Boolean).join(", ");
    } else if (typeof loc === "string") {
      where = normString(loc);
    }

    const carrierDetail =
      e?.carrier_detail ||
      e?.carrierDetail ||
      null;

    const carrierStatus = normString(carrierDetail?.status || carrierDetail?.status_description || "");

    return {
      datetime,
      status,
      message,
      where,
      carrierStatus,
      raw: e,
    };
  });

  // Sort newest first when datetime exists
  mapped.sort((a, b) => {
    const da = a.datetime ? new Date(a.datetime).getTime() : 0;
    const db = b.datetime ? new Date(b.datetime).getTime() : 0;
    return db - da;
  });

  return mapped;
}

function buildTrackersFromListings(listings) {
  // Fallback: show tracking IDs even if tracking API fails
  const uniq = new Map();
  for (const l of safeArray(listings)) {
    const tracking_id = normString(l?.tracking_id);
    if (!tracking_id) continue;
    const courier = normString(l?.courier);
    uniq.set(`${tracking_id}||${courier}`, {
      tracking_id,
      courier,
      status: "",
      message: "",
      events: [],
    });
  }
  return Array.from(uniq.values());
}

export default function OrderDetail({ token }) {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [trackingResp, setTrackingResp] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const data = await getOrder(token, id);
    setItem(data.item);

    setTrackingLoading(true);
    try {
      const tr = await trackingPlaceholder(token, id);
      setTrackingResp(tr);
    } finally {
      setTrackingLoading(false);
    }
  }, [token, id]);

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        setMsg("");
        await load();
      } catch (e) {
        setErr(e?.message || String(e));
      }
    })();
  }, [load]);

  async function onReset() {
    try {
      setErr("");
      setMsg("");
      await resetOrder(token, id);
      setMsg("Order reset to pending.");
      await load();
    } catch (e) {
      setErr(e?.message || String(e));
    }
  }

  const normalizedTracking = useMemo(() => {
    const norm = normalizeTrackingResponse(trackingResp);
    let trackers = safeArray(norm.trackers);

    // If API returned nothing but we have listing tracking IDs, show them anyway
    if ((!trackers || trackers.length === 0) && item?.listings?.length) {
      trackers = buildTrackersFromListings(item.listings);
    }

    // Normalize each tracker
    const clean = trackers.map((t) => {
      const tracking_id = normString(t?.tracking_id || t?.tracking_code || t?.code || "");
      const courier = normString(t?.courier || t?.carrier || "");
      const status = pickTrackerStatus(t);
      const message = pickTrackerMessage(t);
      const events = normalizeEvents(t?.events || t?.tracking_details || t?.trackingDetails || []);
      const public_url = normString(t?.public_url || t?.publicUrl || "");
      const easypost_tracker_id = normString(t?.easypost_tracker_id || t?.id || "");

      return {
        tracking_id,
        courier,
        status,
        message,
        events,
        public_url,
        easypost_tracker_id,
        raw: t,
      };
    });

    return { ok: !!norm.ok, trackers: clean };
  }, [trackingResp, item]);

  return (
    <Shell
      title="Order detail"
      right={
        <div className="row">
          <Link className="btn" to="/orders">Back</Link>
          <button className="btn" onClick={load}>Refresh</button>
          <button className="btn danger" onClick={onReset}>Reset to pending</button>
        </div>
      }
    >
      {/* Local styles for pills + tracking UI (uses your existing light UI palette) */}
      <style>{`
        .pill{
          display:inline-flex;
          align-items:center;
          gap:8px;
          border:1px solid rgba(15,23,42,0.10);
          background: rgba(15,23,42,0.03);
          color:#0f172a;
          padding:6px 10px;
          border-radius:999px;
          font-size:12px;
          font-weight:700;
          line-height:1;
          white-space:nowrap;
        }
        .pill.ok{
          border-color: rgba(22,163,74,0.25);
          background: rgba(22,163,74,0.08);
          color:#166534;
        }
        .pill.warn{
          border-color: rgba(245,158,11,0.25);
          background: rgba(245,158,11,0.10);
          color:#92400e;
        }
        .pill.err{
          border-color: rgba(220,38,38,0.25);
          background: rgba(220,38,38,0.08);
          color:#991b1b;
        }
        .dot{
          width:8px; height:8px; border-radius:999px;
          background: rgba(15,23,42,0.35);
        }
        .pill.ok .dot{ background: #16a34a; }
        .pill.warn .dot{ background: #f59e0b; }
        .pill.err .dot{ background: #ef4444; }
        .mono{
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
        }
        .events{
          margin-top:10px;
          border:1px solid rgba(15,23,42,0.10);
          border-radius:12px;
          overflow:hidden;
        }
        .eventRow{
          display:grid;
          grid-template-columns: 170px 150px 1fr;
          gap:10px;
          padding:10px 12px;
          border-top:1px solid rgba(15,23,42,0.08);
          align-items:start;
          background:#fff;
        }
        .eventRow:first-child{ border-top:none; }
        .eventTime{ color:#334155; font-size:12px; font-weight:700; }
        .eventStatus{ font-size:12px; font-weight:800; color:#0f172a; }
        .eventMsg{ color:#475569; font-size:12px; }
        .eventWhere{ color:#64748b; font-size:12px; margin-top:3px; }
        .trackerHeader{
          display:flex;
          justify-content:space-between;
          gap:10px;
          flex-wrap:wrap;
          align-items:center;
        }
        .trackerMeta{
          display:flex;
          gap:8px;
          flex-wrap:wrap;
          align-items:center;
        }
        .trackerCard{
          border:1px solid rgba(15,23,42,0.10);
          border-radius:14px;
          padding:12px;
          margin-top:12px;
          background:#fff;
        }
        .smallBtn{
          border:1px solid rgba(15,23,42,0.12);
          background:#fff;
          padding:6px 10px;
          border-radius:10px;
          font-weight:800;
          font-size:12px;
          cursor:pointer;
        }
        .smallBtn:hover{ background: rgba(15,23,42,0.03); }
      `}</style>

      {err ? (
        <div className="toast" style={{ borderColor: "rgba(220,38,38,0.3)", color: "#991b1b" }}>
          {err}
        </div>
      ) : null}

      {msg ? (
        <div className="toast" style={{ borderColor: "rgba(22,163,74,0.25)", color: "#166534" }}>
          {msg}
        </div>
      ) : null}

      {!item ? (
        <div className="card" style={{ padding: 14 }}>Loading…</div>
      ) : (
        <>
          <div className="card" style={{ padding: 14 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <div className="h2">Order #{item.order_number}</div>
                <div className="small">Buyer: <b>{item.buyer_account}</b></div>
              </div>
              <div className="row">
                <span className={stateBadgeClass(item.state)}>{item.state}</span>
              </div>
            </div>

            <div className="hr" />

            <div className="row">
              <div style={{ minWidth: 260 }}>
                <div className="small">Status log</div>
                <div style={{ fontWeight: 700 }}>{item.status_log || "-"}</div>
              </div>
              <div style={{ minWidth: 240 }}>
                <div className="small">Last updated</div>
                <div style={{ fontWeight: 700 }}>{fmtDate(item.updated_at)}</div>
              </div>
              <div style={{ minWidth: 240 }}>
                <div className="small">Claimed by</div>
                <div style={{ fontWeight: 700 }}>{item.claimed_by || "-"}</div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="card" style={{ padding: 14 }}>
              <div className="h2">Listings (scraped)</div>
              <div className="small">Stored per item in the order card.</div>
              <div style={{ marginTop: 12 }}>
                <ListingsTable items={item.listings} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="card" style={{ padding: 14 }}>
              <div className="trackerHeader">
                <div>
                  <div className="h2">Tracking (EasyPost)</div>
                  <div className="small">
                    {trackingLoading
                      ? "Loading live tracking…"
                      : "Tracking events are fetched from EasyPost per tracking ID."}
                  </div>
                </div>
                <div className="row">
                  <button className="smallBtn" onClick={load} title="Refresh order + tracking">
                    Refresh tracking
                  </button>
                </div>
              </div>

              <div className="hr" />

              {normalizedTracking.trackers.length === 0 ? (
                <div className="small">No tracking IDs found on this order yet.</div>
              ) : (
                normalizedTracking.trackers.map((t, idx) => {
                  const status = pickTrackerStatus(t);
                  const msg2 = pickTrackerMessage(t);
                  const events = safeArray(t.events);

                  return (
                    <div className="trackerCard" key={`${t.tracking_id || "trk"}-${idx}`}>
                      <div className="trackerHeader">
                        <div className="trackerMeta">
                          <span className="pill">
                            <span className="dot" />
                            <span className="mono">{t.tracking_id || "-"}</span>
                          </span>

                          <span className="pill">
                            <span className="dot" style={{ background: "rgba(37,99,235,0.55)" }} />
                            {t.courier || "Carrier: (unknown)"}
                          </span>

                          <span className={statusPillClass(status)}>
                            <span className="dot" />
                            {status || "status: unknown"}
                          </span>

                          {t.public_url ? (
                            <a
                              className="small"
                              href={t.public_url}
                              target="_blank"
                              rel="noreferrer"
                              style={{ fontWeight: 800, textDecoration: "none" }}
                            >
                              View public link →
                            </a>
                          ) : null}
                        </div>

                        {t.easypost_tracker_id ? (
                          <span className="small mono" style={{ color: "#94a3b8" }}>
                            tracker: {t.easypost_tracker_id}
                          </span>
                        ) : null}
                      </div>

                      {msg2 ? (
                        <div className="small" style={{ marginTop: 8, color: "#475569" }}>
                          {msg2}
                        </div>
                      ) : null}

                      {events.length === 0 ? (
                        <div className="small" style={{ marginTop: 10 }}>
                          No events yet (or carrier has not published scan history).
                        </div>
                      ) : (
                        <div className="events">
                          {events.map((e, i) => (
                            <div className="eventRow" key={`${t.tracking_id}-ev-${i}`}>
                              <div>
                                <div className="eventTime">{parseDateLike(e.datetime) || "-"}</div>
                                {e.where ? <div className="eventWhere">{e.where}</div> : null}
                              </div>

                              <div>
                                <div className="eventStatus">{e.status || "-"}</div>
                                {e.carrierStatus ? (
                                  <div className="eventWhere">{e.carrierStatus}</div>
                                ) : null}
                              </div>

                              <div className="eventMsg">
                                {e.message || "-"}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {/* Dev helper (can remove later) */}
              <details style={{ marginTop: 12 }}>
                <summary className="small" style={{ cursor: "pointer", color: "#64748b" }}>
                  Debug raw tracking JSON
                </summary>
                <pre className="small mono" style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(trackingResp || { status: "loading" }, null, 2)}
                </pre>
              </details>
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
