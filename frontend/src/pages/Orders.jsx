import React, { useCallback, useEffect, useState } from "react";
import Shell from "../components/Layout/Shell";
import OrdersTable from "../components/Tables/OrdersTable";
import BulkAddOrdersForm from "../components/Forms/BulkAddOrdersForm";
import { listBuyerAccounts } from "../api/buyerAccounts";
import { bulkAddOrders, listOrders } from "../api/orders";
import { STATES } from "../utils/constants";

export default function Orders({ token }) {
  const [buyers, setBuyers] = useState([]);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const [q, setQ] = useState("");
  const [buyer, setBuyer] = useState("");
  const [state, setState] = useState("");
  const [page, setPage] = useState(1);

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const loadBuyers = useCallback(async () => {
    const b = await listBuyerAccounts(token);
    setBuyers(b.items || []);
  }, [token]);

  const loadOrders = useCallback(async () => {
    const data = await listOrders(token, { q, buyer_account: buyer, state, page, limit: 50 });
    setItems(data.items || []);
    setTotal(data.total || 0);
  }, [token, q, buyer, state, page]);

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        await loadBuyers();
        await loadOrders();
      } catch (e) {
        setErr(e?.message || String(e));
      }
    })();
  }, [loadBuyers, loadOrders]);

  async function onBulkAdd(payload) {
    try {
      setBusy(true);
      setErr("");
      setMsg("");
      const res = await bulkAddOrders(token, payload);
      setMsg(`Added ${res.created_count} new orders (duplicates ignored).`);
      await loadOrders();
    } catch (e) {
      setErr(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell
      title="Orders"
      right={
        <div className="row">
          <button className="btn" onClick={loadOrders}>Refresh</button>
        </div>
      }
    >
      {err ? <div className="toast" style={{ borderColor: "rgba(220,38,38,0.3)", color: "#991b1b" }}>{err}</div> : null}
      {msg ? <div className="toast" style={{ borderColor: "rgba(22,163,74,0.25)", color: "#166534" }}>{msg}</div> : null}

      <BulkAddOrdersForm buyers={buyers} onSubmit={onBulkAdd} busy={busy} />

      <div className="card" style={{ padding: 14, marginTop: 14 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="h2">Order list</div>
            <div className="small">{total} total</div>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <input className="input" style={{ width: 220 }} placeholder="Search order # / status…" value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} />
            <select className="select" style={{ width: 180 }} value={buyer} onChange={(e) => { setPage(1); setBuyer(e.target.value); }}>
              <option value="">All buyers</option>
              {buyers.map((b) => <option key={b._id} value={b.name}>{b.name}</option>)}
            </select>
            <select className="select" style={{ width: 160 }} value={state} onChange={(e) => { setPage(1); setState(e.target.value); }}>
              {STATES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <button className="btn" onClick={loadOrders}>Apply</button>
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <OrdersTable items={items} />
        </div>

        <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
          <div className="small">Page {page}</div>
          <div className="row">
            <button className="btn" disabled={page <= 1} onClick={() => setPage((p) => Math.max(p - 1, 1))}>Prev</button>
            <button className="btn" disabled={page * 50 >= total} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        </div>
      </div>
    </Shell>
  );
}
