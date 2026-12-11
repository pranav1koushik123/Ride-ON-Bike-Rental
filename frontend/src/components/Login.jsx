
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import "./Login.css";
import { loginUser } from "../services/authService";
import api from "../services/api";

function Login() {
  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Display messages
  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  // Extract readable backend errors
  const getErrorMessage = (error, fallback) => {
    const data = error.response?.data;

    if (!data) {
      return fallback;
    }

    if (typeof data.detail === "string") return data.detail;
    if (typeof data.error === "string") return data.error;
    if (typeof data.message === "string") return data.message;

    if (data.new_password) {
      return Array.isArray(data.new_password)
        ? data.new_password.join(" ")
        : data.new_password;
    }

    if (data.confirm_password) {
      return Array.isArray(data.confirm_password)
        ? data.confirm_password.join(" ")
        : data.confirm_password;
    }

    if (data.non_field_errors) {
      return data.non_field_errors.join(" ");
    }

    const firstError = Object.values(data)[0];

    if (Array.isArray(firstError)) {
      return firstError.join(" ");
    }

    if (typeof firstError === "string") {
      return firstError;
    }

    return fallback;
  };

  // --------------------------------
  // LOGIN
  // --------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const data = await loginUser({
        email,
        password,
      });

      console.log("Login Response:", data);

      sessionStorage.setItem("access", data.access);
      sessionStorage.setItem("refresh", data.refresh);

      const profileResponse = await api.get("accounts/profile/", {
        headers: {
          Authorization: `Bearer ${data.access}`,
        },
      });

      const user = profileResponse.data;

      console.log("Logged-in User:", user);

      if (user.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else if (user.role === "CUSTOMER") {
        navigate("/dashboard", { replace: true });
      } else {
        sessionStorage.removeItem("access");
        sessionStorage.removeItem("refresh");

        showMessage("Unable to identify your account role.");
      }
    } catch (error) {
      console.error("Login Error:", error);
      console.log("Backend Error:", error.response?.data);

      sessionStorage.removeItem("access");
      sessionStorage.removeItem("refresh");

      showMessage(
        getErrorMessage(
          error,
          "Login failed. Please check your credentials."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // FORGOT PASSWORD - SEND OTP
  // --------------------------------

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post(
        "accounts/forgot-password/",
        { email }
      );

      showMessage(
        response.data.message ||
          "If an account exists with this email, an OTP has been sent.",
        "success"
      );

      setMode("otp");
    } catch (error) {
      console.error("Forgot Password Error:", error);

      showMessage(
        getErrorMessage(
          error,
          "Unable to process your request. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // VERIFY RESET OTP
  // --------------------------------

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post(
        "accounts/verify-reset-otp/",
        {
          email,
          otp,
        }
      );

      setResetToken(response.data.reset_token);

      showMessage(
        "OTP verified successfully. Set your new password.",
        "success"
      );

      setMode("reset");
    } catch (error) {
      console.error("OTP Verification Error:", error);

      showMessage(
        getErrorMessage(
          error,
          "Invalid or expired OTP. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // RESET PASSWORD
  // --------------------------------

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    if (password !== confirmPassword) {
      showMessage("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const response = await api.post(
        "accounts/reset-password/",
        {
          reset_token: resetToken,
          new_password: password,
          confirm_password: confirmPassword,
        }
      );

      showMessage(
        response.data.message ||
          "Password reset successfully. Please login.",
        "success"
      );

      setPassword("");
      setConfirmPassword("");
      setOtp("");
      setResetToken("");

      setMode("login");
    } catch (error) {
      console.error("Password Reset Error:", error);

      showMessage(
        getErrorMessage(
          error,
          "Unable to reset password. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // NAVIGATION BETWEEN SCREENS
  // --------------------------------

  const goToLogin = () => {
    setMode("login");
    setPassword("");
    setConfirmPassword("");
    setOtp("");
    setResetToken("");
    setMessage("");
  };

  const goToForgotPassword = () => {
    setMode("forgot");
    setPassword("");
    setConfirmPassword("");
    setOtp("");
    setResetToken("");
    setMessage("");
  };

  return (
    <div className="login-container">
      <div className="login-card">

        {/* LOGIN SCREEN */}

        {mode === "login" && (
          <>
            <h2>Welcome Back</h2>
            <p>Please login to your account</p>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Email</label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>

                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="forgot-password-link">
                <button
                  type="button"
                  onClick={goToForgotPassword}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </button>

              <p className="signup-link">
                Don't have an account?
                <Link to="/register"> Create Account</Link>
              </p>

              {message && (
                <p className={`login-message ${messageType}`}>
                  {message}
                </p>
              )}

            </form>
          </>
        )}

        {/* FORGOT PASSWORD SCREEN */}

        {mode === "forgot" && (
          <>
            <h2>Forgot Password?</h2>

            <p>
              Enter your registered email address.
              We'll send you an OTP to reset your password.
            </p>

            <form onSubmit={handleForgotPassword}>

              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>

              <div className="back-to-login">
                <button type="button" onClick={goToLogin}>
                  Back to Login
                </button>
              </div>

              {message && (
                <p className={`login-message ${messageType}`}>
                  {message}
                </p>
              )}

            </form>
          </>
        )}

        {/* VERIFY OTP SCREEN */}

        {mode === "otp" && (
          <>
            <h2>Verify OTP</h2>

            <p>
              Enter the six-digit OTP sent to your registered email.
            </p>

            <form onSubmit={handleVerifyOTP}>

              <div className="form-group">
                <label>One-Time Password</label>

                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  inputMode="numeric"
                  maxLength={6}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>

              <div className="back-to-login">
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setOtp("");
                    setMessage("");
                  }}
                >
                  Change Email
                </button>
              </div>

              {message && (
                <p className={`login-message ${messageType}`}>
                  {message}
                </p>
              )}

            </form>
          </>
        )}

        {/* RESET PASSWORD SCREEN */}

        {mode === "reset" && (
          <>
            <h2>Reset Password</h2>

            <p>Create a new password for your account.</p>

            <form onSubmit={handleResetPassword}>

              <div className="form-group">
                <label>New Password</label>

                <input
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>

                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? "Resetting Password..." : "Reset Password"}
              </button>

              {message && (
                <p className={`login-message ${messageType}`}>
                  {message}
                </p>
              )}

            </form>
          </>
        )}

      </div>
    </div>
  );
}

export default Login;
