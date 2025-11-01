// src/components/OrderOverview.jsx
import React, { useEffect, useState, useCallback } from "react";
import axiosInstance from "../api/api";
import { connectSocket, getSocket } from "../utils/socket";
import { useAuth } from "../context/AuthContext";

/**
 * OrderOverview
 * - If `branchOverride` prop is given it will show orders for that branch.
 * - Otherwise:
 *    - biller: shows orders for the biller's branch (from auth)
 *    - admin: fetches orders for all branches (may be heavy — consider filtering)
 *
 * Props:
 *  - branchOverride (string) optional
 */
const OrderOverview = ({ branchOverride = "" }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const role = user?.role || "guest";
  const branchFromUser = user?.branchCode || "";

  // fetch orders helper
  const fetchOrdersForBranch = useCallback(async (branchCode) => {
    try {
      const { data } = await axiosInstance.get(
        `/orders?branchCode=${branchCode}`
      );
      return data || [];
    } catch (err) {
      console.error("Fetch orders failed for branch", branchCode, err);
      return [];
    }
  }, []);

  // main fetch
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      if (branchOverride) {
        const all = await fetchOrdersForBranch(branchOverride);
        setOrders(all);
      } else if (role === "biller") {
        const all = await fetchOrdersForBranch(branchFromUser);
        setOrders(all);
      } else if (role === "admin") {
        // admin: fetch for every branch
        // get branch list then fetch per branch
        const { data: branches } = await axiosInstance.get("/branches");
        const results = await Promise.all(
          branches.map((b) => fetchOrdersForBranch(b.branchCode))
        );
        // flatten and sort by date desc
        const flat = results
          .flat()
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(flat);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error("fetchOrders error", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [branchFromUser, branchOverride, fetchOrdersForBranch, role]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Socket setup for realtime updates
  useEffect(() => {
    const token = localStorage.getItem("token");
    const branchCode =
      branchOverride || (role === "biller" ? branchFromUser : "");
    const socket = connectSocket({
      apiUrl: import.meta.env.VITE_API_URL || "http://localhost:5000",
      token,
      branchCode,
      role,
    });

    const handleCreated = (order) => {
      // if branchOverride set, only accept matching branch
      if (branchOverride && order.branchCode !== branchOverride) return;
      // biller should only get their branch (socket joins branch room already, but double-check)
      if (role === "biller" && order.branchCode !== branchFromUser) return;

      setOrders((prev) => {
        // prevent duplicates
        if (prev.some((p) => p._id === order._id)) {
          return prev
            .map((p) => (p._id === order._id ? order : p))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        return [order, ...prev].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      });
    };

    const handleUpdated = (order) => {
      if (branchOverride && order.branchCode !== branchOverride) return;
      if (role === "biller" && order.branchCode !== branchFromUser) return;

      setOrders((prev) => {
        const idx = prev.findIndex((p) => p._id === order._id);
        if (idx === -1)
          return [order, ...prev].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
        const copy = [...prev];
        copy[idx] = order;
        return copy.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      });
    };

    socket.on("order:created", handleCreated);
    socket.on("order:updated", handleUpdated);

    // also support legacy event name used earlier
    socket.on("new-order", handleCreated);
    socket.on("order-updated", handleUpdated);

    return () => {
      socket.off("order:created", handleCreated);
      socket.off("order:updated", handleUpdated);
      socket.off("new-order", handleCreated);
      socket.off("order-updated", handleUpdated);
      // do NOT disconnect socket here if other consumers rely on a shared socket
      // If you want to fully disconnect: getSocket()?.disconnect();
    };
  }, [branchFromUser, branchOverride, role]);

  // actions
  const changeStatus = async (id, status) => {
    try {
      await axios.put(`/orders/${id}/status`, { status });
      // optimistic local update
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status } : o))
      );
    } catch (err) {
      console.error("changeStatus error", err);
      alert("Failed to update status");
    }
  };

  const reprint = async (id) => {
    try {
      await axios.post(`/printer/reprint/${id}`);
      alert("Reprint request sent");
    } catch (err) {
      console.error("reprint error", err);
      alert("Reprint failed");
    }
  };

  const cancelOrder = async (id) => {
    // treat cancel as status update to 'cancelled'
    const ok = confirm("Are you sure you want to cancel this order?");
    if (!ok) return;
    await changeStatus(id, "cancelled");
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5>Orders Overview {branchOverride ? `— ${branchOverride}` : ""}</h5>
        <div>
          <button
            className="btn btn-sm btn-outline-secondary me-2"
            onClick={fetchOrders}
          >
            Refresh
          </button>
          <small className="text-muted">Role: {role}</small>
        </div>
      </div>

      {loading && <p>Loading orders...</p>}
      {!loading && orders.length === 0 && <p>No orders found.</p>}

      {!loading && orders.length > 0 && (
        <div className="list-group">
          {orders.map((o) => (
            <div key={o._id} className="list-group-item mb-2">
              <div className="d-flex justify-content-between">
                <div>
                  <strong>{o.orderId}</strong> &nbsp;
                  <span className="badge bg-info text-dark">
                    {o.branchCode}
                  </span>
                  <div className="small text-muted">
                    Placed: {new Date(o.createdAt).toLocaleString()}
                  </div>
                  <div className="mt-2">
                    {o.items?.map((it, idx) => (
                      <div key={idx} className="d-flex justify-content-between">
                        <div>
                          {it.itemName || it.name}{" "}
                          {it.addons?.length ? `(+${it.addons.join(",")})` : ""}
                          <small className="text-muted"> ×{it.quantity}</small>
                        </div>
                        <div>
                          ₹{((it.price || 0) * (it.quantity || 1)).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2">
                    <strong>Total: ₹{(o.totalAmount || 0).toFixed(2)}</strong>
                  </div>
                </div>

                <div className="text-end">
                  <div className="mb-2">
                    <span
                      className={`badge ${
                        o.status === "completed"
                          ? "bg-success"
                          : o.status === "cancelled"
                          ? "bg-danger"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {o.status}
                    </span>
                  </div>

                  <div className="btn-group-vertical">
                    {o.status !== "completed" && (
                      <button
                        className="btn btn-sm btn-success mb-1"
                        onClick={() => changeStatus(o._id, "completed")}
                      >
                        Mark Completed
                      </button>
                    )}
                    {o.status !== "cancelled" && (
                      <button
                        className="btn btn-sm btn-danger mb-1"
                        onClick={() => cancelOrder(o._id)}
                      >
                        Cancel Order
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => reprint(o._id)}
                    >
                      Reprint
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderOverview;
