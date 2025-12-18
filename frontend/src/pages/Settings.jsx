import React, { useState } from "react";
import Shell from "../components/Layout/Shell";
import { getApiBase } from "../api/client";

export default function Settings({ token, setToken }) {
  const [local, setLocal] = useState(token);
  const [msg, setMsg] = useState("");

  return (
    <Shell title="Settings">
      <div className="card" style={{ padding: 14 }}>
        <div className="h2">API connection</div>
        <div className="small">Base URL: <b>{getApiBase()}</b></div>

        <div className="hr" />

        <label className="small">API token (Bearer)</label>
        <input className="input" value={local} onChange={(e) => setLocal(e.target.value)} />

        <div className="row" style={{ marginTop: 12 }}>
          <button
            className="btn primary"
            onClick={() => {
              setToken(local);
              setMsg("Saved token in browser storage.");
              setTimeout(() => setMsg(""), 2000);
            }}
          >
            Save
          </button>
          {msg ? <div className="toast">{msg}</div> : null}
        </div>

        <div className="hr" />
        <div className="h2">Chrome extension config</div>
        <div className="small">Set these values in `config.js` inside the extension.</div>
        <pre className="small" style={{ background: "rgba(15,23,42,0.03)", padding: 12, borderRadius: 12, border: "1px solid var(--border)" }}>
{`// config.js
const HECTOR_API_BASE = "${getApiBase()}";
const HECTOR_API_TOKEN = "${local || "dev-token-change-me"}";`}
        </pre>
      </div>
    </Shell>
  );
}
