const StockAlert = ({ item }) => (
  <div className="alert alert-warning d-flex justify-content-between align-items-center">
    <span>
      <strong>{item.name}</strong> is running low (Remaining: {item.quantity})
    </span>
  </div>
);

export default StockAlert;
