import React, { useState, useEffect } from "react";
import axiosInstance from "../../api/api";
import {
  Plus,
  Trash2,
  Undo,
  UtensilsCrossed,
  Tag,
  Search,
  AlertCircle,
} from "lucide-react";

export default function MenuManager() {
  const [view, setView] = useState("menu");
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: "", image: "" });
  const [newItem, setNewItem] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
  });
  const [editingItemId, setEditingItemId] = useState(null);

  const [deletedItems, setDeletedItems] = useState([]);
  const [deletedCategories, setDeletedCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (view === "menu" || view === "addItem") fetchMenu();
    if (view === "category" || view === "addItem") fetchCategories();
  }, [view]);

  const fetchMenu = async () => {
    try {
      const res = await axiosInstance.get("/menu");
      setMenu(res.data);
    } catch (err) {
      console.error("Error fetching menu:", err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axiosInstance.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const handleSaveMenuItem = async () => {
    try {
      const formattedAddons = (newItem.addons || []).map((a) => ({
        name: a.name.trim(),
        price: Number(a.price),
      }));

      const res = await axiosInstance.put(`/menu/${editingItemId}`, {
        ...newItem,
        addons: formattedAddons,
      });

      setMenu((prev) =>
        prev.map((m) => (m._id === editingItemId ? res.data : m))
      );

      setEditingItemId(null);
      setNewItem({
        name: "",
        price: "",
        category: "",
        description: "",
        addons: [],
      });
      setView("menu");
      alert("Item updated successfully!");
    } catch (err) {
      console.error("Error updating item:", err);
      alert("Failed to update item");
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) return alert("Category name is required");
    try {
      const res = await axiosInstance.post("/categories", newCategory);
      setCategories((prev) => [...prev, res.data]);
      setNewCategory({ name: "", image: "" });
    } catch (err) {
      console.error("Error adding category:", err);
      alert(err.response?.data?.message || "Failed to add category");
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?"))
      return;
    try {
      const toDelete = categories.find((c) => c._id === id);
      setDeletedCategories((prev) => [...prev, toDelete]);
      await axiosInstance.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      console.error("Error deleting category:", err);
      alert(err.response?.data?.message || "Failed to delete category");
    }
  };

  const handleEditMenu = (item) => {
    setNewItem({
      name: item.name,
      price: item.price,
      category: item.category?._id || item.category,
      description: item.description || "",
      addons: (item.addons || []).map((a) => ({
        name: a.name,
        price: a.price,
      })),
    });
    setEditingItemId(item._id);
    setView("addItem");
  };

  const handleUndoDeleteCategory = async () => {
    const last = deletedCategories.pop();
    if (!last) return alert("No recently deleted category");
    try {
      const res = await axiosInstance.post("/categories", {
        name: last.name,
        image: last.image,
      });
      setCategories((prev) => [...prev, res.data]);
      setDeletedCategories([...deletedCategories]);
    } catch (err) {
      console.error("Error restoring category:", err);
    }
  };

  const handleAddMenuItem = async () => {
    const { name, price, category, description, addons = [] } = newItem;

    if (!name || !price || !category) {
      alert("All fields are required");
      return;
    }

    try {
      const formattedAddons = addons
        .filter((a) => a.name && a.price) // only include filled addons
        .map((a) => ({
          name: a.name.trim(),
          price: Number(a.price),
        }));

      const res = await axiosInstance.post("/menu", {
        name,
        price: Number(price),
        category,
        description,
        addons: formattedAddons,
      });

      setMenu((prev) => [...prev, res.data]);

      // Reset the form
      setNewItem({
        name: "",
        price: "",
        category: "",
        description: "",
        addons: [],
      });

      setView("menu");
    } catch (err) {
      console.error("Error adding menu item:", err);
      alert(err.response?.data?.message || "Failed to add item");
    }
  };

  const handleDeleteMenu = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      const toDelete = menu.find((m) => m._id === id);
      setDeletedItems((prev) => [...prev, toDelete]);
      await axiosInstance.delete(`/menu/${id}`);
      setMenu((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      console.error("Error deleting menu item:", err);
    }
  };

  const handleUndoDeleteMenu = async () => {
    const last = deletedItems.pop();
    if (!last) return alert("No recently deleted item");
    try {
      const res = await axiosInstance.post("/menu", {
        name: last.name,
        price: last.price,
        category: last.category?._id || last.category,
        description: last.description,
      });
      setMenu((prev) => [...prev, res.data]);
      setDeletedItems([...deletedItems]);
    } catch (err) {
      console.error("Error restoring menu item:", err);
    }
  };

  const filteredMenu = menu.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderCategoryView = () => (
    <div className="view-section">
      <div className="section-header">
        <div className="header-icon-wrapper">
          <Tag size={24} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="section-title">Manage Categories</h2>
          <p className="section-subtitle">
            Add, view, and manage menu categories
          </p>
        </div>
      </div>

      <div className="action-form">
        <input
          type="text"
          className="form-input"
          placeholder="Category name *"
          value={newCategory.name}
          onChange={(e) =>
            setNewCategory({ ...newCategory, name: e.target.value })
          }
        />
        <input
          type="text"
          className="form-input"
          placeholder="Image URL (optional)"
          value={newCategory.image}
          onChange={(e) =>
            setNewCategory({ ...newCategory, image: e.target.value })
          }
        />
        <button className="btn btn-primary" onClick={handleAddCategory}>
          <Plus size={18} />
          <span>Add Category</span>
        </button>
        <button
          className="btn btn-secondary"
          onClick={handleUndoDeleteCategory}
        >
          <Undo size={18} />
          <span>Undo Delete</span>
        </button>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category Name</th>
              <th>Image Preview</th>
              <th className="action-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan="3" className="empty-cell">
                  <div className="empty-state">
                    <div className="empty-icon">
                      <Tag size={32} color="#9ca3af" />
                    </div>
                    <p className="empty-text">No categories available</p>
                    <p className="empty-subtext">
                      Add your first category using the form above
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="table-text-bold">{cat.name}</td>
                  <td>
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="preview-image"
                      />
                    ) : (
                      <span className="no-data">No image</span>
                    )}
                  </td>
                  <td className="action-col">
                    <button
                      className="btn btn-danger-small"
                      onClick={() => handleDeleteCategory(cat._id)}
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMenuView = () => (
    <div className="view-section">
      <div className="section-header">
        <div className="header-icon-wrapper">
          <UtensilsCrossed size={24} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="section-title">Menu Items</h2>
          <p className="section-subtitle">View and manage all menu items</p>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search menu items by name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-secondary" onClick={handleUndoDeleteMenu}>
          <Undo size={18} />
          <span>Undo Delete</span>
        </button>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Description</th>
              <th className="action-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMenu.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-cell">
                  <div className="empty-state">
                    <div className="empty-icon">
                      <UtensilsCrossed size={32} color="#9ca3af" />
                    </div>
                    <p className="empty-text">
                      {searchTerm
                        ? "No items match your search"
                        : "No menu items available"}
                    </p>
                    <p className="empty-subtext">
                      {searchTerm
                        ? "Try a different search term"
                        : "Add your first menu item using the 'Add Item' tab"}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredMenu.map((item) => (
                <tr key={item._id}>
                  <td className="table-text-bold">{item.name}</td>
                  <td>
                    {item.category?.name ? (
                      <span className="badge badge-blue">
                        {item.category.name}
                      </span>
                    ) : (
                      <span className="no-data">No category</span>
                    )}
                  </td>
                  <td>
                    <span className="badge badge-green">₹{item.price}</span>
                  </td>
                  <td className="table-text-secondary">
                    {item.description || (
                      <span className="no-data">No description</span>
                    )}
                    {item.addons && item.addons.length > 0 && (
                      <div
                        style={{
                          marginTop: 6,
                          fontSize: 12,
                          color: "#374151",
                        }}
                      >
                        Add-ons: {item.addons.map((a) => a.name).join(", ")}
                      </div>
                    )}
                  </td>
                  <td className="action-col">
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleEditMenu(item)}
                      style={{ marginRight: 8 }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn btn-danger-small"
                      onClick={() => handleDeleteMenu(item._id)}
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAddItemView = () => (
    <div className="view-section">
      <div className="section-header">
        <div className="header-icon-wrapper">
          <Plus size={24} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="section-title">Add New Menu Item</h2>
          <p className="section-subtitle">
            Fill in the details to add a new item to your menu
          </p>
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">
            Item Name <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Masala Chai"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Price (₹) <span className="required">*</span>
          </label>
          <input
            type="number"
            className="form-input"
            placeholder="e.g., 20"
            value={newItem.price}
            onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Category <span className="required">*</span>
          </label>
          <select
            className="form-select"
            value={newItem.category}
            onChange={(e) =>
              setNewItem({ ...newItem, category: e.target.value })
            }
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Hot and spicy traditional chai"
            value={newItem.description}
            onChange={(e) =>
              setNewItem({ ...newItem, description: e.target.value })
            }
          />
        </div>
      </div>

      {/* ✅ Add-ons Section */}
      <div className="addons-section">
        <label className="form-label">Add-ons (Optional)</label>

        {newItem.addons && newItem.addons.length > 0 ? (
          newItem.addons.map((addon, index) => (
            <div key={index} className="addon-row">
              <input
                type="text"
                className="form-input addon-input"
                placeholder="Addon name (e.g., Extra Ginger)"
                value={addon.name}
                onChange={(e) => {
                  const updated = [...newItem.addons];
                  updated[index].name = e.target.value;
                  setNewItem({ ...newItem, addons: updated });
                }}
              />
              <input
                type="number"
                className="form-input addon-price"
                placeholder="₹"
                value={addon.price}
                onChange={(e) => {
                  const updated = [...newItem.addons];
                  updated[index].price = e.target.value;
                  setNewItem({ ...newItem, addons: updated });
                }}
              />
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  const updated = newItem.addons.filter((_, i) => i !== index);
                  setNewItem({ ...newItem, addons: updated });
                }}
              >
                ❌
              </button>
            </div>
          ))
        ) : (
          <p className="no-addons">No add-ons added yet.</p>
        )}

        <button
          className="btn btn-secondary btn-sm"
          onClick={() =>
            setNewItem({
              ...newItem,
              addons: [...(newItem.addons || []), { name: "", price: "" }],
            })
          }
        >
          ➕ Add Add-on
        </button>
      </div>

      <button
        className="btn btn-primary btn-large"
        onClick={editingItemId ? handleSaveMenuItem : handleAddMenuItem}
      >
        <Plus size={20} />
        <span>{editingItemId ? "Update Item" : "Add Item to Menu"}</span>
      </button>
    </div>
  );

  return (
    <>
      <style>{`
      .addons-section {
        margin-top: 1.5rem;
        border-top: 1px solid #eee;
        padding-top: 1rem;
      }

      .addon-row {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
      }

      .addon-input {
        flex: 2;
      }

      .addon-price {
        flex: 1;
        max-width: 80px;
      }

      .btn-sm {
        padding: 4px 8px;
        font-size: 12px;
        border-radius: 6px;
        cursor: pointer;
      }

      .btn-secondary {
        background-color: #e5e7eb;
        color: #111;
        border: 1px solid #d1d5db;
      }

      .btn-danger {
        background-color: #ef4444;
        color: white;
        border: none;
      }

      .no-addons {
        font-size: 13px;
        color: #6b7280;
        margin-bottom: 0.5rem;
      }

        /* Container */
        .menu-manager-container {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        /* Tabs */
        .menu-tabs {
          display: flex;
          gap: 0;
          padding: 0;
          background: #f8f9fa;
          border-bottom: 2px solid #e9ecef;
          overflow-x: auto;
        }

        .tab-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem 1.5rem;
          border: none;
          background: transparent;
          color: #6c757d;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          border-bottom: 3px solid transparent;
          white-space: nowrap;
        }

        .tab-btn:hover {
          color: #495057;
          background: rgba(139, 69, 19, 0.05);
        }

        .tab-btn-active {
          color: #8B4513;
          background: white;
          border-bottom-color: #8B4513;
        }

        /* Content Area */
        .menu-content {
          padding: 2rem;
          background: white;
        }

        /* View Section */
        .view-section {
          max-width: 100%;
        }

        /* Section Header */
        .section-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 2px solid #f1f3f5;
        }

        .header-icon-wrapper {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .section-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0 0 0.25rem 0;
          line-height: 1.2;
        }

        .section-subtitle {
          font-size: 0.95rem;
          color: #6c757d;
          margin: 0;
        }

        /* Action Form */
        .action-form {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        /* Form Elements */
        .form-input,
        .form-select,
        .search-input {
          padding: 0.75rem 1rem;
          border: 1.5px solid #dee2e6;
          border-radius: 8px;
          font-size: 0.9rem;
          color: #212529;
          background: white;
          transition: all 0.2s ease;
        }

        .form-input {
          flex: 1;
          min-width: 200px;
        }

        .form-input:focus,
        .form-select:focus,
        .search-input:focus {
          outline: none;
          border-color: #8B4513;
          box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
        }

        .form-input::placeholder,
        .search-input::placeholder {
          color: #adb5bd;
        }

        /* Buttons */
        .btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          border: none;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .btn-primary {
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(139, 69, 19, 0.2);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(139, 69, 19, 0.3);
        }

        .btn-secondary {
          background: #f8f9fa;
          color: #495057;
          border: 1.5px solid #dee2e6;
        }

        .btn-secondary:hover {
          background: #e9ecef;
          border-color: #ced4da;
        }

        .btn-danger-small {
          background: #dc3545;
          color: white;
          padding: 0.5rem 1rem;
          font-size: 0.85rem;
        }

        .btn-danger-small:hover {
          background: #c82333;
          transform: translateY(-1px);
        }

        .btn-large {
          padding: 1rem 2rem;
          font-size: 1rem;
        }

        /* Toolbar */
        .toolbar {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .search-box {
          position: relative;
          flex: 1;
          min-width: 280px;
          max-width: 500px;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #6c757d;
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding-left: 2.75rem;
        }

        /* Table */
        .data-table-wrapper {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          overflow: hidden;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }

        .data-table thead {
          background: #f8f9fa;
        }

        .data-table th {
          padding: 1rem;
          text-align: left;
          font-size: 0.8125rem;
          font-weight: 700;
          color: #495057;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 2px solid #e9ecef;
        }

        .data-table td {
          padding: 1.25rem 1rem;
          font-size: 0.9rem;
          color: #212529;
          border-bottom: 1px solid #f1f3f5;
        }

        .data-table tbody tr {
          transition: background 0.15s ease;
        }

        .data-table tbody tr:hover {
          background: #f8f9fa;
        }

        .data-table tbody tr:last-child td {
          border-bottom: none;
        }

        .action-col {
          width: 140px;
          text-align: center;
        }

        .table-text-bold {
          font-weight: 600;
          color: #1a1a1a;
        }

        .table-text-secondary {
          color: #6c757d;
          font-size: 0.875rem;
        }

        .no-data {
          color: #adb5bd;
          font-style: italic;
          font-size: 0.875rem;
        }

        /* Badges */
        .badge {
          display: inline-block;
          padding: 0.375rem 0.75rem;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          border: 1px solid;
        }

        .badge-green {
          background: #d1fae5;
          color: #065f46;
          border-color: #6ee7b7;
        }

        .badge-blue {
          background: #dbeafe;
          color: #1e40af;
          border-color: #93c5fd;
        }

        /* Preview Image */
        .preview-image {
          width: 56px;
          height: 56px;
          border-radius: 8px;
          object-fit: cover;
          border: 1px solid #e9ecef;
        }

        /* Empty State */
        .empty-cell {
          padding: 3rem 1rem !important;
        }

        .empty-state {
          text-align: center;
        }

        .empty-icon {
          width: 72px;
          height: 72px;
          background: #f8f9fa;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
        }

        .empty-text {
          font-size: 1rem;
          font-weight: 600;
          color: #495057;
          margin: 0 0 0.5rem 0;
        }

        .empty-subtext {
          font-size: 0.875rem;
          color: #6c757d;
          margin: 0;
        }

        /* Form Grid */
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label {
          font-size: 0.875rem;
          font-weight: 600;
          color: #495057;
        }

        .required {
          color: #dc3545;
          margin-left: 2px;
        }

        .form-select {
          width: 100%;
          cursor: pointer;
        }

        /* Info Alert */
        .info-alert {
          display: flex;
          align-items: start;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-left: 4px solid #3b82f6;
          border-radius: 8px;
          margin-bottom: 2rem;
        }

        .alert-text {
          font-size: 0.9rem;
          color: #1e40af;
          margin: 0;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .menu-content {
            padding: 1.5rem 1rem;
          }

          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .action-form {
            flex-direction: column;
          }

          .form-input {
            min-width: 100%;
          }

          .toolbar {
            flex-direction: column;
            align-items: stretch;
          }

          .search-box {
            max-width: 100%;
          }

          .data-table {
            font-size: 0.8125rem;
          }

          .data-table th,
          .data-table td {
            padding: 0.75rem 0.5rem;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="menu-manager-container">
        <div className="menu-tabs">
          <button
            className={`tab-btn ${view === "menu" ? "tab-btn-active" : ""}`}
            onClick={() => setView("menu")}
          >
            <UtensilsCrossed size={16} />
            <span>View Menu</span>
          </button>
          <button
            className={`tab-btn ${view === "category" ? "tab-btn-active" : ""}`}
            onClick={() => setView("category")}
          >
            <Tag size={16} />
            <span>Categories</span>
          </button>
          <button
            className={`tab-btn ${view === "addItem" ? "tab-btn-active" : ""}`}
            onClick={() => setView("addItem")}
          >
            <Plus size={16} />
            <span>Add Item</span>
          </button>
        </div>

        <div className="menu-content">
          {view === "menu" && renderMenuView()}
          {view === "category" && renderCategoryView()}
          {view === "addItem" && renderAddItemView()}
        </div>
      </div>
    </>
  );
}
