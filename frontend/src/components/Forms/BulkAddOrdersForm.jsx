import React, { useMemo, useState } from "react";

function normalize(raw) {
  const parts = (raw || "").split(/\r?\n|,|\t/).map((s) => s.trim()).filter(Boolean);
  return Array.from(new Set(parts));
}

export default function BulkAddOrdersForm({ buyers, onSubmit, busy }) {
  const [buyer, setBuyer] = useState("");
  const [text, setText] = useState("");

  const count = useMemo(() => normalize(text).length, [text]);

  return (
    <div className="card" style={{ padding: 14 }}>
      <div className="h2">Add orders in bulk</div>
      <div className="small" style={{ marginTop: 4 }}>
        Paste order numbers (one per line). Assign them to a buyer account (must match eBay username).
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <label className="small">Buyer account</label>
          <select className="select" value={buyer} onChange={(e) => setBuyer(e.target.value)}>
            <option value="">Select buyer…</option>
            {(buyers || []).map((b) => (
              <option key={b._id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ minWidth: 220 }}>
          <label className="small">Detected count</label>
          <div className="input" style={{ display: "flex", alignItems: "center", height: 40 }}>
            <b>{count}</b>&nbsp;<span className="small">orders</span>
          </div>
        </div>

        <div style={{ minWidth: 180, alignSelf: "end" }}>
          <button
            className="btn primary"
            disabled={busy || !buyer || count === 0}
            onClick={() => onSubmit({ buyer_account: buyer, order_numbers: normalize(text) })}
          >
            {busy ? "Adding…" : "Add orders"}
          </button>
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        <textarea
          className="textarea"
          placeholder={"12-12345-12345\n34-54321-00000\n..."}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
    </div>
  );
}
