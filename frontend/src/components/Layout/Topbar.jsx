import React from "react";
import { getApiBase } from "../../api/client";

export default function Topbar({ title, right }) {
  return (
    <header className="topbar">
      <div>
        <div className="h1">{title}</div>
        <div className="small">API: {getApiBase()}</div>
      </div>
      <div className="right">{right}</div>
    </header>
  );
}
