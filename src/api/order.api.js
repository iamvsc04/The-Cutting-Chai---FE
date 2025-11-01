// src/api/order.api.js
import axiosInstance from "./api";

// ---------------- CREATE ORDER ----------------
export const createOrder = async (orderData) => {
  const res = await axiosInstance.post("/orders", orderData);
  return res.data;
};

// ---------------- GET ALL ORDERS ----------------
export const getOrders = async () => {
  const res = await axiosInstance.get("/orders");
  return res.data;
};

// ---------------- UPDATE ORDER STATUS ----------------
export const updateOrderStatus = async (orderId, status) => {
  const res = await axiosInstance.put(`/orders/${orderId}/status`, { status });
  return res.data;
};

// ---------------- GET ONGOING ORDERS ----------------
export const getOngoingOrders = async () => {
  const res = await axiosInstance.get("/orders/ongoing");
  return res.data;
};

// ---------------- GET ORDERS BY DATE (optional) ----------------
export const getOrdersByDate = async (date) => {
  const res = await axiosInstance.get(`/orders/by-date/${date}`);
  return res.data;
};

export const getCompletedOrders = async () => {
  const res = await axiosInstance.get("/orders?status=completed");
  return res.data;
};

export const getCancelledOrders = async () => {
  const res = await axiosInstance.get("/orders?status=cancelled");
  return res.data;
};
