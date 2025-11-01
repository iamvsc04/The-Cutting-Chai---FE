// src/components/Dashboard.jsx
import React, { useEffect, useState } from "react";
import axiosInstance from "../api/api";
import {
  TrendingUp,
  Calendar,
  CalendarDays,
  ShoppingBag,
  CalendarRange,
} from "lucide-react";

const Dashboard = () => {
  const [summary, setSummary] = useState({
    today: 0,
    week: 0,
    month: 0,
    totalOrders: 0,
  });
  const [customRevenue, setCustomRevenue] = useState(null);
  const [customRange, setCustomRange] = useState({
    start: "",
    end: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCustom, setIsLoadingCustom] = useState(false);

  // Fetch summary data (today/week/month)
  useEffect(() => {
    const fetchSummary = async () => {
      setIsLoading(true);
      try {
        const { data } = await axiosInstance.get("/analytics/summary");
        setSummary({
          today: data.today || 0,
          week: data.week || 0,
          month: data.month || 0,
          totalOrders: data.totalOrders || 0,
        });
      } catch (err) {
        console.error("Failed to fetch summary", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSummary();
  }, []);

  // Fetch custom revenue for a given date range
  const fetchCustomRevenue = async () => {
    if (!customRange.start || !customRange.end) {
      alert("Please select both start and end dates");
      return;
    }
    setIsLoadingCustom(true);
    try {
      const { data } = await axiosInstance.get(
        `/analytics/revenue?start=${customRange.start}&end=${customRange.end}`
      );
      setCustomRevenue(data.total || 0);
    } catch (err) {
      console.error("Failed to fetch custom revenue", err);
    } finally {
      setIsLoadingCustom(false);
    }
  };

  const stats = [
    {
      title: "Today's Revenue",
      value: `₹${(summary.today || 0).toLocaleString("en-IN")}`,
      icon: TrendingUp,
      color: "#10b981",
      bgColor: "#f0fdf4",
      borderColor: "#bbf7d0",
    },
    {
      title: "This Week",
      value: `₹${(summary.week || 0).toLocaleString("en-IN")}`,
      icon: Calendar,
      color: "#3b82f6",
      bgColor: "#eff6ff",
      borderColor: "#bfdbfe",
    },
    {
      title: "This Month",
      value: `₹${(summary.month || 0).toLocaleString("en-IN")}`,
      icon: CalendarDays,
      color: "#8b5cf6",
      bgColor: "#f5f3ff",
      borderColor: "#ddd6fe",
    },
    {
      title: "Total Orders",
      value: (summary.totalOrders || 0).toLocaleString("en-IN"),
      icon: ShoppingBag,
      color: "#f59e0b",
      bgColor: "#fffbeb",
      borderColor: "#fde68a",
    },
  ];

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -400px 0;
          }
          100% {
            background-position: 400px 0;
          }
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          animation: fadeInUp 0.5s ease-out;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          border: 1px solid #e9ecef;
          transition: all 0.3s ease;
          animation: fadeInUp 0.5s ease-out both;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
          border-color: #dee2e6;
        }

        .stat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .stat-icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-width: 1.5px;
          border-style: solid;
        }

        .stat-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: #6c757d;
          margin-bottom: 0.5rem;
          letter-spacing: 0.01em;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1.2;
          margin: 0;
        }

        .custom-range-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          border: 1px solid #e9ecef;
          animation: fadeInUp 0.5s ease-out both;
        }

        .date-picker {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .date-picker input {
          padding: 0.5rem 0.75rem;
          border: 1px solid #dee2e6;
          border-radius: 6px;
          font-size: 0.9rem;
        }

        .date-picker button {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 6px;
          background-color: #2563eb;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .date-picker button:hover {
          background-color: #1d4ed8;
        }

        .custom-value {
          font-size: 1.75rem;
          font-weight: bold;
          color: #2563eb;
          margin-top: 0.5rem;
        }

        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .stat-card {
            padding: 1.25rem;
          }

          .stat-value {
            font-size: 1.75rem;
          }

          .stat-icon-wrapper {
            width: 40px;
            height: 40px;
          }

          .date-picker {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      {/* Revenue Summary Grid */}
      <div className="dashboard-grid">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="stat-card skeleton-card"></div>
            ))}
          </>
        ) : (
          stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="stat-card">
                <div className="stat-header">
                  <div>
                    <div className="stat-title">{stat.title}</div>
                    <h3 className="stat-value">{stat.value}</h3>
                  </div>
                  <div
                    className="stat-icon-wrapper"
                    style={{
                      backgroundColor: stat.bgColor,
                      borderColor: stat.borderColor,
                      color: stat.color,
                    }}
                  >
                    <Icon size={24} strokeWidth={2} />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Custom Revenue Picker */}
      <div className="custom-range-card" style={{ marginTop: "2rem" }}>
        <div className="stat-header">
          <div>
            <div className="stat-title">Custom Revenue Range</div>
            <p style={{ color: "#6c757d", fontSize: "0.9rem" }}>
              Select start and end dates to view total revenue
            </p>
          </div>
          <div
            className="stat-icon-wrapper"
            style={{
              backgroundColor: "#eff6ff",
              borderColor: "#bfdbfe",
              color: "#2563eb",
            }}
          >
            <CalendarRange size={24} />
          </div>
        </div>

        <div className="date-picker">
          <input
            type="date"
            value={customRange.start}
            onChange={(e) =>
              setCustomRange((prev) => ({ ...prev, start: e.target.value }))
            }
          />
          <input
            type="date"
            value={customRange.end}
            onChange={(e) =>
              setCustomRange((prev) => ({ ...prev, end: e.target.value }))
            }
          />
          <button onClick={fetchCustomRevenue} disabled={isLoadingCustom}>
            {isLoadingCustom ? "Loading..." : "Fetch Revenue"}
          </button>
        </div>

        {customRevenue !== null && (
          <div className="custom-value">
            ₹{customRevenue.toLocaleString("en-IN")}
          </div>
        )}
      </div>
    </>
  );
};

export default Dashboard;
