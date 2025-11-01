// src/pages/Biller/OngoingOrders.jsx
import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/api";

const OngoingOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const branch = JSON.parse(localStorage.getItem("user") || "{}").branchCode;

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await axiosInstance.get(`/orders?status=ongoing`);
        setOrders(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load ongoing orders");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [branch]);

  return (
    <div
      className="page-transition"
      style={{
        padding: "20px",
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        borderRadius: "12px",
        minHeight: "100vh",
      }}
    >
      <h5
        style={{
          color: "#667eea",
          fontWeight: "bold",
          fontSize: "1.5rem",
          marginBottom: "20px",
        }}
      >
        ⏳ Ongoing Orders
      </h5>

      {error && (
        <div
          className="alert alert-warning alert-dismissible fade show alert-animated"
          role="alert"
          style={{
            borderRadius: "10px",
            border: "none",
            boxShadow: "0 4px 12px rgba(255, 193, 7, 0.2)",
          }}
        >
          <strong>⚠️ Warning:</strong> {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {loading ? (
        <div className="text-center p-5">
          <div
            className="spinner-border spinner-animated"
            role="status"
            style={{ color: "#667eea", width: "3rem", height: "3rem" }}
          >
            <span className="visually-hidden">Loading...</span>
          </div>
          <p
            style={{ marginTop: "15px", color: "#667eea", fontWeight: "bold" }}
          >
            Loading orders...
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div
          className="alert alert-info"
          style={{
            borderRadius: "10px",
            border: "none",
            background:
              "linear-gradient(135deg, rgba(23, 162, 184, 0.1) 0%, rgba(23, 162, 184, 0.05) 100%)",
          }}
        >
          📭 No ongoing orders
        </div>
      ) : (
        <div className="row">
          {orders.map((o) => (
            <div key={o._id} className="col-md-6 mb-4 stagger-item">
              <div
                className="card border-0 card-gradient hover-lift"
                style={{
                  borderRadius: "12px",
                  borderLeft: "4px solid #ffc107",
                }}
              >
                <div
                  className="card-header"
                  style={{
                    background:
                      "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                    color: "white",
                    borderRadius: "12px 12px 0 0",
                    fontWeight: "bold",
                  }}
                >
                  Order #{o.orderId}
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <strong style={{ color: "#667eea" }}>📦 Items:</strong>
                    <ul className="list-unstyled ms-3 mt-2">
                      {o.items?.map((it, idx) => (
                        <li
                          key={idx}
                          style={{ marginBottom: "8px", color: "#333" }}
                        >
                          <span style={{ fontWeight: "500" }}>
                            {it.itemName || it.name}
                          </span>{" "}
                          ×{" "}
                          <span
                            style={{ color: "#667eea", fontWeight: "bold" }}
                          >
                            {it.quantity}
                          </span>
                          {it.addons && it.addons.length > 0 && (
                            <small
                              className="text-muted d-block"
                              style={{ marginTop: "4px" }}
                            >
                              ✨ Addons:{" "}
                              {it.addons.map((a) => a.name).join(", ")}
                            </small>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <hr style={{ opacity: "0.3" }} />
                  <div className="mb-2">
                    <strong style={{ color: "#333" }}>💰 Total:</strong>{" "}
                    <span
                      style={{
                        color: "#667eea",
                        fontWeight: "bold",
                        fontSize: "1.1rem",
                      }}
                    >
                      ₹{o.totalAmount}
                    </span>
                  </div>
                  <div className="mb-2">
                    <strong style={{ color: "#333" }}>💳 Payment:</strong>{" "}
                    <span
                      className="badge"
                      style={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        padding: "6px 12px",
                      }}
                    >
                      {o.paymentMode}
                    </span>
                  </div>
                  <small className="text-muted">
                    🕐 Placed: {new Date(o.createdAt).toLocaleString()}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OngoingOrders;
