
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
    phone_number: "",
    license_number: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone_number)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "accounts/register/",
        formData
      );

      console.log("Registration Response:", response.data);

      // Preserve email for the OTP verification page.
      sessionStorage.setItem("verification_email", formData.email);

      navigate("/verify-otp", {
        state: { email: formData.email },
      });

    } catch (err) {
      console.error("Registration Error:", err.response?.data || err);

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
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-background"></div>

      <motion.div
        className="register-card"
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="register-brand">
          <div className="register-logo">R</div>
          <span>RIDEON</span>
        </div>

        <div className="register-heading">
          <p className="register-subtitle">START YOUR JOURNEY</p>
          <h1>Create Account</h1>
          <p>Join RideOn and explore the road ahead.</p>
        </div>

        {error && (
          <div className="register-message error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div className="register-form-grid">

            <div className="register-field">
              <label>Username</label>
              <input
                type="text"
                name="username"
                placeholder="Enter username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div className="register-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="register-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Create password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="register-field">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirm_password"
                placeholder="Confirm password"
                value={formData.confirm_password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="register-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone_number"
                placeholder="10-digit phone number"
                maxLength="10"
                value={formData.phone_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>Driving License Number</label>
              <input
                type="text"
                name="license_number"
                placeholder="Enter license number"
                value={formData.license_number}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
            <span>→</span>
          </button>
        </form>

        <div className="register-footer">
          Already have an account?
          <Link to="/"> Login</Link>
        </div>
      </motion.div>
    </div>
  );
}

export default Register;
