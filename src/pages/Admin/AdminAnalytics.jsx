import { useEffect, useState } from "react";
import axiosInstance from "../api/api";
import RevenueChart from "../../components/RevenueChart";

const AdminAnalytics = () => {
  const [data, setData] = useState([]);
  const [period, setPeriod] = useState("day");

  useEffect(() => {
    const fetchAnalytics = async () => {
      const { data } = await axiosInstance.get(`/analytics?period=${period}`);
      setData(data);
    };
    fetchAnalytics();
  }, [period]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Revenue Analytics</h4>
        <div>
          <select
            className="form-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="day">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      <RevenueChart data={data} />
    </div>
  );
};

export default AdminAnalytics;
