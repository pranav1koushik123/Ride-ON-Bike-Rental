
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import "./Register.css";
import "./VerifyOTP.css";

function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();

  const email =
    location.state?.email ||
    sessionStorage.getItem("verification_email");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email) {
      setError("Email not found. Please register again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("otp/verify/", {
        email: email,
        otp: otp,
      });

      console.log("OTP Verification Response:", response.data);

      setSuccess(
        response.data.message || "Email verified successfully!"
      );

      sessionStorage.removeItem("verification_email");

      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (err) {
      console.error("OTP Verification Error:", err.response?.data || err);

      const data = err.response?.data;

      if (data && typeof data === "object") {
        const messages = Object.entries(data).map(([field, errors]) => {
          const message = Array.isArray(errors)
            ? errors.join(", ")
            : String(errors);

          return `${field}: ${message}`;
        });

        setError(messages.join(" | "));
      } else {
        setError("OTP verification failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!email) {
    return (
      <div className="register-page">
        <div className="register-background"></div>

        <div className="register-card">
          <div className="register-heading">
            <h1>Email Not Found</h1>
            <p>Please register again to receive a verification OTP.</p>
          </div>

          <Link className="otp-register-link" to="/register">
            Go to Registration
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="register-page">
      <div className="register-background"></div>

      <motion.div
        className="register-card otp-card"
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="register-brand">
          <div className="register-logo">R</div>
          <span>RIDEON</span>
        </div>

        <div className="otp-icon">✉</div>

        <div className="register-heading">
          <p className="register-subtitle">EMAIL VERIFICATION</p>
          <h1>Verify Your Email</h1>

          <p>
            We sent a verification code to
            <br />
            <strong>{email}</strong>
          </p>
        </div>

        {error && (
          <div className="register-message error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="register-message success-message">
            {success}
          </div>
        )}

        <form onSubmit={handleVerify}>
          <div className="register-field">
            <label>Enter 6-Digit OTP</label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              maxLength={6}
              required
            />
          </div>

          <button
            type="submit"
            className="register-submit"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify OTP"}
            <span>→</span>
          </button>
        </form>

        <p className="otp-note">
          The OTP is valid for 5 minutes. If it expires, request a new one.
        </p>

        <Link className="otp-register-link" to="/register">
          ← Back to Registration
        </Link>
      </motion.div>
    </div>
  );
}

export default VerifyOTP;
