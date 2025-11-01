// src/context/BillerContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { connectSocket, disconnectSocket } from "../utils/socket";
import { getOrders, createOrder, updateOrderStatus } from "../api/order.api";

const BillerContext = createContext(null);

export const BillerProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ---------------- SOCKET HANDLING ----------------
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const token = localStorage.getItem("token");
    const branchCode = storedUser.branchCode;
    const role = storedUser.role;

    if (!token) return;

    const socket = connectSocket({
      apiUrl: import.meta.env.VITE_API_URL || "http://localhost:5000",
      token,
      branchCode,
      role,
    });

    socket.on("connect", () => setSocketConnected(true));
    socket.on("disconnect", () => setSocketConnected(false));

    const onNewOrder = (order) => {
      setOrders((prev) => [order, ...prev].slice(0, 200));
    };

    const onOrderUpdated = (order) => {
      setOrders((prev) => {
        const idx = prev.findIndex((p) => p._id === order._id);
        if (idx === -1) return [order, ...prev];
        const copy = [...prev];
        copy[idx] = order;
        return copy;
      });
    };

    socket.on("order:created", onNewOrder);
    socket.on("order:updated", onOrderUpdated);

    return () => {
      socket.off("order:created", onNewOrder);
      socket.off("order:updated", onOrderUpdated);
      disconnectSocket();
    };
  }, []);

  // ---------------- FETCH INITIAL ORDERS ----------------
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- CREATE NEW ORDER ----------------
  const handleCreateOrder = async (payload) => {
    try {
      const order = await createOrder(payload);
      setOrders((prev) => [order, ...prev]);
      return order;
    } catch (err) {
      setError(err.message || "Failed to create order");
      throw err;
    }
  };

  // ---------------- UPDATE ORDER STATUS ----------------
  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
      return updated;
    } catch (err) {
      setError(err.message || "Failed to update order");
      throw err;
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <BillerContext.Provider
      value={{
        orders,
        socketConnected,
        loading,
        error,
        fetchOrders,
        createOrder: handleCreateOrder,
        updateOrderStatus: handleUpdateOrderStatus,
      }}
    >
      {children}
    </BillerContext.Provider>
  );
};

// ✅ Hook export
export const useBiller = () => useContext(BillerContext);

// ✅ Context export (fixes "does not provide an export named 'BillerContext'")
export { BillerContext };
