import React, { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, Sofa } from "lucide-react";
import "./Login.css";
import { useNavigate } from "react-router-dom"

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please enter email and password.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("woody-admin-token", data.token);
        localStorage.setItem("woody-admin-login", "true");
        localStorage.setItem("woody-admin", JSON.stringify(data.admin));
        navigate("/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Server error. Please try again.");
      console.error("Admin login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="login-container">

        {/* Left Branding Section */}
        <div className="login-brand-section">
          <div className="login-brand-content">
            <div className="login-logo">
              <Sofa size={34} strokeWidth={1.7} />
              <span>WOODY</span>
            </div>

            <div className="login-brand-text">
              <span className="brand-tag">ADMINISTRATION PANEL</span>

              <h1>
                Manage Your Store.
                <br />
                <span>Grow Your Business.</span>
              </h1>

              <p>
                Welcome to the WOODY administration panel. Manage products, track orders and handle
                customer enquiries from one place.
              </p>
            </div>

            <div className="brand-bottom-text">
              Crafted for Comfort. Designed for Life.
            </div>
          </div>
        </div>

        {/* Right Login Section */}
        <div className="login-form-section">
          <div className="login-form-wrapper">

            <div className="login-heading">
              <span>WELCOME BACK</span>
              <h2>Admin Login</h2>
              <p>Sign in to access your dashboard.</p>
            </div>

            <form onSubmit={handleSubmit}>

              {/* Email */}
              <div className="login-input-group">
                <label htmlFor="email">Email Address</label>

                <div className="login-input-box">
                  <Mail size={19} />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="login-input-group">
                <label htmlFor="password">Password</label>

                <div className="login-input-box">
                  <LockKeyhole size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && <div className="login-error">{error}</div>}

              {/* Submit */}
              <button type="submit" className="login-submit-btn" disabled={loading}>
                {loading ? "Signing In..." : "Sign In to Dashboard"}
              </button>

            </form>

            <div className="login-footer">
              <p>© {new Date().getFullYear()} WOODY. All rights reserved.</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
