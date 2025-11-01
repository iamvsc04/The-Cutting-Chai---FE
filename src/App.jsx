import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { BillerProvider } from "./context/BillerContext.jsx"; // ✅ import added
import Login from "./pages/Login";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import BillerDashboard from "./pages/Biller/BillerDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRegister from "./pages/Admin/AdminRegister.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/admin/reg/04" element={<AdminRegister />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ✅ Wrap biller dashboard with BillerProvider */}
          <Route
            path="/biller"
            element={
              <ProtectedRoute allowedRoles={["biller"]}>
                <BillerProvider>
                  <BillerDashboard />
                </BillerProvider>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
