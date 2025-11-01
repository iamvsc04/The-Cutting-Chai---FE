// src/pages/Biller/OrderSummaryModal.jsx
import React from "react";

const OrderSummaryModal = ({ order, onClose, onReprint }) => {
  if (!order) return null;

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{
        backgroundColor: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(2px)",
      }}
    >
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">🧾 Order Summary</h5>
            <button
              className="btn-close btn-close-white"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body">
            <h6>Order ID: {order.orderId}</h6>
            <p>
              <strong>Branch:</strong> {order.branchCode}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <span className="badge bg-warning text-dark">{order.status}</span>
            </p>

            <hr />
            <ul className="list-group mb-3">
              {order.items?.map((item, i) => (
                <li
                  key={i}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    {item.itemName || item.name} × {item.quantity}
                    {item.addons?.length > 0 && (
                      <small className="text-muted d-block">
                        Addons: {item.addons.map((a) => a.name).join(", ")}
                      </small>
                    )}
                  </div>
                  <strong>₹{item.price * item.quantity}</strong>
                </li>
              ))}
            </ul>

            <h5 className="text-end">
              Total: <span className="text-success">₹{order.totalAmount}</span>
            </h5>
            <p className="text-muted text-end mb-0">
              Payment: {order.paymentMode}
            </p>
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button className="btn btn-success" onClick={onReprint}>
              🖨️ Print Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummaryModal;
