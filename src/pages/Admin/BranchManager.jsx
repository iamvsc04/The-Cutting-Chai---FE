// src/pages/admin/BranchManager.jsx
import { useState, useEffect } from "react";
import axiosInstance from "../../api/api";
import {
  Building2,
  Plus,
  MapPin,
  Hash,
  Printer,
  Edit2,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";

const BranchManager = () => {
  const [branches, setBranches] = useState([]);
  const [newBranch, setNewBranch] = useState({
    name: "",
    branchCode: "",
    address: "",
    printerIP: "",
  });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchBranches = async () => {
    try {
      const { data } = await axiosInstance.get("/branches");
      setBranches(data);
    } catch (err) {
      console.error("Error fetching branches:", err);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const submitBranch = async (e) => {
    e?.preventDefault();
    try {
      setLoading(true);
      if (editing) {
        await axiosInstance.put(`/branches/${editing._id}`, newBranch);
      } else {
        await axiosInstance.post("/branches", {
          name: newBranch.name,
          branchCode: newBranch.branchCode,
          address: newBranch.address || "N/A",
          printerIP: newBranch.printerIP,
        });
      }
      setNewBranch({ name: "", branchCode: "", address: "", printerIP: "" });
      setEditing(null);
      fetchBranches();
    } catch (err) {
      console.error("Error saving branch:", err);
      alert(err.response?.data?.message || "Failed to save branch");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (b) => {
    setEditing(b);
    setNewBranch({
      name: b.name || "",
      branchCode: b.branchCode || "",
      address: b.address || "",
      printerIP: b.printerIP || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditing(null);
    setNewBranch({ name: "", branchCode: "", address: "", printerIP: "" });
  };

  const deleteBranch = async (id) => {
    if (
      !window.confirm("Delete branch? This will unlink billers assigned to it.")
    )
      return;
    try {
      setLoading(true);
      await axiosInstance.delete(`/branches/${id}`);
      alert("Branch deleted; billers unlinked");
      fetchBranches();
    } catch (err) {
      console.error("Error deleting branch:", err);
      alert(err.response?.data?.message || "Failed to delete branch");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .branch-container {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .branch-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 2rem;
          border-bottom: 2px solid #f1f3f5;
        }

        .branch-icon-wrapper {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .branch-header-text h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0 0 0.25rem 0;
        }

        .branch-header-text p {
          font-size: 0.95rem;
          color: #6c757d;
          margin: 0;
        }

        .branch-content {
          padding: 2rem;
        }

        .form-section-branch {
          background: #f8f9fa;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          padding: 2rem;
          margin-bottom: 2rem;
        }

        .form-section-branch.editing {
          border-color: #8B4513;
          background: linear-gradient(135deg, rgba(139, 69, 19, 0.05) 0%, rgba(212, 165, 116, 0.05) 100%);
        }

        .form-header-branch {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .form-title-branch {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.25rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
        }

        .btn-cancel-branch {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: white;
          color: #6c757d;
          border: 1.5px solid #dee2e6;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-cancel-branch:hover {
          background: #f8f9fa;
          border-color: #ced4da;
        }

        .alert-warning-branch {
          display: flex;
          align-items: start;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          background: #fef3c7;
          border: 1px solid #fde68a;
          border-left: 4px solid #f59e0b;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .alert-warning-text {
          font-size: 0.875rem;
          color: #92400e;
          margin: 0;
        }

        .form-grid-branch {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .form-group-branch {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label-branch {
          font-size: 0.875rem;
          font-weight: 600;
          color: #495057;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .required-star-branch {
          color: #dc3545;
        }

        .form-input-branch {
          width: 80%;
          padding: 0.75rem 1rem;
          border: 1.5px solid #dee2e6;
          border-radius: 8px;
          font-size: 0.9rem;
          color: #212529;
          background: white;
          transition: all 0.2s ease;
        }

        .form-input-branch:focus {
          outline: none;
          border-color: #8B4513;
          box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
        }

        .form-input-branch:disabled {
          background: #e9ecef;
          cursor: not-allowed;
          opacity: 0.7;
        }

        .form-input-branch::placeholder {
          color: #adb5bd;
        }

        .form-actions-branch {
          display: flex;
          gap: 0.75rem;
        }

        .btn-submit-branch {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.875rem 1.75rem;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(139, 69, 19, 0.2);
        }

        .btn-submit-branch:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(139, 69, 19, 0.3);
        }

        .btn-submit-branch:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .branches-list-section {
          background: white;
        }

        .list-header-branch {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #f1f3f5;
        }

        .list-title-branch {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
        }

        .branch-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 32px;
          height: 32px;
          padding: 0 0.75rem;
          background: #e9ecef;
          color: #495057;
          border-radius: 16px;
          font-size: 0.875rem;
          font-weight: 700;
        }

        .branches-grid {
          display: grid;
          gap: 1rem;
        }

        .branch-card {
          background: white;
          border: 1.5px solid #e9ecef;
          border-radius: 12px;
          padding: 1.5rem;
          transition: all 0.2s ease;
        }

        .branch-card:hover {
          border-color: #8B4513;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          transform: translateY(-2px);
        }

        .branch-card-content {
          display: flex;
          justify-content: space-between;
          align-items: start;
          gap: 1rem;
        }

        .branch-info {
          flex: 1;
        }

        .branch-name {
          font-size: 1.125rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0 0 0.75rem 0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .branch-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .branch-detail-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #6c757d;
        }

        .branch-detail-label {
          font-weight: 600;
          color: #495057;
        }

        .branch-code-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: #1e40af;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 700;
          border: 1px solid #93c5fd;
          font-family: 'Courier New', monospace;
        }

        .branch-actions {
          display: flex;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .btn-edit-branch {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.5rem 0.875rem;
          background: white;
          color: #495057;
          border: 1.5px solid #dee2e6;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-edit-branch:hover {
          background: #f8f9fa;
          border-color: #8B4513;
          color: #8B4513;
        }

        .btn-delete-branch {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.5rem 0.875rem;
          background: white;
          color: #dc3545;
          border: 1.5px solid #dc3545;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-delete-branch:hover {
          background: #dc3545;
          color: white;
        }

        .empty-state-branch {
          text-align: center;
          padding: 4rem 2rem;
        }

        .empty-icon-branch {
          width: 80px;
          height: 80px;
          background: #f8f9fa;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
        }

        .empty-text-branch {
          font-size: 1.125rem;
          font-weight: 600;
          color: #495057;
          margin: 0 0 0.5rem 0;
        }

        .empty-subtext-branch {
          font-size: 0.95rem;
          color: #6c757d;
          margin: 0;
        }

        @media (max-width: 768px) {
          .branch-content {
            padding: 1.5rem;
          }

          .form-section-branch {
            padding: 1.5rem;
          }

          .form-grid-branch {
            grid-template-columns: 1fr;
          }

          .form-actions-branch {
            flex-direction: column;
          }

          .branch-card-content {
            flex-direction: column;
          }

          .branch-actions {
            width: 100%;
            justify-content: flex-start;
          }
        }
      `}</style>

      <div className="branch-container">
        {/* Header */}
        <div className="branch-header">
          <div className="branch-icon-wrapper">
            <Building2 size={28} color="white" strokeWidth={2.5} />
          </div>
          <div className="branch-header-text">
            <h2>Branch Management</h2>
            <p>Manage branch locations and configurations</p>
          </div>
        </div>

        <div className="branch-content">
          {/* Form Section */}
          <form
            onSubmit={submitBranch}
            className={`form-section-branch ${editing ? "editing" : ""}`}
          >
            <div className="form-header-branch">
              <h3 className="form-title-branch">
                {editing ? <Edit2 size={24} /> : <Plus size={24} />}
                {editing ? "Edit Branch" : "Add New Branch"}
              </h3>
              {editing && (
                <button
                  type="button"
                  className="btn-cancel-branch"
                  onClick={cancelEdit}
                >
                  <X size={16} />
                  Cancel
                </button>
              )}
            </div>

            {editing && (
              <div className="alert-warning-branch">
                <AlertCircle
                  size={20}
                  color="#f59e0b"
                  style={{ flexShrink: 0 }}
                />
                <p className="alert-warning-text">
                  You are editing <strong>{editing.name}</strong>. Branch code
                  cannot be changed to avoid breaking references.
                </p>
              </div>
            )}

            <div className="form-grid-branch">
              <div className="form-group-branch">
                <label className="form-label-branch">
                  <Building2 size={14} />
                  Branch Name <span className="required-star-branch">*</span>
                </label>
                <input
                  type="text"
                  className="form-input-branch"
                  placeholder="e.g., Main Branch"
                  value={newBranch.name}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group-branch">
                <label className="form-label-branch">
                  <Hash size={14} />
                  Branch Code <span className="required-star-branch">*</span>
                </label>
                <input
                  type="text"
                  className="form-input-branch"
                  placeholder="e.g., BR001"
                  value={newBranch.branchCode}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, branchCode: e.target.value })
                  }
                  required
                  disabled={!!editing}
                />
              </div>

              <div className="form-group-branch">
                <label className="form-label-branch">
                  <MapPin size={14} />
                  Address
                </label>
                <input
                  type="text"
                  className="form-input-branch"
                  placeholder="e.g., 123 Main St, City"
                  value={newBranch.address}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, address: e.target.value })
                  }
                />
              </div>

              <div className="form-group-branch">
                <label className="form-label-branch">
                  <Printer size={14} />
                  Printer IP
                </label>
                <input
                  type="text"
                  className="form-input-branch"
                  placeholder="e.g., 192.168.1.100"
                  value={newBranch.printerIP}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, printerIP: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-actions-branch">
              <button
                type="submit"
                className="btn-submit-branch"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTopColor: "white",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    ></div>
                    {editing ? "Saving..." : "Adding..."}
                  </>
                ) : (
                  <>
                    {editing ? <Edit2 size={18} /> : <Plus size={18} />}
                    {editing ? "Save Changes" : "Add Branch"}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Branches List */}
          <div className="branches-list-section">
            <div className="list-header-branch">
              <Building2 size={24} color="#495057" />
              <h3 className="list-title-branch">Branches</h3>
              <span className="branch-count">{branches.length}</span>
            </div>

            {branches.length === 0 ? (
              <div className="empty-state-branch">
                <div className="empty-icon-branch">
                  <Building2 size={36} color="#9ca3af" />
                </div>
                <p className="empty-text-branch">No branches found</p>
                <p className="empty-subtext-branch">
                  Add your first branch using the form above
                </p>
              </div>
            ) : (
              <div className="branches-grid">
                {branches.map((b) => (
                  <div key={b._id} className="branch-card">
                    <div className="branch-card-content">
                      <div className="branch-info">
                        <h4 className="branch-name">
                          <Building2 size={20} color="#8B4513" />
                          {b.name}
                        </h4>
                        <div className="branch-details">
                          <div className="branch-detail-item">
                            <span className="branch-detail-label">Code:</span>
                            <span className="branch-code-badge">
                              <Hash size={12} />
                              {b.branchCode}
                            </span>
                          </div>
                          <div className="branch-detail-item">
                            <MapPin size={14} color="#6c757d" />
                            <span className="branch-detail-label">
                              Address:
                            </span>
                            <span>{b.address || "Not specified"}</span>
                          </div>
                          <div className="branch-detail-item">
                            <Printer size={14} color="#6c757d" />
                            <span className="branch-detail-label">
                              Printer IP:
                            </span>
                            <span>{b.printerIP || "Not configured"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="branch-actions">
                        <button
                          className="btn-edit-branch"
                          onClick={() => startEdit(b)}
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                        <button
                          className="btn-delete-branch"
                          onClick={() => deleteBranch(b._id)}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default BranchManager;
