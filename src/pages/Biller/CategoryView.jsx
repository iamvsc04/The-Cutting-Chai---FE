// src/pages/Biller/CategoryView.jsx
import React from "react";
import ProductCard from "./ProductCard";

const CategoryView = ({ category, onAdd }) => {
  if (!category) {
    return (
      <div
        className="text-center p-5 fade-in"
        style={{
          background:
            "linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)",
          borderRadius: "12px",
          border: "2px dashed rgba(102, 126, 234, 0.3)",
        }}
      >
        <div style={{ fontSize: "3rem", marginBottom: "15px" }}>📂</div>
        <p style={{ color: "#667eea", fontSize: "1.1rem", fontWeight: "500" }}>
          Select a category to view items
        </p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          padding: "15px 20px",
          borderRadius: "12px",
          marginBottom: "20px",
          boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)",
        }}
      >
        <h5
          style={{
            color: "white",
            margin: 0,
            fontSize: "1.3rem",
            fontWeight: "bold",
            letterSpacing: "0.5px",
          }}
        >
          {category.image && (
            <img
              src={category.image}
              alt={category.name}
              style={{
                width: "30px",
                height: "30px",
                marginRight: "10px",
                borderRadius: "6px",
                verticalAlign: "middle",
              }}
            />
          )}
          {category.name}
        </h5>
        {category.description && (
          <p
            style={{
              color: "rgba(255, 255, 255, 0.9)",
              margin: "8px 0 0 0",
              fontSize: "0.9rem",
            }}
          >
            {category.description}
          </p>
        )}
      </div>

      {category.products && category.products.length > 0 ? (
        <div className="row">
          {category.products.map((p) => (
            <div className="col-md-4 mb-4" key={p._id}>
              <ProductCard product={p} onAdd={() => onAdd(p)} />
            </div>
          ))}
        </div>
      ) : (
        <div
          className="alert alert-info"
          style={{
            borderRadius: "10px",
            border: "none",
            background:
              "linear-gradient(135deg, rgba(23, 162, 184, 0.1) 0%, rgba(23, 162, 184, 0.05) 100%)",
          }}
        >
          📭 No products available in this category
        </div>
      )}
    </div>
  );
};

export default CategoryView;
