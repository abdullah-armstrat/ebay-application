import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="dot" />
        <div>
          <div style={{ fontWeight: 900 }}>eBay Scraper</div>
          <div className="small">Admin dashboard</div>
        </div>
      </div>

      <nav className="nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Dashboard
        </NavLink>
        <NavLink to="/orders" className={({ isActive }) => (isActive ? "active" : "")}>
          Orders
        </NavLink>
        <NavLink to="/buyers" className={({ isActive }) => (isActive ? "active" : "")}>
          Buyer accounts
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => (isActive ? "active" : "")}>
          Settings
        </NavLink>
      </nav>

      <div className="hr" />
      <div className="small">
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Extension contract</div>
        <div>GET /health</div>
        <div>GET /api/buyer-accounts</div>
        <div>POST /api/orders/claim</div>
        <div>POST /api/orders/:id/report</div>
      </div>
    </aside>
  );
}
