// src/pages/Biller/Orders.jsx
import { useState, useEffect } from "react";
import axiosInstance from "../../api/api";

const Orders = () => {
  const [ongoing, setOngoing] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [activeTab, setActiveTab] = useState("ongoing");

  const fetchOrders = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const branch = user.branchCode;

    const { data } = await axiosInstance.get(`/orders/branch/${branch}`);
    setOngoing(data.filter((o) => o.status === "Ongoing"));
    setCompleted(data.filter((o) => o.status === "Completed"));
  };

  const cancelOrder = async (id) => {
    await axiosInstance.put(`/orders/${id}/cancel`);
    fetchOrders();
  };

  const reprintOrder = async (id) => {
    await axiosInstance.get(`/printer/reprint/${id}`);
    alert("Reprinting bill...");
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const ordersToShow = activeTab === "ongoing" ? ongoing : completed;

  return (
    <div>
      <h4>Orders</h4>
      <div className="mb-3">
        <button
          className={`btn me-2 ${
            activeTab === "ongoing" ? "btn-primary" : "btn-outline-primary"
          }`}
          onClick={() => setActiveTab("ongoing")}
        >
          Ongoing
        </button>
        <button
          className={`btn ${
            activeTab === "completed" ? "btn-primary" : "btn-outline-primary"
          }`}
          onClick={() => setActiveTab("completed")}
        >
          Completed
        </button>
      </div>

      <table className="table table-hover">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {ordersToShow.map((o) => (
            <tr key={o._id}>
              <td>{o.orderId}</td>
              <td>₹{o.totalAmount}</td>
              <td>{o.status}</td>
              <td>
                {activeTab === "ongoing" && (
                  <>
                    <button
                      className="btn btn-sm btn-danger me-2"
                      onClick={() => cancelOrder(o._id)}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => reprintOrder(o._id)}
                    >
                      Reprint
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Orders;
