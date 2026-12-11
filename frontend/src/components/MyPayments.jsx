
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import "./MyPayment.css";

function MyPayments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("access");

      if (!token) {
        navigate("/");
        return;
      }

      const response = await api.get("payments/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Supports both normal arrays and DRF paginated responses.
      const data = response.data;
      const paymentList = Array.isArray(data)
        ? data
        : Array.isArray(data.results)
        ? data.results
        : [];

      setPayments(paymentList);
    } catch (err) {
      console.error("Payment history error:", err);

      if (err.response?.status === 401) {
        sessionStorage.removeItem("access");
        sessionStorage.removeItem("refresh");
        navigate("/");
        return;
      }

      setError(
        err.response?.data?.detail ||
        "Unable to load your payment history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const successfulPayments = payments.filter(
    (payment) => payment.payment_status === "SUCCESS"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.payment_status === "PENDING"
  );

  const failedPayments = payments.filter(
    (payment) => payment.payment_status === "FAILED"
  );

  const totalReceived = successfulPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const filteredPayments = useMemo(() => {
    if (filter === "ALL") return payments;

    return payments.filter(
      (payment) => payment.payment_status === filter
    );
  }, [payments, filter]);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "SUCCESS":
        return "success";

      case "PENDING":
        return "pending";

      case "FAILED":
        return "failed";

      case "REFUNDED":
        return "refunded";

      default:
        return "unknown";
    }
  };

  return (
    <div className="my-payments-page">
      <motion.div
        className="my-payments-container"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="my-payments-header">
          <div>
            <p className="payments-eyebrow">RIDEON ACCOUNT</p>
            <h1>My Payments</h1>
            <p className="payments-subtitle">
              View and track all your rental payments.
            </p>
          </div>

          <div className="payments-header-actions">
            <button
              className="refresh-payments-btn"
              onClick={fetchPayments}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>

            <button
              className="back-dashboard-btn"
              onClick={() => navigate("/dashboard")}
            >
              Dashboard
            </button>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="payment-stats">
          <div className="payment-stat-card">
            <span>Total Payments</span>
            <strong>{payments.length}</strong>
          </div>

          <div className="payment-stat-card">
            <span>Successful</span>
            <strong className="stat-success">
              {successfulPayments.length}
            </strong>
          </div>

          <div className="payment-stat-card">
            <span>Pending</span>
            <strong className="stat-pending">
              {pendingPayments.length}
            </strong>
          </div>

          <div className="payment-stat-card">
            <span>Failed</span>
            <strong className="stat-failed">
              {failedPayments.length}
            </strong>
          </div>

          <div className="payment-stat-card payment-received-card">
            <span>Total Amount Received</span>
            <strong>
              ₹{totalReceived.toFixed(2)}
            </strong>
          </div>
        </div>

        {/* Payment History */}
        <div className="payment-history-section">
          <div className="payment-history-heading">
            <div>
              <h2>Payment History</h2>
              <p>Your recent payment transactions</p>
            </div>

            <div className="payment-filter">
              <label htmlFor="payment-filter">Filter:</label>

              <select
                id="payment-filter"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="ALL">All Payments</option>
                <option value="SUCCESS">Successful</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="payments-message">
              Loading your payments...
            </div>
          ) : error ? (
            <div className="payments-error">
              <p>{error}</p>
              <button onClick={fetchPayments}>
                Try Again
              </button>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="payments-empty">
              <div className="empty-payment-icon">₹</div>
              <h3>No Payments Found</h3>
              <p>
                {filter === "ALL"
                  ? "You haven't created any payment records yet."
                  : `You don't have any ${filter.toLowerCase()} payments.`}
              </p>

              <button onClick={() => navigate("/my-bookings")}>
                View My Bookings
              </button>
            </div>
          ) : (
            <div className="payment-table-wrapper">
              <table className="payment-history-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Booking ID</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td>#{payment.id}</td>

                      <td>
                        #{payment.booking}
                      </td>

                      <td className="payment-amount">
                        ₹{Number(payment.amount || 0).toFixed(2)}
                      </td>

                      <td>{payment.payment_method}</td>

                      <td>{formatDate(payment.created_at)}</td>

                      <td>
                        <span
                          className={`payment-status-badge ${getStatusClass(
                            payment.payment_status
                          )}`}
                        >
                          {payment.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="payments-footer-note">
          Payment statuses are displayed according to the records returned
          by the server. A PENDING payment is not confirmed as paid.
        </div>
      </motion.div>
    </div>
  );
}

export default MyPayments;
