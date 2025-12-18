import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Shell({ title, right, children }) {
  return (
    <div className="layout">
      <Sidebar />
      <main>
        <Topbar title={title} right={right} />
        <div className="container">{children}</div>
      </main>
    </div>
  );
}
