import { useState, useEffect } from "react";
import axiosInstance from "../../api/api";
import StockAlert from "../../components/StockAlert";

const InventoryManager = () => {
  const [stock, setStock] = useState([]);

  const fetchStock = async () => {
    const branch = JSON.parse(localStorage.getItem("user") || "{}").branchCode;
    const { data } = await axiosInstance.get(`/branches/${branch}/stock`);
    setStock(data);
  };

  useEffect(() => {
    fetchStock();
  }, []);

  return (
    <div>
      <h4>Inventory Management</h4>
      {stock
        .filter((s) => s.quantity < s.minThreshold)
        .map((item) => (
          <StockAlert key={item._id} item={item} />
        ))}
    </div>
  );
};

export default InventoryManager;
