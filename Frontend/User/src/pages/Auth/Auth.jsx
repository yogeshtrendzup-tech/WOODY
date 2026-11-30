import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  Sofa,
  ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";

import "./Auth.css";

const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

// Security questions must match the backend allowlist.
const SECURITY_QUESTIONS = [
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What is your childhood nickname?",
  "In which city were you born?",
  "What was the name of your first pet?",
  "Who was your childhood best friend?",
];

const Auth = () => {
  const [activeTab, setActiveTab] = useState("login");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // LOGIN DATA
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  // REGISTER DATA
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",

    securityQuestion1: "",
    securityAnswer1: "",

    securityQuestion2: "",
    securityAnswer2: "",
  });

  // LOGIN INPUT HANDLER
  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;

    setLoginData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // REGISTER INPUT HANDLER
  const handleRegisterChange = (e) => {
    const { name, value } = e.target;

    setRegisterData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // LOGIN API
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!loginData.email.trim() || !loginData.password) {
      toast.error("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginData.email.trim(),
          password: loginData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(data.message || "Invalid email or password.");
        return;
      }

      localStorage.setItem("woody-token", data.token);
      localStorage.setItem("woody-user", JSON.stringify(data.user));

      window.dispatchEvent(new Event("woody-auth-change"));

      toast.success("Welcome back! Login successful.", {
        position: "top-right",
        autoClose: 2500,
      });

      navigate("/");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // REGISTER API
  const handleRegister = async (e) => {
    e.preventDefault();

    const {
      name,
      email,
      phone,
      password,
      confirmPassword,
      securityQuestion1,
      securityAnswer1,
      securityQuestion2,
      securityAnswer2,
    } = registerData;

    // Required fields validation
    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword ||
      !securityQuestion1 ||
      !securityAnswer1.trim() ||
      !securityQuestion2 ||
      !securityAnswer2.trim()
    ) {
      toast.error("Please fill in all fields.");
      return;
    }

    // Password validation
    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    // Security question validation
    if (securityQuestion1 === securityQuestion2) {
      toast.error("Please select two different security questions.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/user/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,

          securityQuestions: [
            {
              question: securityQuestion1,
              answer: securityAnswer1.trim(),
            },
            {
              question: securityQuestion2,
              answer: securityAnswer2.trim(),
            },
          ],
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(data.message || "Registration failed.");
        return;
      }

      localStorage.setItem("woody-token", data.token);
      localStorage.setItem("woody-user", JSON.stringify(data.user));

      window.dispatchEvent(new Event("woody-auth-change"));

      toast.success("Your account has been created successfully!", {
        position: "top-right",
        autoClose: 2500,
      });

      navigate("/");
    } catch (error) {
      console.error("Register error:", error);
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* LEFT SIDE */}
      <div className="auth-visual">
        <div className="auth-brand">
          <Sofa size={35} />
          <span>WOODY</span>
        </div>

        <div className="auth-visual-content">
          <span className="auth-eyebrow">WELCOME TO WOODY</span>

          <h1>
            Crafted for Comfort.
            <br />
            <span>Designed for Life.</span>
          </h1>

          <p>
            Discover furniture that brings elegance, comfort,
            and personality to every corner of your home.
          </p>

          <div className="auth-visual-footer">
            <span>Timeless Design</span>
            <span>Premium Craftsmanship</span>
          </div>
        </div>

        <div className="auth-visual-bottom">
          Make Your Home a Masterpiece.
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="auth-form-section">
        <div className="auth-form-container">
          <Link to="/" className="auth-back-home">
            ← Back to Home
          </Link>

          {/* HEADING */}
          <div className="auth-heading">
            <span>YOUR WOODY ACCOUNT</span>

            <h2>
              {activeTab === "login"
                ? "Welcome Back"
                : "Create Account"}
            </h2>

            <p>
              {activeTab === "login"
                ? "Sign in to continue your shopping journey."
                : "Join WOODY and discover beautiful living."}
            </p>
          </div>

          {/* TABS */}
          <div className="auth-tabs">
            <button
              className={activeTab === "login" ? "active" : ""}
              onClick={() => setActiveTab("login")}
              type="button"
            >
              Login
            </button>

            <button
              className={activeTab === "register" ? "active" : ""}
              onClick={() => setActiveTab("register")}
              type="button"
            >
              Register
            </button>
          </div>

          {/* LOGIN FORM */}
          {activeTab === "login" && (
            <form className="auth-form" onSubmit={handleLogin}>
              {/* EMAIL */}
              <div className="auth-input-group">
                <label>Email Address</label>

                <div className="auth-input">
                  <Mail size={19} />

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="auth-input-group">
                <label>Password</label>

                <div className="auth-input">
                  <Lock size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* FORGOT PASSWORD */}
              <div className="auth-form-options">
                <Link
                  to="/forgot-password"
                  className="forgot-password"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}

                {!loading && <ArrowRight size={19} />}
              </button>

              <p className="auth-switch-text">
                Don't have an account?

                <button
                  type="button"
                  onClick={() => setActiveTab("register")}
                >
                  Create Account
                </button>
              </p>
            </form>
          )}

          {/* REGISTER FORM */}
          {activeTab === "register" && (
            <form className="auth-form" onSubmit={handleRegister}>
              {/* FULL NAME */}
              <div className="auth-input-group">
                <label>Full Name</label>

                <div className="auth-input">
                  <User size={19} />

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={registerData.name}
                    onChange={handleRegisterChange}
                    required
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="auth-input-group">
                <label>Email Address</label>

                <div className="auth-input">
                  <Mail size={19} />

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={registerData.email}
                    onChange={handleRegisterChange}
                    required
                  />
                </div>
              </div>

              {/* PHONE */}
              <div className="auth-input-group">
                <label>Phone Number</label>

                <div className="auth-input">
                  <Phone size={19} />

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={registerData.phone}
                    onChange={handleRegisterChange}
                    required
                  />
                </div>
              </div>

              {/* SECURITY QUESTIONS SECTION */}
              <div className="security-question-heading">
                <div className="security-question-title">
                  <ShieldCheck size={20} />

                  <h3>Account Recovery</h3>
                </div>

                <p>
                  Select two security questions and remember your answers.
                  You will need them if you forget your password.
                </p>
              </div>

              {/* SECURITY QUESTION 1 */}
              <div className="auth-input-group">
                <label>Security Question 1</label>

                <div className="auth-input">
                  <select
                    name="securityQuestion1"
                    value={registerData.securityQuestion1}
                    onChange={handleRegisterChange}
                    required
                  >
                    <option value="" disabled>
                      Select your first question
                    </option>

                    {SECURITY_QUESTIONS.map((question) => (
                      <option key={question} value={question}>
                        {question}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SECURITY ANSWER 1 */}
              <div className="auth-input-group">
                <label>Answer 1</label>

                <div className="auth-input">
                  <Lock size={19} />

                  <input
                    type="text"
                    name="securityAnswer1"
                    placeholder="Enter your answer"
                    value={registerData.securityAnswer1}
                    onChange={handleRegisterChange}
                    required
                  />
                </div>
              </div>

              {/* SECURITY QUESTION 2 */}
              <div className="auth-input-group">
                <label>Security Question 2</label>

                <div className="auth-input">
                  <select
                    name="securityQuestion2"
                    value={registerData.securityQuestion2}
                    onChange={handleRegisterChange}
                    required
                  >
                    <option value="" disabled>
                      Select your second question
                    </option>

                    {SECURITY_QUESTIONS.filter(
                      (question) =>
                        question !== registerData.securityQuestion1
                    ).map((question) => (
                      <option key={question} value={question}>
                        {question}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SECURITY ANSWER 2 */}
              <div className="auth-input-group">
                <label>Answer 2</label>

                <div className="auth-input">
                  <Lock size={19} />

                  <input
                    type="text"
                    name="securityAnswer2"
                    placeholder="Enter your answer"
                    value={registerData.securityAnswer2}
                    onChange={handleRegisterChange}
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="auth-input-group">
                <label>Password</label>

                <div className="auth-input">
                  <Lock size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password (minimum 8 characters)"
                    value={registerData.password}
                    onChange={handleRegisterChange}
                    required
                    minLength={8}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="auth-input-group">
                <label>Confirm Password</label>

                <div className="auth-input">
                  <Lock size={19} />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={registerData.confirmPassword}
                    onChange={handleRegisterChange}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={19} />}
              </button>

              <p className="auth-switch-text">
                Already have an account?

                <button
                  type="button"
                  onClick={() => setActiveTab("login")}
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          {/* TERMS */}
          <div className="auth-terms">
            By continuing, you agree to WOODY's Terms & Conditions
            and Privacy Policy.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;