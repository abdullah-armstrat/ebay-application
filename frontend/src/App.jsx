import React from "react";
import { Routes, Route } from "react-router-dom";
import useAuthToken from "./hooks/useAuthToken";

import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import BuyerAccounts from "./pages/BuyerAccounts";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

export default function App() {
  const { token, setToken } = useAuthToken();

  return (
    <Routes>
      <Route path="/" element={<Dashboard token={token} />} />
      <Route path="/orders" element={<Orders token={token} />} />
      <Route path="/orders/:id" element={<OrderDetail token={token} />} />
      <Route path="/buyers" element={<BuyerAccounts token={token} />} />
      <Route path="/settings" element={<Settings token={token} setToken={setToken} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
