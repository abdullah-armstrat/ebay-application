import React from "react";
import { Link } from "react-router-dom";
import { fmtDate, clamp } from "../../utils/formatters";
import { stateBadgeClass } from "../../utils/constants";

export default function OrdersTable({ items }) {
  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <table className="table">
        <thead>
          <tr>
            <th style={{ width: 150 }}>Order #</th>
            <th style={{ width: 120 }}>Buyer</th>
            <th style={{ width: 110 }}>State</th>
            <th>Status log</th>
            <th style={{ width: 190 }}>Last updated</th>
          </tr>
        </thead>
        <tbody>
          {(items || []).map((o) => (
            <tr key={o._id}>
              <td>
                <Link to={`/orders/${o._id}`} style={{ fontWeight: 800 }}>
                  {o.order_number}
                </Link>
              </td>
              <td>{o.buyer_account}</td>
              <td>
                <span className={stateBadgeClass(o.state)}>{o.state}</span>
              </td>
              <td className="small" title={o.status_log || ""}>
                {clamp(o.status_log || "-", 110)}
              </td>
              <td className="small">{fmtDate(o.updated_at)}</td>
            </tr>
          ))}
          {!items?.length ? (
            <tr>
              <td colSpan={5} className="small" style={{ padding: 14 }}>
                No orders found.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
