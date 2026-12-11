
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [payments, setPayments] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const [verifyingId, setVerifyingId] = useState(null);

  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const adminName = "RideOn Admin";

  const getToken = () => sessionStorage.getItem("access");

  useEffect(() => {
    fetchDashboard();
    fetchPendingPayments();
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      const response = await api.get("dashboard/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setDashboard(response.data);
    } catch (err) {
      console.error("Admin Dashboard Error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("Access denied. Only administrators can access this dashboard.");
      } else {
        setError("Unable to load dashboard data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingPayments = async () => {
    try {
      setPaymentsLoading(true);
      setPaymentError("");

      const token = getToken();

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      const response = await api.get(
        "payments/?payment_status=PENDING",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const paymentList = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      setPayments(paymentList);
    } catch (err) {
      console.error("Pending Payments Error:", err);

      if (err.response?.status === 401) {
        setPaymentError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setPaymentError("Only administrators can view all pending payments.");
      } else {
        setPaymentError("Unable to load pending payments.");
      }
    } finally {
      setPaymentsLoading(false);
    }
  };

  // Fetch all customer reviews.
  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);
      setReviewError("");

      const token = getToken();

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      const response = await api.get("reviews/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const reviewList = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      setReviews(reviewList);
    } catch (err) {
      console.error("Customer Reviews Error:", err);

      if (err.response?.status === 401) {
        setReviewError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setReviewError("Only administrators can view all customer reviews.");
      } else if (err.response?.status === 404) {
        setReviewError("Reviews endpoint was not found. Please check your API URL.");
      } else {
        setReviewError("Unable to load customer reviews. Please try again.");
      }
    } finally {
      setReviewsLoading(false);
    }
  };

  const refreshAll = () => {
    fetchDashboard();
    fetchPendingPayments();
    fetchReviews();
  };

  const verifyPayment = async (paymentId) => {
    const confirmed = window.confirm(
      "Have you checked your UPI/bank account and confirmed that this payment was received?"
    );

    if (!confirmed) return;

    try {
      setVerifyingId(paymentId);
      setPaymentError("");
      setSuccessMessage("");

      const token = getToken();

      const response = await api.post(
        `payments/${paymentId}/verify/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setPayments((previousPayments) =>
        previousPayments.filter((payment) => payment.id !== paymentId)
      );

      setSuccessMessage(
        `Payment #${response.data.id} has been verified successfully.`
      );

      fetchDashboard();
    } catch (err) {
      console.error("Payment Verification Error:", err);

      setPaymentError(
        err.response?.data?.detail ||
          err.response?.data?.payment ||
          "Unable to verify payment. Please try again."
      );
    } finally {
      setVerifyingId(null);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("refresh");
    navigate("/", { replace: true });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleString("en-IN");
  };

  const averageReviewRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const stats = dashboard
    ? [
        { title: "Total Bikes", value: dashboard.total_bikes, icon: "🏍️", color: "blue" },
        { title: "Available Bikes", value: dashboard.available_bikes, icon: "✓", color: "green" },
        { title: "Booked Bikes", value: dashboard.booked_bikes, icon: "🔑", color: "purple" },
        { title: "Maintenance", value: dashboard.under_maintenance_bikes, icon: "🔧", color: "orange" },
        { title: "Active Bookings", value: dashboard.active_bookings, icon: "📋", color: "blue" },
        { title: "Completed Bookings", value: dashboard.completed_bookings, icon: "✓", color: "green" },
        { title: "Cancelled Bookings", value: dashboard.cancelled_bookings, icon: "✕", color: "red" },
        { title: "Sold Bikes", value: dashboard.sold_bikes, icon: "🏁", color: "purple" },
      ]
    : [];

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Loading RideOn Admin Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-error-page">
        <div className="admin-error-card">
          <h2>Dashboard Access</h2>
          <p>{error}</p>
          <button onClick={fetchDashboard}>Try Again</button>
          <button className="admin-secondary-btn" onClick={() => navigate("/")}>
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">R</div>
          <div>
            <h2>RIDEON</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-menu-label">MAIN MENU</div>

        <nav className="admin-navigation">
          <button className="admin-nav-item active" onClick={() => navigate("/admin")}>
            <span>▦</span> Dashboard
          </button>

          <button className="admin-nav-item" onClick={() => navigate("/admin/bikes")}>
            <span>🏍</span> Manage Bikes
          </button>

          <button className="admin-nav-item" onClick={() => navigate("/admin/bookings")}>
            <span>▤</span> Manage Bookings
          </button>

          <button className="admin-nav-item" onClick={() => scrollToSection("admin-payments")}>
            <span>₹</span> Manage Payments
          </button>

          <button className="admin-nav-item" onClick={() => scrollToSection("admin-reviews")}>
            <span>☆</span> Customer Reviews
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-user">
            <div className="admin-avatar">A</div>
            <div className="admin-user-info">
              <strong>{adminName}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here's what's happening with RideOn.</p>
          </div>

          <button className="admin-refresh-btn" onClick={refreshAll}>
            ↻ Refresh Data
          </button>
        </header>

        <section className="admin-highlight-grid">
          <div className="admin-highlight-card revenue-card">
            <div>
              <span>Total Revenue</span>
              <h2>{formatCurrency(dashboard.total_revenue)}</h2>
              <p>From successful payments</p>
            </div>
            <div className="highlight-icon">₹</div>
          </div>

          <div className="admin-highlight-card payment-card">
            <div>
              <span>Pending Payments</span>
              <h2>{payments.length}</h2>
              <p>Awaiting verification</p>
            </div>
            <div className="highlight-icon">⌛</div>
          </div>

          <div className="admin-highlight-card review-card">
            <div>
              <span>Customer Reviews</span>
              <h2>{reviews.length || dashboard.total_reviews || 0}</h2>
              <p>Average rating: {averageReviewRating} / 5</p>
            </div>
            <div className="highlight-icon">★</div>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Bike Statistics</h2>
              <p>Overview of your bike inventory</p>
            </div>
            <button className="admin-refresh-btn" onClick={() => navigate("/admin/bikes")}>
              Manage Bikes
            </button>
          </div>

          <div className="admin-stats-grid">
            {stats.slice(0, 4).map((item) => (
              <div className="admin-stat-card" key={item.title}>
                <div className={`stat-icon ${item.color}`}>{item.icon}</div>
                <div>
                  <p>{item.title}</p>
                  <h3>{item.value}</h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Booking Statistics</h2>
              <p>Track customer booking activity</p>
            </div>
            <button className="admin-refresh-btn" onClick={() => navigate("/admin/bookings")}>
              Manage Bookings
            </button>
          </div>

          <div className="admin-stats-grid">
            {stats.slice(4, 7).map((item) => (
              <div className="admin-stat-card" key={item.title}>
                <div className={`stat-icon ${item.color}`}>{item.icon}</div>
                <div>
                  <p>{item.title}</p>
                  <h3>{item.value}</h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PAYMENT VERIFICATION */}
        <section className="admin-section" id="admin-payments">
          <div className="admin-section-heading">
            <div>
              <h2>Payment Verification</h2>
              <p>Review customer payments and verify received transactions.</p>
            </div>

            <button
              className="admin-refresh-btn"
              onClick={fetchPendingPayments}
              disabled={paymentsLoading}
            >
              {paymentsLoading ? "Refreshing..." : "↻ Refresh Payments"}
            </button>
          </div>

          {successMessage && (
            <div className="payment-alert payment-alert-success">
              {successMessage}
            </div>
          )}

          {paymentError && (
            <div className="payment-alert payment-alert-error">
              {paymentError}
            </div>
          )}

          {paymentsLoading ? (
            <p className="payment-empty">Loading pending payments...</p>
          ) : payments.length === 0 ? (
            <div className="payment-empty">
              <span>✓</span>
              <h3>No Pending Payments</h3>
              <p>New customer payments awaiting verification will appear here.</p>
            </div>
          ) : (
            <div className="admin-payment-table-wrapper">
              <table className="admin-payment-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Customer</th>
                    <th>Booking</th>
                    <th>Bike</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Created At</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>#{payment.id}</td>
                      <td>
                        <strong>{payment.customer_name || "Customer"}</strong>
                        <small>{payment.customer_email || ""}</small>
                      </td>
                      <td>#{payment.booking_id || payment.booking}</td>
                      <td>{payment.bike_name || "—"}</td>
                      <td>{payment.payment_method}</td>
                      <td>{formatCurrency(payment.amount)}</td>
                      <td>{formatDate(payment.created_at)}</td>
                      <td>
                        <span className="payment-status-pending">
                          {payment.payment_status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="payment-verify-btn"
                          onClick={() => verifyPayment(payment.id)}
                          disabled={verifyingId === payment.id}
                        >
                          {verifyingId === payment.id ? "Verifying..." : "Verify Payment"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* CUSTOMER REVIEWS */}
        <section className="admin-section" id="admin-reviews">
          <div className="admin-section-heading">
            <div>
              <h2>Customer Reviews</h2>
              <p>Read ratings and feedback submitted by customers.</p>
            </div>

            <button
              className="admin-refresh-btn"
              onClick={fetchReviews}
              disabled={reviewsLoading}
            >
              {reviewsLoading ? "Refreshing..." : "↻ Refresh Reviews"}
            </button>
          </div>

          {reviewError && (
            <div className="payment-alert payment-alert-error">
              {reviewError}
            </div>
          )}

          {reviewsLoading ? (
            <div className="payment-empty">
              <p>Loading customer reviews...</p>
            </div>
          ) : reviewError ? (
            <div className="payment-empty">
              <h3>Unable to display reviews</h3>
              <p>Check the API response and try refreshing.</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="payment-empty">
              <span>☆</span>
              <h3>No Customer Reviews Yet</h3>
              <p>Customer reviews will appear here after they submit feedback.</p>
            </div>
          ) : (
            <>
              <div className="admin-review-summary">
                <div>
                  <span>Total Reviews</span>
                  <h3>{reviews.length}</h3>
                </div>
                <div>
                  <span>Average Rating</span>
                  <h3>{averageReviewRating} / 5</h3>
                </div>
              </div>

              <div className="admin-payment-table-wrapper">
                <table className="admin-payment-table admin-review-table">
                  <thead>
                    <tr>
                      <th>Review ID</th>
                      <th>Customer</th>
                      <th>Email</th>
                      <th>Bike</th>
                      <th>Booking ID</th>
                      <th>Rating</th>
                      <th>Feedback</th>
                      <th>Review Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reviews.map((review) => (
                      <tr key={review.review_id}>
                        <td>#{review.review_id}</td>
                        <td>
                          <strong>{review.reviewed_by || "Customer"}</strong>
                        </td>
                        <td>{review.customer_email || "—"}</td>
                        <td>{review.bike_name || "—"}</td>
                        <td>#{review.booking_id || review.booking || "—"}</td>
                        <td>
                          <span className="admin-review-stars">
                            {"★".repeat(Number(review.rating || 0))}
                            {"☆".repeat(5 - Number(review.rating || 0))}
                          </span>
                          <small>{review.rating}/5</small>
                        </td>
                        <td className="admin-review-feedback">
                          {review.review_text || "No written feedback"}
                        </td>
                        <td>{formatDate(review.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <footer className="admin-footer">
          © {new Date().getFullYear()} RideOn Bike Rental Management System
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
