import { useState } from "react";
import axiosInstance from "../../api/api";
import { useNavigate } from "react-router-dom";

const AdminRegister = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axiosInstance.post("/admin/reg/04", {
        name,
        email,
        password,
        branchCode,
      });
      setSuccess(data.message);
      setTimeout(() => navigate("/"), 2000); // redirect to login
    } catch (err) {
      // console.log(data);
      setError(err.response?.data?.message);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <form
        onSubmit={handleRegister}
        className="p-5 bg-white rounded shadow"
        style={{ width: "400px" }}
      >
        <h3 className="mb-4 text-center">Admin Registration</h3>
        {error && <p className="text-danger">{error}</p>}
        {success && <p className="text-success">{success}</p>}

        <input
          type="text"
          placeholder="Name"
          className="form-control mb-3"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="form-control mb-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Branch Code"
          className="form-control mb-3"
          value={branchCode}
          onChange={(e) => setBranchCode(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="form-control mb-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary w-100">
          Register Admin
        </button>
      </form>
    </div>
  );
};

export default AdminRegister;
