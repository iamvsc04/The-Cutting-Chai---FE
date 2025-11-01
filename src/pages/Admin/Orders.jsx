// src/pages/Admin/Orders.jsx
import { useEffect, useState } from "react";
import axiosInstance from "../../api/api";
import io from "socket.io-client";
import {
  Calendar,
  Filter,
  Printer,
  ShoppingCart,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

const socket = io(import.meta.env.VITE_API_BASE_URL);

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [statusFilter, setStatusFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const fetchOrders = async (date = selectedDate) => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get(`/orders/by-date/${date}`);
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    socket.on("order:created", (order) => {
      const orderDate = new Date(order.createdAt).toISOString().split("T")[0];
      if (orderDate === selectedDate) {
        setOrders((prev) => [order, ...prev]);
      }
    });

    socket.on("order:updated", (order) => {
      setOrders((prev) => prev.map((o) => (o._id === order._id ? order : o)));
    });

    return () => {
      socket.off("order:created");
      socket.off("order:updated");
    };
  }, [selectedDate]);

  const filteredOrders = orders.filter((order) => {
    return (
      (statusFilter === "all" || order.status === "completed") &&
      (branchFilter === "all" || order.branchCode === branchFilter)
    );
  });

  const totalAmount = filteredOrders
    .filter((order) => order.status === "completed")
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const statusCounts = {
    ongoing: filteredOrders.filter((o) => o.status === "ongoing").length,
    completed: filteredOrders.filter((o) => o.status === "completed").length,
    cancelled: filteredOrders.filter((o) => o.status === "cancelled").length,
  };

  const handlePrintSummary = () => {
    const printWindow = window.open("", "_blank");
    const formattedDate = new Date(selectedDate).toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const tableRows = filteredOrders
      .map(
        (order, index) => `
        <tr>
          <td>${index + 1}</td>
          <td><strong>${order.orderId}</strong></td>
          <td>${order.branchCode}</td>
          <td>${order.paymentMode}</td>
          <td><span class="status-${
            order.status
          }">${order.status.toUpperCase()}</span></td>
          <td class="amount">₹${order.totalAmount.toFixed(2)}</td>
          <td>${new Date(order.createdAt).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })}</td>
        </tr>
      `
      )
      .join("");

    printWindow.document.write(`
      <html>
      <head>
        <title>Order Summary - ${formattedDate}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            color: #1a1a1a;
            background: white;
          }
          
          .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 3px solid #8B4513;
          }
          
          .logo {
            font-size: 2.5rem;
            font-weight: 900;
            color: #8B4513;
            margin-bottom: 10px;
          }
          
          .company-name {
            font-size: 1.8rem;
            font-weight: 700;
            color: #1a1a1a;
            margin-bottom: 5px;
          }
          
          .report-title {
            font-size: 1.3rem;
            color: #495057;
            font-weight: 600;
            margin-top: 10px;
          }
          
          .date-range {
            font-size: 1rem;
            color: #6c757d;
            margin-top: 8px;
          }
          
          .summary-section {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 20px;
            margin: 30px 0;
            padding: 20px 0;
          }
          
          .summary-card {
            padding: 20px;
            border: 2px solid #e9ecef;
            border-radius: 8px;
            text-align: center;
            background: #f8f9fa;
          }
          
          .summary-card .label {
            font-size: 0.875rem;
            color: #6c757d;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
          }
          
          .summary-card .value {
            font-size: 1.8rem;
            font-weight: 700;
            color: #1a1a1a;
          }
          
          .summary-card.total {
            background: #d1fae5;
            border-color: #6ee7b7;
          }
          
          .summary-card.total .value {
            color: #065f46;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          
          thead {
            background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
            color: white;
          }
          
          th {
            padding: 14px 12px;
            text-align: left;
            font-size: 0.875rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          td {
            padding: 12px;
            border-bottom: 1px solid #e9ecef;
            font-size: 0.9rem;
            color: #212529;
          }
          
          tbody tr:nth-child(even) {
            background: #f8f9fa;
          }
          
          tbody tr:hover {
            background: #e9ecef;
          }
          
          .amount {
            font-weight: 700;
            color: #065f46;
            text-align: right;
          }
          
          .status-ongoing {
            padding: 4px 12px;
            background: #fef3c7;
            color: #92400e;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 700;
          }
          
          .status-completed {
            padding: 4px 12px;
            background: #d1fae5;
            color: #065f46;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 700;
          }
          
          .status-cancelled {
            padding: 4px 12px;
            background: #fee2e2;
            color: #991b1b;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 700;
          }
          
          tfoot {
            background: #f8f9fa;
            border-top: 3px solid #8B4513;
          }
          
          tfoot td {
            padding: 16px 12px;
            font-weight: 700;
            font-size: 1.1rem;
            color: #1a1a1a;
          }
          
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e9ecef;
            text-align: center;
            color: #6c757d;
            font-size: 0.875rem;
          }
          
          .print-button {
            display: inline-block;
            margin: 20px auto;
            padding: 12px 24px;
            background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 2px 4px rgba(139, 69, 19, 0.3);
          }
          
          .print-button:hover {
            box-shadow: 0 4px 8px rgba(139, 69, 19, 0.4);
          }
          
          .no-orders {
            text-align: center;
            padding: 60px 20px;
            color: #6c757d;
            font-size: 1.1rem;
          }
          
          @media print {
            body {
              padding: 20px;
            }
            .print-button {
              display: none;
            }
            .summary-section {
              page-break-after: avoid;
            }
            table {
              page-break-inside: avoid;
            }
            thead {
              display: table-header-group;
            }
            tfoot {
              display: table-footer-group;
            }
          }
          
          @page {
            margin: 1cm;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">☕</div>
          <div class="company-name">The Cutting Chai</div>
          <div class="report-title">Daily Order Summary Report</div>
          <div class="date-range">${formattedDate}</div>
        </div>
        
        <div class="summary-section">
          <div class="summary-card">
            <div class="label">Total Orders</div>
            <div class="value">${filteredOrders.length}</div>
          </div>
          <div class="summary-card">
            <div class="label">Ongoing</div>
            <div class="value">${statusCounts.ongoing}</div>
          </div>
          <div class="summary-card">
            <div class="label">Completed</div>
            <div class="value">${statusCounts.completed}</div>
          </div>
          <div class="summary-card total">
            <div class="label">Total Amount</div>
            <div class="value">₹${totalAmount.toFixed(2)}</div>
          </div>
        </div>
        
        ${
          filteredOrders.length === 0
            ? `
          <div class="no-orders">
            No orders found for the selected date and filters.
          </div>
        `
            : `
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Order ID</th>
                <th>Branch</th>
                <th>Payment</th>
                <th>Status</th>
                <th style="text-align: right;">Amount</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="5" style="text-align: right;">GRAND TOTAL</td>
                <td style="text-align: right;">₹${totalAmount.toFixed(2)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        `
        }
        
        <div class="footer">
          <p>Generated on ${new Date().toLocaleString("en-IN")}</p>
          <p>This is a computer-generated document. No signature required.</p>
        </div>
        
        <div style="text-align: center;">
          <button class="print-button" onclick="window.print()">🖨️ Print This Report</button>
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
  };

  // ✅ Print Individual Bill
  const handlePrintBill = (order) => {
    const printWindow = window.open("", "_blank", "width=600,height=800");

    const itemsHTML =
      order.items
        ?.map(
          (item) => `
        <tr>
          <td>${item.itemName || item.menuItem?.name}</td>
          <td>${item.quantity}</td>
          <td>₹${item.price}</td>
          <td>₹${item.quantity * item.price}</td>
        </tr>
      `
        )
        .join("") || "";

    printWindow.document.write(`
    <html>
      <head>
        <title>Bill - ${order.orderId}</title>
        <style>
          body { font-family: 'Segoe UI', sans-serif; padding: 20px; color: #1a1a1a; }
          h2 { text-align: center; margin-bottom: 10px; color: #8B4513; }
          .header { text-align: center; margin-bottom: 20px; }
          .header h1 { margin: 0; color: #8B4513; }
          .details p { margin: 5px 0; font-size: 0.95rem; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: center; font-size: 0.9rem; }
          th { background: #f8f9fa; color: #333; }
          tfoot td { font-weight: bold; }
          .total { font-size: 1.1rem; font-weight: 700; color: #065f46; }
          .footer { text-align: center; margin-top: 30px; color: #6c757d; font-size: 0.85rem; }
          @media print {
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>The Cutting Chai</h1>
          <p>Branch: ${order.branchCode}</p>
          <p>Date: ${new Date(order.createdAt).toLocaleString("en-IN")}</p>
        </div>

        <h2>Bill for Order #${order.orderId}</h2>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3">Grand Total</td>
              <td class="total">₹${order.totalAmount.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <p>Payment Mode: ${order.paymentMode}</p>
          <p>Status: ${order.status}</p>
          <p>Thank you for dining with us ☕</p>
        </div>

        <div style="text-align:center;margin-top:20px;">
          <button onclick="window.print()">🖨️ Print Bill</button>
        </div>
      </body>
    </html>
  `);

    printWindow.document.close();
    printWindow.focus();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "ongoing":
        return <Clock size={16} />;
      case "completed":
        return <CheckCircle2 size={16} />;
      case "cancelled":
        return <XCircle size={16} />;
      default:
        return <AlertCircle size={16} />;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "ongoing":
        return "status-badge-ongoing";
      case "completed":
        return "status-badge-completed";
      case "cancelled":
        return "status-badge-cancelled";
      default:
        return "status-badge-default";
    }
  };

  return (
    <>
      <style>{`
        .orders-container {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .orders-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 2rem;
          border-bottom: 2px solid #f1f3f5;
        }

        .orders-icon-wrapper {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .orders-header-text h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0 0 0.25rem 0;
        }

        .orders-header-text p {
          font-size: 0.95rem;
          color: #6c757d;
          margin: 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.25rem;
          padding: 2rem;
          background: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }

        .stat-card-small {
          background: white;
          padding: 1.25rem;
          border-radius: 10px;
          border: 1px solid #e9ecef;
          transition: all 0.2s ease;
        }

        .stat-card-small:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .stat-label {
          font-size: 0.8125rem;
          font-weight: 600;
          color: #6c757d;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.5rem;
        }

        .stat-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1a1a1a;
        }

        .stat-card-small.total {
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
          border-color: #6ee7b7;
        }

        .stat-card-small.total .stat-value {
          color: #065f46;
        }

        .filters-section {
          padding: 2rem;
          background: white;
        }

        .filters-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .filter-label {
          font-size: 0.875rem;
          font-weight: 600;
          color: #495057;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-input,
        .filter-select {
          padding: 0.75rem 1rem;
          border: 1.5px solid #dee2e6;
          border-radius: 8px;
          font-size: 0.9rem;
          color: white;
          background: black;
          transition: all 0.2s ease;
        }

        .filter-input:focus,
        .filter-select:focus {
          outline: none;
          border-color: #8B4513;
          box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
        }

        .btn-print {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(139, 69, 19, 0.2);
        }

        .btn-print:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(139, 69, 19, 0.3);
        }

        .orders-table-wrapper {
          padding: 2rem;
          overflow-x: auto;
        }

        .orders-table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          overflow: hidden;
        }

        .orders-table thead {
          background: #f8f9fa;
        }

        .orders-table th {
          padding: 1rem;
          text-align: left;
          font-size: 0.8125rem;
          font-weight: 700;
          color: #495057;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 2px solid #e9ecef;
        }

        .orders-table td {
          padding: 1.25rem 1rem;
          font-size: 0.9rem;
          color: #212529;
          border-bottom: 1px solid #f1f3f5;
        }

        .orders-table tbody tr {
          transition: background 0.15s ease;
        }

        .orders-table tbody tr:hover {
          background: #f8f9fa;
        }

        .orders-table tbody tr:last-child td {
          border-bottom: none;
        }

        .order-id {
          font-weight: 700;
          color: #1a1a1a;
          font-family: 'Courier New', monospace;
        }

        .branch-code {
          display: inline-block;
          padding: 0.375rem 0.75rem;
          background: #e9ecef;
          color: #495057;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .amount-cell {
          font-weight: 700;
          color: #065f46;
          font-size: 1rem;
        }

        .payment-mode {
          font-weight: 600;
          color: #495057;
        }

        .status-badge-ongoing {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          background: #fef3c7;
          color: #92400e;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          border: 1px solid #fde68a;
        }

        .status-badge-completed {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          background: #d1fae5;
          color: #065f46;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          border: 1px solid #6ee7b7;
        }

        .status-badge-cancelled {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          background: #fee2e2;
          color: #991b1b;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          border: 1px solid #fecaca;
        }

        .status-badge-default {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          background: #e9ecef;
          color: #495057;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          border: 1px solid #dee2e6;
        }

        .timestamp {
          color: #6c757d;
          font-size: 0.875rem;
        }

        .loading-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #6c757d;
        }

        .loading-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid #f8f9fa;
          border-top-color: #8B4513;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-state-orders {
          text-align: center;
          padding: 4rem 2rem;
        }

        .empty-icon-orders {
          width: 80px;
          height: 80px;
          background: #f8f9fa;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
        }

        .empty-text-orders {
          font-size: 1.125rem;
          font-weight: 600;
          color: #495057;
          margin: 0 0 0.5rem 0;
        }

        .empty-subtext-orders {
          font-size: 0.95rem;
          color: #6c757d;
          margin: 0;
        }

        @media (max-width: 768px) {
          .orders-header {
            padding: 1.5rem;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1rem;
            padding: 1.5rem;
          }

          .filters-section {
            padding: 1.5rem;
          }

          .filters-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .orders-table-wrapper {
            padding: 1rem;
          }

          .orders-table {
            font-size: 0.8125rem;
          }

          .orders-table th,
          .orders-table td {
            padding: 0.75rem 0.5rem;
          }
        }
      `}</style>

      <div className="orders-container">
        {/* Header */}
        <div className="orders-header">
          <div className="orders-icon-wrapper">
            <ShoppingCart size={28} color="white" strokeWidth={2.5} />
          </div>
          <div className="orders-header-text">
            <h2>Orders Management</h2>
            <p>View and track all orders across branches</p>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card-small">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{filteredOrders.length}</div>
          </div>
          <div className="stat-card-small">
            <div className="stat-label">Ongoing</div>
            <div className="stat-value">{statusCounts.ongoing}</div>
          </div>
          <div className="stat-card-small">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{statusCounts.completed}</div>
          </div>
          <div className="stat-card-small total">
            <div className="stat-label">Total Amount</div>
            <div className="stat-value">
              ₹{totalAmount.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-grid">
            <div className="filter-group">
              <label className="filter-label">
                <Calendar size={16} />
                Select Date
              </label>
              <input
                type="date"
                className="filter-input"
                max={new Date().toISOString().split("T")[0]}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <Filter size={16} />
                Filter by Status
              </label>
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <Filter size={16} />
                Filter by Branch
              </label>
              <select
                className="filter-select"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
              >
                <option value="all">All Branches</option>
                {[...new Set(orders.map((o) => o.branchCode))].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group" style={{ alignSelf: "flex-end" }}>
              <button onClick={handlePrintSummary} className="btn-print">
                <Printer size={18} />
                Print Summary
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="orders-table-wrapper">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="empty-state-orders">
              <div className="empty-icon-orders">
                <ShoppingCart size={36} color="#9ca3af" />
              </div>
              <p className="empty-text-orders">No orders found</p>
              <p className="empty-subtext-orders">
                No orders available for{" "}
                {new Date(selectedDate).toLocaleDateString("en-IN")} with the
                selected filters
              </p>
            </div>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Branch</th>
                  <th>Amount</th>
                  <th>Payment Mode</th>
                  <th>Status</th>
                  <th>Created At</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="order-id">{order.orderId}</td>
                    <td>
                      <span className="branch-code">{order.branchCode}</span>
                    </td>
                    <td className="amount-cell">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </td>
                    <td className="payment-mode">{order.paymentMode}</td>
                    <td>
                      <span className={getStatusClass(order.status)}>
                        {getStatusIcon(order.status)}
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                    </td>
                    <td className="timestamp">
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {order.status === "completed" && (
                        <button
                          onClick={() => handlePrintBill(order)}
                          style={{
                            marginTop: "6px",
                            display: "block",
                            background:
                              "linear-gradient(135deg, #8B4513, #D2691E)",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            padding: "6px 10px",
                            cursor: "pointer",
                            fontSize: "0.8rem",
                          }}
                        >
                          🖨️ Print Bill
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
};

export default Orders;
