// src/context/AdminContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { connectSocket, disconnectSocket, getSocket } from "../utils/socket";
import axiosInstance from "../api/api";

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [lowStockAlerts, setLowStockAlerts] = useState([]);
  const [orderNotifications, setOrderNotifications] = useState([]);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const token = localStorage.getItem("token");
    const branchCode = storedUser.branchCode;
    const role = storedUser.role;

    // connect socket as admin
    const socket = connectSocket({
      apiUrl: import.meta.env.VITE_API_URL || "http://localhost:5000",
      token,
      branchCode: "", // admins may want all
      role,
    });

    const onLowStock = (data) => {
      setLowStockAlerts((prev) => [data, ...prev].slice(0, 20));
    };

    const onOrderCreated = (order) => {
      setOrderNotifications((prev) => [order, ...prev].slice(0, 50));
    };

    socket.on("low-stock-alert", onLowStock);
    socket.on("order:created", onOrderCreated);
    socket.on("order:updated", (o) => onOrderCreated(o));

    return () => {
      if (socket) {
        socket.off("low-stock-alert", onLowStock);
        socket.off("order:created", onOrderCreated);
        socket.off("order:updated", onOrderCreated);
        disconnectSocket();
      }
    };
  }, []);

  const clearLowStock = (index) => {
    setLowStockAlerts((s) => s.filter((_it, i) => i !== index));
  };

  const refreshBranchesStock = async () => {
    // example helper: fetch all branch stocks (admin)
    try {
      const { data } = await axios.get("/branches");
      return data;
    } catch (err) {
      console.error("refreshBranchesStock err", err);
      return [];
    }
  };

  return (
    <AdminContext.Provider
      value={{
        lowStockAlerts,
        orderNotifications,
        clearLowStock,
        refreshBranchesStock,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);
