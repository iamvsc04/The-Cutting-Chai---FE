import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Mail, Lock, LogIn, Coffee, AlertCircle } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const role = await login(email, password);
      if (role === "admin") navigate("/admin");
      else if (role === "biller") navigate("/biller");
      else navigate("/");
    } catch (err) {
      setError("Invalid credentials");
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .login-page {
          min-height: 100vh;
          width: 100vw;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .login-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 10px 20px rgba(0, 0, 0, 0.1);
          max-width: 440px;
          width: 100%;
          padding: 3rem 2.5rem;
          animation: fadeIn 0.5s ease-out;
          border: 1px solid rgba(0, 0, 0, 0.05);
        }

        .login-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }

        .brand-icon {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.25rem;
          box-shadow: 0 4px 12px rgba(139, 69, 19, 0.2);
        }

        .brand-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 0.5rem;
          letter-spacing: -0.5px;
        }

        .brand-subtitle {
          color: #6c757d;
          font-size: 0.95rem;
          font-weight: 400;
        }

        .form-group-login {
          margin-bottom: 1.5rem;
          animation: slideDown 0.5s ease-out both;
        }

        .form-group-login:nth-child(1) { animation-delay: 0.1s; }
        .form-group-login:nth-child(2) { animation-delay: 0.2s; }

        .form-label-login {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: #495057;
          margin-bottom: 0.5rem;
        }

        .input-wrapper {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #6c757d;
          pointer-events: none;
        }

        .form-control-login {
          width: 80%;
          text-align:center;
          padding: 0.75rem 1rem 0.75rem 3rem;
          font-size: 0.95rem;
          border: 1.5px solid #dee2e6;
          border-radius: 8px;
          transition: all 0.2s ease;
          background: #f8f9fa;
          color: #212529;
        }

        .form-control-login:focus {
          outline: none;
          border-color: #8B4513;
          background: white;
          box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
        }

        .form-control-login::placeholder {
          color: #adb5bd;
        }

        .alert-login {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1rem;
          background: #fff3cd;
          border: 1px solid #ffc107;
          border-radius: 8px;
          color: #856404;
          font-size: 0.875rem;
          margin-bottom: 1.5rem;
          animation: slideDown 0.3s ease-out;
        }

        .btn-login-submit {
          width: 100%;
          padding: 0.875rem 1.5rem;
          font-size: 1rem;
          font-weight: 600;
          color: white;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          box-shadow: 0 2px 4px rgba(139, 69, 19, 0.2);
          animation: slideDown 0.5s ease-out 0.3s both;
        }

        .btn-login-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
        }

        .btn-login-submit:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-login-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @media (max-width: 576px) {
          .login-card {
            padding: 2rem 1.5rem;
          }
          
          .brand-title {
            font-size: 1.5rem;
          }
        }
      `}</style>

      <div className="login-page">
        <div className="login-card">
          <div className="login-header">
            <div className="brand-icon">
              <Coffee size={32} color="white" strokeWidth={2.5} />
            </div>
            <h1 className="brand-title">The Cutting Chai</h1>
            <p className="brand-subtitle">Sign in to your account</p>
          </div>

          {error && (
            <div className="alert-login" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group-login">
              <label htmlFor="email" className="form-label-login">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={18} />
                <input
                  type="email"
                  id="email"
                  className="form-control-login"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group-login">
              <label htmlFor="password" className="form-label-login">
                Password
              </label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={18} />
                <input
                  type="password"
                  id="password"
                  className="form-control-login"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-login-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <LogIn size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;
