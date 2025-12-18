import React from "react";
import { clamp } from "../../utils/formatters";

export default function ListingsTable({ items }) {
  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <table className="table">
        <thead>
          <tr>
            <th>Listing title</th>
            <th style={{ width: 160 }}>Seller</th>
            <th style={{ width: 170 }}>Tracking ID</th>
            <th style={{ width: 140 }}>Courier</th>
            <th style={{ width: 180 }}>Est. delivery</th>
            <th style={{ width: 180 }}>Returns</th>
          </tr>
        </thead>
        <tbody>
          {(items || []).map((l) => (
            <tr key={l._id}>
              <td title={l.title || ""}>{clamp(l.title || "-", 120)}</td>
              <td className="small">{l.seller_name || "-"}</td>
              <td className="small">{l.tracking_id || "-"}</td>
              <td className="small">{l.courier || "-"}</td>
              <td className="small">{l.est_delivery || "-"}</td>
              <td className="small">{l.returns || "-"}</td>
            </tr>
          ))}
          {!items?.length ? (
            <tr>
              <td colSpan={6} className="small" style={{ padding: 14 }}>
                No listings stored for this order yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
