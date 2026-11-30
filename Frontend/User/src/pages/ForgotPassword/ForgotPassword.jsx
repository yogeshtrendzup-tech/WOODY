import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sofa,
  Mail,
  Lock,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle,
} from "lucide-react";
import { toast } from "react-toastify";

import "./ForgotPassword.css";

const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [email, setEmail] = useState("");

  const [questions, setQuestions] = useState([]);

  const [answers, setAnswers] = useState(["", ""]);

  const [resetToken, setResetToken] = useState("");

  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  // STEP 1: GET SECURITY QUESTIONS
  const handleGetQuestions = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/user/forgot-password/questions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(data.message || "Unable to find your account.");
        return;
      }

      setQuestions(data.questions);
      setAnswers(["", ""]);

      setStep(2);

      toast.success("Security questions loaded.");
    } catch (error) {
      console.error("Get security questions error:", error);
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: VERIFY SECURITY ANSWERS
  const handleVerifyAnswers = async (e) => {
    e.preventDefault();

    if (!answers[0].trim() || !answers[1].trim()) {
      toast.error("Please answer both security questions.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/user/forgot-password/verify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            answers,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(data.message || "Incorrect security answers.");
        return;
      }

      setResetToken(data.resetToken);

      setStep(3);

      toast.success("Security verification successful!");
    } catch (error) {
      console.error("Verify answers error:", error);
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    const { newPassword, confirmPassword } = passwordData;

    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/user/forgot-password/reset`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resetToken,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(data.message || "Password reset failed.");
        return;
      }

      toast.success("Password reset successfully!");

      setTimeout(() => {
        navigate("/auth");
      }, 1200);
    } catch (error) {
      console.error("Reset password error:", error);
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      {/* LEFT SIDE */}
      <div className="forgot-visual">
        <Link to="/" className="forgot-brand">
          <Sofa size={34} />
          <span>WOODY</span>
        </Link>

        <div className="forgot-visual-content">
          <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>

          <h1>
            Your Home.
            <br />
            <span>Your Account.</span>
          </h1>

          <p>
            Don't worry! We'll help you securely recover your
            WOODY account and get back to discovering beautiful furniture.
          </p>

          <div className="forgot-visual-badge">
            <ShieldCheck size={20} />
            Secure Account Recovery
          </div>
        </div>

        <div className="forgot-visual-bottom">
          Crafted for Comfort. Designed for Life.
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="forgot-form-section">
        <div className="forgot-form-container">
          <Link to="/auth" className="forgot-back-link">
            <ArrowLeft size={17} />
            Back to Login
          </Link>

          {/* HEADING */}
          <div className="forgot-heading">
            <span>WOODY ACCOUNT SUPPORT</span>

            <h2>
              {step === 1 && "Forgot Password?"}
              {step === 2 && "Verify Your Identity"}
              {step === 3 && "Create New Password"}
            </h2>

            <p>
              {step === 1 &&
                "Enter your registered email address to begin account recovery."}

              {step === 2 &&
                "Answer your security questions to verify your identity."}

              {step === 3 &&
                "Create a strong new password for your account."}
            </p>
          </div>

          {/* PROGRESS */}
          <div className="forgot-progress">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className={`forgot-progress-step ${
                  step >= item ? "active" : ""
                }`}
              >
                <div className="forgot-progress-circle">
                  {step > item ? (
                    <CheckCircle size={18} />
                  ) : (
                    item
                  )}
                </div>

                <span>
                  {item === 1 && "Email"}
                  {item === 2 && "Verify"}
                  {item === 3 && "Reset"}
                </span>
              </div>
            ))}
          </div>

          {/* STEP 1: EMAIL */}
          {step === 1 && (
            <form
              className="forgot-form"
              onSubmit={handleGetQuestions}
            >
              <div className="forgot-input-group">
                <label>Email Address</label>

                <div className="forgot-input">
                  <Mail size={19} />

                  <input
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="forgot-submit-btn"
                disabled={loading}
              >
                {loading ? "Please Wait..." : "Continue"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>
          )}

          {/* STEP 2: SECURITY QUESTIONS */}
          {step === 2 && (
            <form
              className="forgot-form"
              onSubmit={handleVerifyAnswers}
            >
              <div className="forgot-email-info">
                <Mail size={17} />

                <span>{email}</span>
              </div>

            {questions.map((question, index) => (
  <div
    className="forgot-input-group"
    key={index}
  >
    <label>
      Security Question {index + 1}
    </label>

    <div className="forgot-question">
      <ShieldCheck size={19} />

      <span>
        {typeof question === "string"
          ? question
          : question.question}
      </span>
    </div>

    <div className="forgot-input">
      <Lock size={19} />

      <input
        type="text"
        placeholder="Enter your answer"
        value={answers[index]}
        onChange={(e) => {
          const updatedAnswers = [...answers];
          updatedAnswers[index] = e.target.value;
          setAnswers(updatedAnswers);
        }}
        required
      />
    </div>
  </div>
))}

              <button
                type="submit"
                className="forgot-submit-btn"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify Answers"}

                {!loading && <ArrowRight size={19} />}
              </button>

              <button
                type="button"
                className="forgot-back-step"
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} />
                Change Email
              </button>
            </form>
          )}

          {/* STEP 3: NEW PASSWORD */}
          {step === 3 && (
            <form
              className="forgot-form"
              onSubmit={handleResetPassword}
            >
              <div className="forgot-success-info">
                <CheckCircle size={20} />

                <span>Identity verified successfully!</span>
              </div>

              {/* NEW PASSWORD */}
              <div className="forgot-input-group">
                <label>New Password</label>

                <div className="forgot-input">
                  <Lock size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="forgot-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="forgot-input-group">
                <label>Confirm New Password</label>

                <div className="forgot-input">
                  <Lock size={19} />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="forgot-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="forgot-submit-btn"
                disabled={loading}
              >
                {loading ? "Resetting Password..." : "Reset Password"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>
          )}

          <div className="forgot-footer">
            <ShieldCheck size={16} />

            <span>Your account recovery information is protected.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;