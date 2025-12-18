import React, { useCallback, useEffect, useMemo, useState } from "react";
import Shell from "../components/Layout/Shell";
import StatCard from "../components/Cards/StatCard";
import OrdersTable from "../components/Tables/OrdersTable";
import { dashboard as dashApi, listOrders } from "../api/orders";
import usePolling from "../hooks/usePolling";
import { fmtDate } from "../utils/formatters";

export default function Dashboard({ token }) {
  const [dash, setDash] = useState(null);
  const [recent, setRecent] = useState([]);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      setErr("");
      const d = await dashApi(token);
      setDash(d);
      const o = await listOrders(token, { limit: 20, page: 1 });
      setRecent(o.items || []);
    } catch (e) {
      setErr(e?.message || String(e));
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);
  usePolling(load, 15000, true);

  const byState = useMemo(() => {
    const map = {};
    (dash?.byState || []).forEach((x) => (map[x.state] = x.c));
    return map;
  }, [dash]);

  return (
    <Shell title="Dashboard">
      {err ? <div className="toast" style={{ borderColor: "rgba(220,38,38,0.3)", color: "#991b1b" }}>{err}</div> : null}

      <div className="row" style={{ marginTop: 10 }}>
        <StatCard label="Total orders" value={dash?.total ?? "-"} />
        <StatCard label="Pending" value={byState.pending ?? 0} hint="Waiting to be scraped" />
        <StatCard label="Parsed" value={byState.parsed ?? 0} hint="Scraped successfully" />
        <StatCard label="Failed" value={byState.failed ?? 0} hint="Not found / error" />
        <StatCard label="Claimed (in progress)" value={dash?.claimed ?? 0} hint="Claimed by extension" />
      </div>

      <div className="card" style={{ padding: 14, marginTop: 14 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="h2">Recent updates</div>
            <div className="small">Last updated: {fmtDate(dash?.lastUpdated)}</div>
          </div>
          <button className="btn" onClick={load}>Refresh</button>
        </div>

        <div style={{ marginTop: 12 }}>
          <OrdersTable items={recent} />
        </div>
      </div>
    </Shell>
  );
}
