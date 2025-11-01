const ProductCard = ({ product, onAdd }) => (
  <div
    className="card shadow-sm card-gradient hover-lift smooth-transition stagger-item"
    style={{
      borderRadius: "12px",
      border: "none",
      overflow: "hidden",
      cursor: "pointer",
    }}
  >
    <div style={{ position: "relative", overflow: "hidden" }}>
      <img
        src={product.imageUrl}
        alt={product.name}
        className="card-img-top smooth-transition"
        style={{
          height: "150px",
          objectFit: "cover",
          transition: "transform 0.3s ease",
        }}
        onMouseEnter={(e) => (e.target.style.transform = "scale(1.1)")}
        onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
      />
      <div
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          padding: "4px 12px",
          borderRadius: "20px",
          fontSize: "0.85rem",
          fontWeight: "bold",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
        }}
      >
        ₹{product.price}
      </div>
    </div>
    <div className="card-body text-center" style={{ padding: "15px" }}>
      <h6
        style={{
          fontWeight: "bold",
          color: "#333",
          marginBottom: "10px",
          fontSize: "1rem",
        }}
      >
        {product.name}
      </h6>
      {product.description && (
        <p
          style={{
            fontSize: "0.85rem",
            color: "#666",
            marginBottom: "12px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {product.description}
        </p>
      )}
      <button
        className="btn btn-sm w-100 btn-animated smooth-transition"
        onClick={onAdd}
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          border: "none",
          borderRadius: "8px",
          padding: "8px 16px",
          fontWeight: "bold",
          color: "white",
          boxShadow: "0 2px 8px rgba(102, 126, 234, 0.3)",
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = "translateY(-2px)";
          e.target.style.boxShadow = "0 4px 12px rgba(102, 126, 234, 0.4)";
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = "translateY(0)";
          e.target.style.boxShadow = "0 2px 8px rgba(102, 126, 234, 0.3)";
        }}
      >
        ➕ Add to Cart
      </button>
    </div>
  </div>
);

export default ProductCard;
