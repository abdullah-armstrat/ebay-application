import React, { useState } from "react";

export default function BuyerAccountForm({ onCreate, busy }) {
  const [name, setName] = useState("");

  return (
    <div className="card" style={{ padding: 14 }}>
      <div className="h2">Add buyer account</div>
      <div className="small" style={{ marginTop: 4 }}>
        Must match the logged-in eBay username exactly (the extension compares names).
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <input
            className="input"
            placeholder="e.g. regamers"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <button className="btn primary" disabled={busy || !name.trim()} onClick={() => onCreate(name)}>
          {busy ? "Saving…" : "Add"}
        </button>
      </div>
    </div>
  );
}
