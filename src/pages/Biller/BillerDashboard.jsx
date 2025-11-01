import React, { useEffect, useState } from "react";
import { useBiller } from "../../context/BillerContext";
import { getMenuCategories, getProductsByCategory } from "../../api/menu.api";
import { toast } from "react-toastify";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Receipt,
  Printer,
  Coffee,
  LogOut,
  User,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  Wifi,
  WifiOff,
  Package,
  DollarSign,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const BillerDashboard = () => {
  const { orders, socketConnected, createOrder, updateOrderStatus } =
    useBiller();
  const { user, logout } = useAuth();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(
    () => JSON.parse(localStorage.getItem("cart")) || []
  );
  const [activeTab, setActiveTab] = useState("ongoing");
  const [recentOrder, setRecentOrder] = useState(null);
  const [viewMode, setViewMode] = useState("categories"); // "categories" or "products"
  const [showAddonModal, setShowAddonModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);

  // Load categories
  useEffect(() => {
    getMenuCategories()
      .then((data) => {
        setCategories(data);
      })
      .catch(() => toast.error("Failed to load menu categories"));
  }, []);

  // Load products
  useEffect(() => {
    if (selectedCategory) {
      getProductsByCategory(selectedCategory)
        .then(setProducts)
        .catch(() => toast.error("Failed to load products"));
    }
  }, [selectedCategory]);

  // Persist cart
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    // If product has addons, show modal for selection
    if (product.addons && product.addons.length > 0) {
      setSelectedProduct(product);
      setSelectedAddons([]);
      setShowAddonModal(true);
      return;
    }

    // If no addons, add directly to cart
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1, selectedAddons: [] }];
    });
    toast.success(`${product.name} added`);
  };

  const confirmAddToCart = () => {
    if (!selectedProduct) return;

    setCart((prev) => {
      const existing = prev.find((item) => item._id === selectedProduct._id);
      if (existing) {
        return prev.map((item) =>
          item._id === selectedProduct._id
            ? {
                ...item,
                quantity: item.quantity + 1,
                selectedAddons: selectedAddons,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          ...selectedProduct,
          quantity: 1,
          selectedAddons: selectedAddons,
        },
      ];
    });

    toast.success(`${selectedProduct.name} added`);
    setShowAddonModal(false);
    setSelectedProduct(null);
    setSelectedAddons([]);
  };

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) => {
      const exists = prev.find((a) => a.name === addon.name);
      if (exists) {
        return prev.filter((a) => a.name !== addon.name);
      }
      return [...prev, addon];
    });
  };

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
    setViewMode("products");
  };

  const handleBackToCategories = () => {
    setViewMode("categories");
    setSelectedCategory(null);
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item._id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item._id !== productId));
  };

  const clearCart = () => {
    if (window.confirm("Clear all items?")) {
      setCart([]);
      localStorage.removeItem("cart");
    }
  };

  const totalAmount = cart.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity;
    const addonsTotal = (item.selectedAddons || []).reduce(
      (addonSum, addon) => addonSum + addon.price * item.quantity,
      0
    );
    return sum + itemTotal + addonsTotal;
  }, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (!cart.length) return toast.warning("Cart is empty!");

    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const branchCode = storedUser.branchCode;

    const orderData = {
      branchCode,
      items: cart.map((item) => ({
        menuItemId: item._id,
        itemName: item.name,
        quantity: item.quantity,
        price: item.price,
        addons: (item.selectedAddons || []).map((a) => ({
          name: a.name,
          price: a.price,
        })),
      })),
      totalAmount,
      paymentMode: "cash",
    };

    try {
      const newOrder = await createOrder(orderData);
      toast.success("Order placed!");
      setRecentOrder(newOrder);
      setCart([]);
      localStorage.removeItem("cart");
    } catch (err) {
      toast.error("Failed to place order");
    }
  };

  const handlePrintBill = (order) => {
    const billHTML = `
    <html>
    <head>
      <title>Bill - ${order.orderId}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Courier New', monospace;
          padding: 10px;
          width: 58mm; /* ✅ thermal printer width */
          margin: 0 auto;
        }
        .header {
          text-align: center;
          border-bottom: 1px dashed #000;
          margin-bottom: 10px;
          padding-bottom: 5px;
        }
        .header h2 {
          font-size: 16px;
          font-weight: bold;
          color: #000;
          margin-bottom: 4px;
        }
        .header p {
          font-size: 11px;
          margin: 2px 0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        td {
          padding: 2px 0;
          vertical-align: top;
        }
        .item-name {
          font-weight: bold;
        }
        .addon-line {
          font-size: 11px;
          color: #444;
          padding-left: 8px;
        }
        .total-row {
          border-top: 1px dashed #000;
          font-weight: bold;
          padding-top: 5px;
          margin-top: 5px;
        }
        .footer {
          text-align: center;
          border-top: 1px dashed #000;
          margin-top: 10px;
          padding-top: 5px;
          font-size: 11px;
        }
        .print-btn {
          width: 100%;
          padding: 8px;
          margin-top: 10px;
          background: #8B4513;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
        }
        @media print {
          .print-btn { display: none; }
          body { width: 100%; padding: 0; margin: 0; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>☕ The Cutting Chai</h2>
        <p><strong>Branch:</strong> ${order.branchCode || "Main"}</p>
        <p><strong>Order ID:</strong> ${order.orderId}</p>
        <p><strong>Date:</strong> ${new Date(
          order.createdAt
        ).toLocaleString()}</p>
      </div>
      <table>
        ${order.items
          .map(
            (i) => `
            <tr>
              <td class="item-name">${i.itemName}</td>
              <td style="text-align:right;">${i.quantity} × ₹${i.price.toFixed(
              2
            )}</td>
            </tr>
            ${
              i.addons?.length
                ? i.addons
                    .map(
                      (a) =>
                        `<tr><td colspan="2" class="addon-line">+ ${
                          a.name
                        } ₹${a.price.toFixed(2)}</td></tr>`
                    )
                    .join("")
                : ""
            }
            <tr>
              <td></td>
              <td style="text-align:right;">₹${(
                i.quantity * i.price +
                (i.addons?.reduce((sum, a) => sum + a.price, 0) || 0)
              ).toFixed(2)}</td>
            </tr>
          `
          )
          .join("")}
        <tr class="total-row">
          <td>TOTAL</td>
          <td style="text-align:right;">₹${order.totalAmount.toFixed(2)}</td>
        </tr>
      </table>
      <div class="footer">
        <p>Payment: <strong>${
          order.paymentMode?.toUpperCase() || "CASH"
        }</strong></p>
        <p>Thank you! Visit again ☕</p>
      </div>
      <button class="print-btn" onclick="window.print()">🖨️ Print Receipt</button>
    </body>
    </html>
  `;

    const printWindow = window.open("", "_blank", "width=350,height=600");
    printWindow.document.write(billHTML);
    printWindow.document.close();
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Order marked as ${newStatus}`);
    } catch {
      toast.error("Failed to update order");
    }
  };

  const filteredOrders = orders.filter((o) => o.status === activeTab);
  const totalRevenue = orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const currency = (amt) =>
    `₹${amt.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const getStatusIcon = (status) => {
    switch (status) {
      case "ongoing":
        return <Clock size={16} />;
      case "completed":
        return <CheckCircle2 size={16} />;
      case "cancelled":
        return <XCircle size={16} />;
      default:
        return <Package size={16} />;
    }
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .biller-dashboard {
          min-height: 100vh;
          width: 100vw;
          background: #f8f9fa;
          display: flex;
          flex-direction: column;
        }

        .biller-header {
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          padding: 1rem 2rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .brand-section {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .brand-icon {
          width: 48px;
          height: 48px;
          background: white;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .brand-info h1 {
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
          margin: 0;
        }

        .brand-info p {
          font-size: 0.875rem;
          color: rgba(255, 255, 255, 0.9);
          margin: 0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .user-section {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .connection-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.15);
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          color: white;
        }

        .connection-status.connected {
          background: rgba(16, 185, 129, 0.3);
        }

        .connection-status.disconnected {
          background: rgba(220, 53, 69, 0.3);
        }

        .user-info {
          text-align: right;
          color: white;
        }

        .user-name {
          font-weight: 600;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          justify-content: flex-end;
        }

        .user-role {
          font-size: 0.8125rem;
          opacity: 0.9;
        }

        .btn-logout {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-logout:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .main-layout {
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 450px;
          gap: 0;
          height: calc(100vh - 82px);
          overflow: hidden;
        }

        /* Left Section */
        .create-order-section {
          background: white;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border-right: 1px solid #e9ecef;
        }

        .section-header {
          padding: 1.5rem 2rem;
          border-bottom: 2px solid #f1f3f5;
          background: #f8f9fa;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .btn-back {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: white;
          color: #8B4513;
          border: 2px solid #8B4513;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-back:hover {
          background: #8B4513;
          color: white;
        }

        .section-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .categories-grid {
          padding: 2rem;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1.5rem;
          background: #f8f9fa;
          flex: 1;
          overflow-y: auto;
        }

        .category-card {
          background: white;
          border-radius: 12px;
          padding: 2rem 1.5rem;
          border: 2px solid #e9ecef;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
        }

        .category-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
          border-color: #8B4513;
          background: linear-gradient(135deg, rgba(139, 69, 19, 0.05) 0%, rgba(210, 105, 30, 0.05) 100%);
        }

        .category-icon {
          width: 64px;
          height: 64px;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 1.75rem;
        }

        .category-name {
          font-size: 1.125rem;
          font-weight: 700;
          color: #1a1a1a;
        }

        .products-area {
          flex: 1;
          overflow-y: auto;
          padding: 2rem;
          background: #f8f9fa;
        }

        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 1rem;
        }

        .product-card {
          background: white;
          border-radius: 10px;
          padding: 1rem;
          border: 2px solid #e9ecef;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
        }

        .product-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-color: #8B4513;
        }

        .product-info {
          flex: 1;
          margin-bottom: 1rem;
        }

        .product-name {
          font-size: 1rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 0.5rem;
        }

        .product-price {
          font-size: 1.25rem;
          font-weight: 700;
          color: #10b981;
          margin-bottom: 0.5rem;
        }

        .product-addons {
          background: #f8f9fa;
          border-radius: 6px;
          padding: 0.5rem;
          margin-top: 0.5rem;
          font-size: 0.8125rem;
        }

        .addons-title {
          font-weight: 600;
          color: #6c757d;
          margin-bottom: 0.25rem;
        }

        .addon-item {
          color: #495057;
          margin: 0.125rem 0;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-content {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          max-width: 500px;
          width: 100%;
          max-height: 80vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        .modal-header {
          margin-bottom: 1.5rem;
        }

        .modal-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 0.5rem;
        }

        .modal-subtitle {
          font-size: 0.875rem;
          color: #6c757d;
        }

        .addons-list {
          margin-bottom: 1.5rem;
        }

        .addon-checkbox-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          background: #f8f9fa;
          border: 2px solid #e9ecef;
          border-radius: 10px;
          margin-bottom: 0.75rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .addon-checkbox-item:hover {
          background: #e9ecef;
          border-color: #8B4513;
        }

        .addon-checkbox-item.selected {
          background: #fff3e0;
          border-color: #8B4513;
        }

        .addon-checkbox {
          width: 20px;
          height: 20px;
          border: 2px solid #8B4513;
          border-radius: 4px;
          cursor: pointer;
          flex-shrink: 0;
          accent-color: #8B4513;
        }

        .addon-info {
          flex: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .addon-name {
          font-weight: 600;
          color: #1a1a1a;
          font-size: 0.95rem;
        }

        .addon-price {
          font-weight: 700;
          color: #10b981;
          font-size: 1rem;
        }

        .modal-footer {
          display: flex;
          gap: 0.75rem;
        }

        .btn-modal-cancel {
          flex: 1;
          padding: 0.875rem;
          background: white;
          color: #6c757d;
          border: 2px solid #dee2e6;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-modal-cancel:hover {
          background: #f8f9fa;
          border-color: #adb5bd;
        }

        .btn-modal-confirm {
          flex: 1;
          padding: 0.875rem;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .btn-modal-confirm:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
        }

        .product-quantity-controls {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.75rem;
        }

        .product-quantity-controls .btn-quantity {
          width: 36px;
          height: 36px;
          border-radius: 6px;
          border: 2px solid #8B4513;
          background: white;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #8B4513;
          font-size: 1.25rem;
        }

        .product-quantity-controls .btn-quantity:hover {
          background: #8B4513;
          color: white;
        }

        .product-quantity-display {
          flex: 1;
          text-align: center;
          font-weight: 700;
          color: #1a1a1a;
          font-size: 1.125rem;
        }

        .btn-add-product {
          width: 100%;
          padding: 0.5rem;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
        }

        .btn-add-product:hover {
          transform: scale(1.05);
        }

        /* Right Section */
        .right-section {
          background: white;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .tabs-container {
          display: flex;
          border-bottom: 2px solid #e9ecef;
          background: #f8f9fa;
        }

        .tab-btn {
          flex: 1;
          padding: 1rem;
          background: transparent;
          color: #6c757d;
          border: none;
          border-bottom: 3px solid transparent;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tab-btn:hover {
          background: rgba(139, 69, 19, 0.05);
        }

        .tab-btn.active {
          color: #8B4513;
          background: white;
          border-bottom-color: #8B4513;
        }

        .tab-content {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
        }

        /* Cart */
        .cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .cart-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.125rem;
          font-weight: 700;
          color: #1a1a1a;
        }

        .cart-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 24px;
          height: 24px;
          padding: 0 0.5rem;
          background: #8B4513;
          color: white;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .btn-clear-cart {
          padding: 0.375rem 0.75rem;
          background: white;
          color: #dc3545;
          border: 1.5px solid #dc3545;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 0.375rem;
        }

        .btn-clear-cart:hover {
          background: #dc3545;
          color: white;
        }

        .cart-items {
          margin-bottom: 1.5rem;
        }

        .cart-item {
          background: #f8f9fa;
          border-radius: 10px;
          padding: 1rem;
          margin-bottom: 0.75rem;
          border: 1px solid #e9ecef;
        }

        .cart-item-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 0.75rem;
        }

        .cart-item-name {
          font-weight: 600;
          color: #1a1a1a;
          font-size: 0.95rem;
        }

        .cart-item-addons {
          margin: 0.5rem 0;
          padding-left: 0.5rem;
        }

        .cart-addon-line {
          font-size: 0.8125rem;
          color: #6c757d;
          margin: 0.25rem 0;
        }

        .btn-remove-item {
          padding: 0.25rem;
          background: white;
          color: #dc3545;
          border: 1px solid #dc3545;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-remove-item:hover {
          background: #dc3545;
          color: white;
        }

        .cart-item-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .quantity-controls {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border: 2px solid #8B4513;
          border-radius: 8px;
          padding: 0.25rem;
        }

        .btn-quantity {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .quantity-display {
          font-weight: 700;
          color: #1a1a1a;
          min-width: 40px;
          text-align: center;
          font-size: 1.1rem;
        }

        .item-total {
          font-weight: 700;
          color: #10b981;
          font-size: 1.05rem;
        }

        .cart-empty {
          text-align: center;
          padding: 3rem 1rem;
          color: #6c757d;
        }

        .empty-icon {
          width: 80px;
          height: 80px;
          background: #f8f9fa;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
        }

        .cart-footer {
          border-top: 2px solid #f1f3f5;
          padding: 1.5rem;
          background: white;
        }

        .total-section {
          background: #f8f9fa;
          border-radius: 10px;
          padding: 1rem;
          margin-bottom: 1rem;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .total-label {
          font-size: 1.125rem;
          font-weight: 700;
          color: #495057;
        }

        .total-amount {
          font-size: 1.75rem;
          font-weight: 900;
          color: #10b981;
        }

        .btn-place-order {
          width: 100%;
          padding: 1rem;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 1.125rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .btn-place-order:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
        }

        .success-message {
          margin-top: 1rem;
          padding: 1rem;
          background: #d1fae5;
          border: 1px solid #6ee7b7;
          border-radius: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .success-text {
          font-weight: 600;
          color: #065f46;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }

        .btn-print {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.5rem 1rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-print:hover {
          background: #2563eb;
        }

        /* Orders */
        .revenue-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: #d1fae5;
          color: #065f46;
          border-radius: 10px;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .orders-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .order-card {
          background: white;
          border: 1.5px solid #e9ecef;
          border-radius: 12px;
          padding: 1.25rem;
          transition: all 0.2s ease;
        }

        .order-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-color: #8B4513;
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid #f1f3f5;
        }

        .order-id {
          font-size: 1.125rem;
          font-weight: 700;
          color: #1a1a1a;
          font-family: 'Courier New', monospace;
        }

        .order-time {
          font-size: 0.75rem;
          color: #6c757d;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .status-ongoing {
          background: #fef3c7;
          color: #92400e;
          border: 1px solid #fde68a;
        }

        .status-completed {
          background: #d1fae5;
          color: #065f46;
          border: 1px solid #6ee7b7;
        }

        .status-cancelled {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }

        .order-items {
          margin-bottom: 1rem;
        }

        .order-item {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          font-size: 0.875rem;
          color: #495057;
        }

        .order-item-name {
          font-weight: 600;
          color: #1a1a1a;
        }

        .order-total {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem;
          background: #f8f9fa;
          border-radius: 8px;
          margin-bottom: 1rem;
          font-weight: 700;
        }

        .order-total-amount {
          font-size: 1.125rem;
          color: #10b981;
        }

        .order-actions {
          display: flex;
          gap: 0.5rem;
        }

        .btn-complete {
          flex: 1;
          padding: 0.625rem;
          background: #10b981;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
        }

        .btn-complete:hover {
          background: #059669;
        }

        .btn-cancel-order {
          flex: 1;
          padding: 0.625rem;
          background: white;
          color: #dc3545;
          border: 1.5px solid #dc3545;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
        }

        .btn-cancel-order:hover {
          background: #dc3545;
          color: white;
        }

        @media (max-width: 1200px) {
          .main-layout {
            grid-template-columns: 1fr 380px;
          }
        }

        @media (max-width: 768px) {
          .main-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="biller-dashboard">
        {/* Header */}
        <div className="biller-header">
          <div className="header-content">
            <div className="brand-section">
              <div className="brand-icon">
                <Coffee size={28} color="#8B4513" strokeWidth={2.5} />
              </div>
              <div className="brand-info">
                <h1>The Cutting Chai</h1>
                <p>
                  <MapPin size={14} />
                  {user?.branchCode || "Branch"}
                </p>
              </div>
            </div>
            <div className="user-section">
              <div
                className={`connection-status ${
                  socketConnected ? "connected" : "disconnected"
                }`}
              >
                {socketConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
                {socketConnected ? "Live" : "Offline"}
              </div>
              <div className="user-info">
                <div className="user-name">
                  <User size={16} />
                  {user?.name || "Biller"}
                </div>
                <div className="user-role">Biller</div>
              </div>
              <button className="btn-logout" onClick={logout}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Main Layout */}
        <div className="main-layout">
          {/* Left: Create Order */}
          <div className="create-order-section">
            <div className="section-header">
              {viewMode === "products" && (
                <button className="btn-back" onClick={handleBackToCategories}>
                  ← Back
                </button>
              )}
              <h2 className="section-title">
                <Receipt size={24} />
                {viewMode === "categories" ? "Select Category" : "Select Items"}
              </h2>
            </div>

            {viewMode === "categories" ? (
              <div className="categories-grid">
                {categories.map((cat) => (
                  <div
                    key={cat._id}
                    className="category-card"
                    onClick={() => handleCategoryClick(cat._id)}
                  >
                    <div className="category-icon">
                      <Coffee size={28} />
                    </div>
                    <div className="category-name">{cat.name}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="products-area">
                <div className="products-grid">
                  {products.map((p) => {
                    const cartItem = cart.find((item) => item._id === p._id);
                    const inCart = !!cartItem;
                    const cartQuantity = cartItem?.quantity || 0;

                    return (
                      <div key={p._id} className="product-card">
                        <div className="product-info">
                          <div className="product-name">{p.name}</div>
                          <div className="product-price">₹{p.price}</div>
                        </div>

                        {!inCart ? (
                          <button
                            className="btn-add-product"
                            onClick={() => addToCart(p)}
                          >
                            <Plus size={16} />
                            Add to Cart
                          </button>
                        ) : (
                          <div className="product-quantity-controls">
                            <button
                              className="btn-quantity"
                              onClick={() => updateQuantity(p._id, -1)}
                            >
                              -
                            </button>
                            <span className="product-quantity-display">
                              {cartQuantity}
                            </span>
                            <button
                              className="btn-quantity"
                              onClick={() => updateQuantity(p._id, 1)}
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Cart & Orders */}
          <div className="right-section">
            <div className="tabs-container">
              <button
                className={`tab-btn ${activeTab === "cart" ? "active" : ""}`}
                onClick={() => setActiveTab("cart")}
              >
                Cart
              </button>
              <button
                className={`tab-btn ${activeTab === "ongoing" ? "active" : ""}`}
                onClick={() => setActiveTab("ongoing")}
              >
                Ongoing
              </button>
              <button
                className={`tab-btn ${
                  activeTab === "completed" ? "active" : ""
                }`}
                onClick={() => setActiveTab("completed")}
              >
                Completed
              </button>
              <button
                className={`tab-btn ${
                  activeTab === "cancelled" ? "active" : ""
                }`}
                onClick={() => setActiveTab("cancelled")}
              >
                Cancelled
              </button>
            </div>

            <div className="tab-content">
              {/* Cart Tab */}
              {activeTab === "cart" && (
                <>
                  <div className="cart-header">
                    <div className="cart-title">
                      <ShoppingCart size={20} />
                      Cart
                      {totalItems > 0 && (
                        <span className="cart-count">{totalItems}</span>
                      )}
                    </div>
                    {cart.length > 0 && (
                      <button className="btn-clear-cart" onClick={clearCart}>
                        <Trash2 size={14} />
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="cart-items">
                    {cart.length === 0 ? (
                      <div className="cart-empty">
                        <div className="empty-icon">
                          <ShoppingCart size={36} color="#9ca3af" />
                        </div>
                        <p
                          style={{
                            fontWeight: 600,
                            color: "#495057",
                            marginBottom: "0.5rem",
                          }}
                        >
                          Cart is empty
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6c757d" }}>
                          Add items to get started
                        </p>
                      </div>
                    ) : (
                      cart.map((item) => {
                        const itemBaseTotal = item.price * item.quantity;
                        const itemAddonsTotal = (
                          item.selectedAddons || []
                        ).reduce(
                          (sum, addon) => sum + addon.price * item.quantity,
                          0
                        );
                        const itemTotal = itemBaseTotal + itemAddonsTotal;

                        return (
                          <div key={item._id} className="cart-item">
                            <div className="cart-item-header">
                              <div className="cart-item-name">{item.name}</div>
                              <button
                                className="btn-remove-item"
                                onClick={() => removeFromCart(item._id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>

                            {item.selectedAddons &&
                              item.selectedAddons.length > 0 && (
                                <div className="cart-item-addons">
                                  {item.selectedAddons.map((addon, idx) => (
                                    <div key={idx} className="cart-addon-line">
                                      + {addon.name} (₹{addon.price})
                                    </div>
                                  ))}
                                </div>
                              )}

                            <div className="cart-item-controls">
                              <div className="quantity-controls">
                                <button
                                  className="btn-quantity"
                                  onClick={() => updateQuantity(item._id, -1)}
                                  style={{ backgroundColor: "white" }}
                                >
                                  <h2
                                    style={{
                                      color: "black",
                                      backgroundColor: "white",
                                    }}
                                  >
                                    -
                                  </h2>
                                </button>
                                <span className="quantity-display">
                                  {item.quantity}
                                </span>
                                <button
                                  className="btn-quantity"
                                  onClick={() => updateQuantity(item._id, 1)}
                                  style={{ backgroundColor: "white" }}
                                >
                                  <h2
                                    style={{
                                      color: "black",
                                      backgroundColor: "white",
                                    }}
                                  >
                                    +
                                  </h2>
                                </button>
                              </div>
                              <div className="item-total">
                                {currency(itemTotal)}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {cart.length > 0 && (
                    <div className="cart-footer">
                      <div className="total-section">
                        <div className="total-row">
                          <div className="total-label">Total</div>
                          <div className="total-amount">
                            {currency(totalAmount)}
                          </div>
                        </div>
                      </div>
                      <button
                        className="btn-place-order"
                        onClick={handlePlaceOrder}
                      >
                        <Receipt size={20} />
                        Place Order
                      </button>
                    </div>
                  )}

                  {recentOrder && (
                    <div className="success-message">
                      <span className="success-text">
                        <CheckCircle2 size={18} />
                        Order #{recentOrder.orderId
                          ?.slice(-6)
                          .toUpperCase()}{" "}
                        placed!
                      </span>
                      <button
                        className="btn-print"
                        onClick={() => handlePrintBill(recentOrder)}
                      >
                        <Printer size={16} />
                        Print
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Orders Tabs */}
              {activeTab !== "cart" && (
                <>
                  {activeTab === "completed" && (
                    <div className="revenue-badge">
                      <DollarSign size={20} />
                      <span>Total Revenue: {currency(totalRevenue)}</span>
                    </div>
                  )}

                  <div className="orders-list">
                    {filteredOrders.length === 0 ? (
                      <div className="cart-empty">
                        <div className="empty-icon">
                          <Package size={36} color="#9ca3af" />
                        </div>
                        <p
                          style={{
                            fontWeight: 600,
                            color: "#495057",
                            marginBottom: "0.5rem",
                          }}
                        >
                          No {activeTab} orders
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6c757d" }}>
                          Orders will appear here
                        </p>
                      </div>
                    ) : (
                      filteredOrders.map((order) => (
                        <div key={order._id} className="order-card">
                          <div className="order-header">
                            <div>
                              <div className="order-id">
                                #
                                {order.orderId?.slice(-8).toUpperCase() ||
                                  order._id.slice(-8).toUpperCase()}
                              </div>
                              <div className="order-time">
                                {new Date(order.createdAt).toLocaleTimeString(
                                  "en-IN",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                  }
                                )}
                              </div>
                            </div>
                            <span
                              className={`status-badge status-${order.status}`}
                            >
                              {getStatusIcon(order.status)}
                              {order.status.charAt(0).toUpperCase() +
                                order.status.slice(1)}
                            </span>
                          </div>

                          <div className="order-items">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="order-item">
                                <span className="order-item-name">
                                  {item.itemName} × {item.quantity}
                                </span>
                                <span>
                                  {currency(item.price * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="order-total">
                            <span>Total</span>
                            <span className="order-total-amount">
                              {currency(order.totalAmount)}
                            </span>
                          </div>

                          <div className="order-actions">
                            {activeTab === "ongoing" && (
                              <>
                                <button
                                  className="btn-complete"
                                  onClick={() =>
                                    handleStatusUpdate(order._id, "completed")
                                  }
                                >
                                  <CheckCircle2 size={16} />
                                  Complete
                                </button>
                                <button
                                  className="btn-cancel-order"
                                  onClick={() =>
                                    handleStatusUpdate(order._id, "cancelled")
                                  }
                                >
                                  <XCircle size={16} />
                                  Cancel
                                </button>
                              </>
                            )}

                            {activeTab === "completed" && (
                              <button
                                className="btn-print"
                                style={{ width: "100%" }}
                                onClick={() => handlePrintBill(order)}
                              >
                                <Printer size={16} />
                                Print Bill
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Addon Selection Modal */}
        {showAddonModal && selectedProduct && (
          <div
            className="modal-overlay"
            onClick={() => setShowAddonModal(false)}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">{selectedProduct.name}</h3>
                <p className="modal-subtitle">Select add-ons for your order</p>
              </div>

              <div className="addons-list">
                {selectedProduct.addons.map((addon) => {
                  const isSelected = selectedAddons.find(
                    (a) => a.name === addon.name
                  );
                  return (
                    <div
                      key={addon.name}
                      className={`addon-checkbox-item ${
                        isSelected ? "selected" : ""
                      }`}
                      onClick={() => toggleAddon(addon)}
                    >
                      <input
                        type="checkbox"
                        className="addon-checkbox"
                        checked={!!isSelected}
                        onChange={() => {}}
                      />
                      <div className="addon-info">
                        <span className="addon-name">{addon.name}</span>
                        <span className="addon-price">+₹{addon.price}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="modal-footer">
                <button
                  className="btn-modal-cancel"
                  onClick={() => setShowAddonModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn-modal-confirm"
                  onClick={confirmAddToCart}
                >
                  <Plus size={18} />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default BillerDashboard;
