import React from "react";
import { Link } from "react-router-dom";
import Shell from "../components/Layout/Shell";

export default function NotFound() {
  return (
    <Shell title="Not found">
      <div className="card" style={{ padding: 14 }}>
        <div className="h2">404</div>
        <div className="small">That page doesn't exist.</div>
        <div style={{ marginTop: 12 }}>
          <Link className="btn primary" to="/">Go to dashboard</Link>
        </div>
      </div>
    </Shell>
  );
}
