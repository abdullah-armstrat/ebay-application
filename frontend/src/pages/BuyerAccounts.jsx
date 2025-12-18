import React, { useCallback, useEffect, useState } from "react";
import Shell from "../components/Layout/Shell";
import BuyerAccountForm from "../components/Forms/BuyerAccountForm";
import { createBuyerAccount, deleteBuyerAccount, listBuyerAccounts } from "../api/buyerAccounts";

export default function BuyerAccounts({ token }) {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await listBuyerAccounts(token);
    setItems(res.items || []);
  }, [token]);

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        await load();
      } catch (e) {
        setErr(e?.message || String(e));
      }
    })();
  }, [load]);

  async function onCreate(name) {
    try {
      setBusy(true);
      setErr("");
      setMsg("");
      await createBuyerAccount(token, name);
      setMsg("Buyer account added.");
      await load();
    } catch (e) {
      setErr(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id) {
    if (!confirm("Delete this buyer account?")) return;
    try {
      setBusy(true);
      setErr("");
      setMsg("");
      await deleteBuyerAccount(token, id);
      setMsg("Deleted.");
      await load();
    } catch (e) {
      setErr(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Buyer accounts" right={<button className="btn" onClick={load}>Refresh</button>}>
      {err ? <div className="toast" style={{ borderColor: "rgba(220,38,38,0.3)", color: "#991b1b" }}>{err}</div> : null}
      {msg ? <div className="toast" style={{ borderColor: "rgba(22,163,74,0.25)", color: "#166534" }}>{msg}</div> : null}

      <BuyerAccountForm onCreate={onCreate} busy={busy} />

      <div className="card" style={{ padding: 14, marginTop: 14 }}>
        <div className="h2">Existing accounts</div>
        <div className="small">These names must match the eBay account usernames.</div>

        <div style={{ marginTop: 12, overflow: "hidden" }} className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th style={{ width: 220 }}>Created</th>
                <th style={{ width: 120 }}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => (
                <tr key={b._id}>
                  <td style={{ fontWeight: 800 }}>{b.name}</td>
                  <td className="small">{b.created_at}</td>
                  <td>
                    <button className="btn danger" disabled={busy} onClick={() => onDelete(b._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!items.length ? (
                <tr>
                  <td colSpan={3} className="small" style={{ padding: 14 }}>
                    No buyer accounts yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}
