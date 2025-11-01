// src/pages/Admin/AdminDashboard.jsx
import { useState } from "react";
import Dashboard from "../../components/Dashboard";
import MenuManager from "./MenuManager";
import Orders from "./Orders";
import StaffManager from "./StaffManager";
import BranchManager from "./BranchManager";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingCart,
  BarChart3,
  Users,
  Building2,
  Package,
  LogOut,
  Coffee,
} from "lucide-react";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const { logout } = useAuth();

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTab(tab);
      setIsTransitioning(false);
    }, 300);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "menu":
        return <MenuManager />;
      case "orders":
        return <Orders />;
      case "staff":
        return <StaffManager />;
      case "branches":
        return <BranchManager />;
      default:
        return <Dashboard />;
    }
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "menu", label: "Menu", icon: UtensilsCrossed },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "staff", label: "Staff", icon: Users },
    { id: "branches", label: "Branches", icon: Building2 },
  ];

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes contentFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes contentFadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }

        .admin-container {
          min-height: 100vh;
          width: 100vw;
          background: #f8f9fa;
          animation: fadeIn 0.3s ease-out;
        }

        .admin-topbar {
          background: white;
          border-bottom: 1px solid #e9ecef;
          padding: 1rem 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          position: sticky;
          top: 0;
          z-index: 100;
          animation: slideDown 0.4s ease-out;
        }

        .topbar-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .brand-icon-small {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
        }

        .brand-name {
          font-size: 1.125rem;
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1.2;
          letter-spacing: -0.3px;
        }

        .brand-role {
          font-size: 0.75rem;
          color: #6c757d;
          font-weight: 500;
        }

        .btn-logout-top {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: #f8f9fa;
          border: 1px solid #dee2e6;
          border-radius: 6px;
          color: #495057;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-logout-top:hover {
          background: #e9ecef;
          border-color: #ced4da;
        }

        .tabs-nav {
          background: white;
          border-bottom: 1px solid #e9ecef;
          position: sticky;
          top: 73px;
          z-index: 50;
          animation: slideDown 0.5s ease-out;
        }

        .tabs-container-horizontal {
          display: flex;
          overflow-x: auto;
          scrollbar-width: none;
          padding: 0 2rem;
        }

        .tabs-container-horizontal::-webkit-scrollbar {
          display: none;
        }

        .tab-button {
          margin-top:1rem;
          margin-left:0.5rem;
          margin-bottom:0.5rem;
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem 1.25rem;
          background: transparent;
          border: none;
          border-bottom: 2px solid transparent;
          color: #6c757d;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .tab-button:hover {
          color: #8B4513;
          background: #f8f9fa;
        }

        .tab-button-active {
          color: #8B4513;
          border-bottom-color: #8B4513;
          background: #faf8f6;
        }

        .content-area {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .content-wrapper-admin {
          animation: contentFadeIn 0.4s ease-out;
        }

        .content-wrapper-admin.transitioning {
          animation: contentFadeOut 0.2s ease-out;
        }

        @media (max-width: 768px) {
          .admin-topbar {
            padding: 1rem;
          }

          .brand-name {
            font-size: 1rem;
          }

          .brand-role {
            display: none;
          }

          .tabs-container-horizontal {
            padding: 0 1rem;
          }

          .tab-button {
            padding: 0.875rem 1rem;
            font-size: 0.8125rem;
          }

          .content-area {
            padding: 1rem;
          }

          .btn-logout-top span {
            display: none;
          }

          .btn-logout-top {
            padding: 0.5rem;
          }
        }
      `}</style>

      <div className="admin-container">
        {/* Top Bar */}
        <div className="admin-topbar">
          <div className="topbar-brand">
            <div className="brand-icon-small">
              <Coffee size={24} color="white" strokeWidth={2.5} />
            </div>
            <div className="brand-text">
              <div className="brand-name">The Cutting Chai</div>
              <div className="brand-role">Admin Dashboard</div>
            </div>
          </div>
          <button className="btn-logout-top" onClick={logout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>

        {/* Horizontal Tabs */}
        <div className="tabs-nav">
          <div className="tabs-container-horizontal">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`tab-button ${
                    activeTab === tab.id ? "tab-button-active" : ""
                  }`}
                  onClick={() => handleTabChange(tab.id)}
                >
                  <Icon size={18} strokeWidth={2} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="content-area">
          <div
            className={`content-wrapper-admin ${
              isTransitioning ? "transitioning" : ""
            }`}
          >
            {renderContent()}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
