// src/pages/admin/StaffManager.jsx
import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/api";
import { toast } from "react-toastify";
import {
  Users,
  UserPlus,
  Mail,
  Lock,
  Shield,
  Building2,
  Edit2,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";

const StaffManager = () => {
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "biller",
    branchCode: "",
  });
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/auth/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
      toast.error("Failed to load staff list");
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const res = await axiosInstance.get("/branches");
      setBranches(res.data);
    } catch (err) {
      console.error("Error fetching branches:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchBranches();
  }, []);

  const submitUser = async (e) => {
    e.preventDefault();

    if (!newUser.name || !newUser.email) {
      toast.warning("Please fill name and email");
      return;
    }

    if (newUser.role === "biller" && !newUser.branchCode) {
      toast.warning("Assign a branch to biller");
      return;
    }

    try {
      setLoading(true);
      if (editingUser) {
        const payload = {
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          branchCode: newUser.role === "biller" ? newUser.branchCode : null,
        };
        if (newUser.password) payload.password = newUser.password;

        await axiosInstance.put(`/auth/users/${editingUser._id}`, payload);
        toast.success("User updated");
        setEditingUser(null);
      } else {
        const payload = {
          name: newUser.name,
          email: newUser.email,
          password: newUser.password,
          role: newUser.role,
          branchCode:
            newUser.role === "biller" ? newUser.branchCode : undefined,
        };
        await axiosInstance.post("/auth/users", payload);
        toast.success(`${newUser.role} created`);
      }
      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "biller",
        branchCode: "",
      });
      fetchUsers();
    } catch (err) {
      console.error("Error saving user:", err);
      toast.error(err.response?.data?.message || "Failed to save user");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setNewUser({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "biller",
      branchCode: user.branchCode || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setNewUser({
      name: "",
      email: "",
      password: "",
      role: "biller",
      branchCode: "",
    });
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      setLoading(true);
      await axiosInstance.delete(`/auth/users/${id}`);
      toast.success("User deleted");
      fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
      toast.error(err.response?.data?.message || "Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeClass = (role) => {
    return role === "admin" ? "role-badge-admin" : "role-badge-biller";
  };

  return (
    <>
      <style>{`
        .staff-container {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .staff-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 2rem;
          border-bottom: 2px solid #f1f3f5;
        }

        .staff-icon-wrapper {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .staff-header-text h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0 0 0.25rem 0;
        }

        .staff-header-text p {
          font-size: 0.95rem;
          color: #6c757d;
          margin: 0;
        }

        .staff-content {
          padding: 2rem;
        }

        .form-section {
          background: #f8f9fa;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          padding: 2rem;
          margin-bottom: 2rem;
        }

        .form-section.editing {
          border-color: #8B4513;
          background: linear-gradient(135deg, rgba(139, 69, 19, 0.05) 0%, rgba(212, 165, 116, 0.05) 100%);
        }

        .form-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .form-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.25rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
        }

        .btn-cancel-edit {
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

        .btn-cancel-edit:hover {
          background: #f8f9fa;
          border-color: #ced4da;
        }

        .alert-info {
          display: flex;
          align-items: start;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-left: 4px solid #3b82f6;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .alert-info-text {
          font-size: 0.875rem;
          color: #1e40af;
          margin: 0;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .form-group-staff {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label-staff {
          font-size: 0.875rem;
          font-weight: 600;
          color: #495057;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .required-star {
          color: #dc3545;
        }

        .input-wrapper-staff {
          position: relative;
        }

        .input-icon-staff {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #6c757d;
          pointer-events: none;
        }

        .form-input-staff,
        .form-select-staff {
          width: 80%;
          padding: 0.75rem 1rem;
          border: 1.5px solid #dee2e6;
          border-radius: 8px;
          font-size: 0.9rem;
          color: #212529;
          background: white;
          transition: all 0.2s ease;
        }

        .form-input-staff.with-icon {
          padding-left: 2.75rem;
        }

        .form-input-staff:focus,
        .form-select-staff:focus {
          outline: none;
          border-color: #8B4513;
          box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
        }

        .form-input-staff:disabled,
        .form-select-staff:disabled {
          background: #e9ecef;
          cursor: not-allowed;
          opacity: 0.7;
        }

        .form-input-staff::placeholder {
          color: #adb5bd;
        }

        .form-actions {
          display: flex;
          gap: 0.75rem;
        }

        .btn-submit {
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

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(139, 69, 19, 0.3);
        }

        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .list-section {
          background: white;
        }

        .list-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #f1f3f5;
        }

        .list-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
        }

        .users-count {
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

        .staff-table-wrapper {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 10px;
          overflow: hidden;
        }

        .staff-table {
          width: 100%;
          border-collapse: collapse;
        }

        .staff-table thead {
          background: #f8f9fa;
        }

        .staff-table th {
          padding: 1rem;
          text-align: left;
          font-size: 0.8125rem;
          font-weight: 700;
          color: #495057;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 2px solid #e9ecef;
        }

        .staff-table th.actions-col {
          text-align: center;
          width: 160px;
        }

        .staff-table td {
          padding: 1.25rem 1rem;
          font-size: 0.9rem;
          color: #212529;
          border-bottom: 1px solid #f1f3f5;
        }

        .staff-table tbody tr {
          transition: background 0.15s ease;
        }

        .staff-table tbody tr:hover {
          background: #f8f9fa;
        }

        .staff-table tbody tr:last-child td {
          border-bottom: none;
        }

        .user-name {
          font-weight: 600;
          color: #1a1a1a;
        }

        .user-email {
          color: #6c757d;
          font-size: 0.875rem;
        }

        .role-badge-admin {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          color: #92400e;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          border: 1px solid #fcd34d;
        }

        .role-badge-biller {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.875rem;
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: #1e40af;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
          border: 1px solid #93c5fd;
        }

        .branch-badge-staff {
          display: inline-block;
          padding: 0.375rem 0.75rem;
          background: #e9ecef;
          color: #495057;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .no-branch {
          color: #adb5bd;
          font-style: italic;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
          justify-content: center;
        }

        .btn-edit {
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

        .btn-edit:hover {
          background: #f8f9fa;
          border-color: #8B4513;
          color: #8B4513;
        }

        .btn-delete {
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

        .btn-delete:hover {
          background: #dc3545;
          color: white;
        }

        .loading-state-staff {
          text-align: center;
          padding: 3rem 2rem;
          color: #6c757d;
        }

        .loading-spinner-staff {
          width: 48px;
          height: 48px;
          border: 4px solid #f8f9fa;
          border-top-color: #8B4513;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-state-staff {
          text-align: center;
          padding: 4rem 2rem;
        }

        .empty-icon-staff {
          width: 80px;
          height: 80px;
          background: #f8f9fa;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
        }

        .empty-text-staff {
          font-size: 1.125rem;
          font-weight: 600;
          color: #495057;
          margin: 0 0 0.5rem 0;
        }

        .empty-subtext-staff {
          font-size: 0.95rem;
          color: #6c757d;
          margin: 0;
        }

        @media (max-width: 768px) {
          .staff-content {
            padding: 1.5rem;
          }

          .form-section {
            padding: 1.5rem;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-actions {
            flex-direction: column;
          }

          .staff-table {
            font-size: 0.8125rem;
          }

          .staff-table th,
          .staff-table td {
            padding: 0.75rem 0.5rem;
          }

          .action-buttons {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="staff-container">
        {/* Header */}
        <div className="staff-header">
          <div className="staff-icon-wrapper">
            <Users size={28} color="white" strokeWidth={2.5} />
          </div>
          <div className="staff-header-text">
            <h2>Staff Management</h2>
            <p>Manage users, roles, and branch assignments</p>
          </div>
        </div>

        <div className="staff-content">
          {/* Form Section */}
          <form
            onSubmit={submitUser}
            className={`form-section ${editingUser ? "editing" : ""}`}
          >
            <div className="form-header">
              <h3 className="form-title">
                {editingUser ? <Edit2 size={24} /> : <UserPlus size={24} />}
                {editingUser ? "Edit User" : "Add New User"}
              </h3>
              {editingUser && (
                <button
                  type="button"
                  className="btn-cancel-edit"
                  onClick={cancelEdit}
                >
                  <X size={16} />
                  Cancel
                </button>
              )}
            </div>

            {editingUser && (
              <div className="alert-info">
                <AlertCircle
                  size={20}
                  color="#3b82f6"
                  style={{ flexShrink: 0 }}
                />
                <p className="alert-info-text">
                  You are editing <strong>{editingUser.name}</strong>. Leave
                  password blank to keep the current password.
                </p>
              </div>
            )}

            <div className="form-grid">
              <div className="form-group-staff">
                <label className="form-label-staff">
                  Name <span className="required-star">*</span>
                </label>
                <input
                  type="text"
                  className="form-input-staff"
                  placeholder="Enter full name"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group-staff">
                <label className="form-label-staff">
                  <Mail size={14} />
                  Email <span className="required-star">*</span>
                </label>
                <div className="input-wrapper-staff">
                  <Mail className="input-icon-staff" size={18} />
                  <input
                    type="email"
                    className="form-input-staff with-icon"
                    placeholder="email@example.com"
                    value={newUser.email}
                    onChange={(e) =>
                      setNewUser({ ...newUser, email: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group-staff">
                <label className="form-label-staff">
                  <Lock size={14} />
                  Password{" "}
                  {!editingUser && <span className="required-star">*</span>}
                </label>
                <div className="input-wrapper-staff">
                  <Lock className="input-icon-staff" size={18} />
                  <input
                    type="password"
                    className="form-input-staff with-icon"
                    placeholder={
                      editingUser
                        ? "Leave blank to keep current"
                        : "Enter password"
                    }
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                    required={!editingUser}
                  />
                </div>
              </div>

              <div className="form-group-staff">
                <label className="form-label-staff">
                  <Shield size={14} />
                  Role <span className="required-star">*</span>
                </label>
                <select
                  className="form-select-staff"
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value })
                  }
                >
                  <option value="biller">Biller</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="form-group-staff">
                <label className="form-label-staff">
                  <Building2 size={14} />
                  Branch{" "}
                  {newUser.role === "biller" && (
                    <span className="required-star">*</span>
                  )}
                </label>
                <select
                  className="form-select-staff"
                  value={newUser.branchCode}
                  onChange={(e) =>
                    setNewUser({ ...newUser, branchCode: e.target.value })
                  }
                  disabled={newUser.role === "admin"}
                >
                  <option value="">
                    {newUser.role === "admin"
                      ? "Not applicable for admins"
                      : "Select a branch"}
                  </option>
                  {branches.map((b) => (
                    <option key={b._id} value={b.branchCode}>
                      {b.name} — {b.branchCode}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-submit" disabled={loading}>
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
                    {editingUser ? "Saving..." : "Creating..."}
                  </>
                ) : (
                  <>
                    {editingUser ? <Edit2 size={18} /> : <UserPlus size={18} />}
                    {editingUser ? "Save Changes" : "Create User"}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* List Section */}
          <div className="list-section">
            <div className="list-header">
              <Users size={24} color="#495057" />
              <h3 className="list-title">Staff List</h3>
              <span className="users-count">{users.length}</span>
            </div>

            {loading && !editingUser ? (
              <div className="loading-state-staff">
                <div className="loading-spinner-staff"></div>
                <p>Loading staff members...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="empty-state-staff">
                <div className="empty-icon-staff">
                  <Users size={36} color="#9ca3af" />
                </div>
                <p className="empty-text-staff">No staff members found</p>
                <p className="empty-subtext-staff">
                  Add your first staff member using the form above
                </p>
              </div>
            ) : (
              <div className="staff-table-wrapper">
                <table className="staff-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Branch</th>
                      <th className="actions-col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td className="user-name">{u.name}</td>
                        <td className="user-email">{u.email}</td>
                        <td>
                          <span className={getRoleBadgeClass(u.role)}>
                            <Shield size={14} />
                            {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                          </span>
                        </td>
                        <td>
                          {u.branchCode ? (
                            <span className="branch-badge-staff">
                              {u.branchCode}
                            </span>
                          ) : (
                            <span className="no-branch">—</span>
                          )}
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn-edit"
                              onClick={() => startEdit(u)}
                            >
                              <Edit2 size={14} />
                              Edit
                            </button>
                            <button
                              className="btn-delete"
                              onClick={() => deleteUser(u._id)}
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default StaffManager;
