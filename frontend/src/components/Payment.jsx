
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import "./Payment.css";

// Replace this with your actual UPI receiving ID.
const UPI_ID = "9390348629@ibl";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.booking;

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!booking) {
    return (
      <div className="payment-page">
        <div className="payment-container">
          <h2>Booking details not found</h2>
          <p>Please select a completed booking from My Bookings.</p>

          <button
            className="pay-now-btn"
            onClick={() => navigate("/my-bookings")}
          >
            Go to My Bookings
          </button>
        </div>
      </div>
    );
  }

  // Booking total_amount already includes the fine.
  const totalPayable = Number(booking.total_amount || 0);
  const fineAmount = Number(booking.fine_amount || 0);
  const rentalAmount = Math.max(0, totalPayable - fineAmount);

  // One source for all payment and QR displays.
  const displayAmount = payment
    ? Number(payment.amount || 0)
    : totalPayable;

  const qrAmount = displayAmount.toFixed(2);

  // Generate UPI payment intent.
  const upiPaymentUrl =
    `upi://pay?pa=${encodeURIComponent(UPI_ID)}` +
    `&pn=${encodeURIComponent("RideOn Bike Rental")}` +
    `&am=${encodeURIComponent(qrAmount)}` +
    `&cu=INR` +
    `&tn=${encodeURIComponent(`RideOn Booking ${booking.booking_id}`)}`;

  const qrImageUrl =
    `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=` +
    encodeURIComponent(upiPaymentUrl);

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("access");

      if (!token) {
        navigate("/");
        return;
      }

      const response = await api.post(
        "payments/",
        {
          booking: booking.booking_id,
          payment_method: paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPayment(response.data);
    } catch (err) {
      console.error("Payment creation error:", err);

      const errorData = err.response?.data;

      setError(
        errorData?.payment ||
          errorData?.booking ||
          errorData?.payment_method ||
          errorData?.detail ||
          "Unable to create payment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-page">
      <motion.div
        className="payment-container"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Header */}
        <div className="payment-header">
          <p>RIDEON CHECKOUT</p>
          <h1>Complete Your Payment</h1>
          <span>Your bike has been returned successfully.</span>
        </div>

        {/* Booking Summary */}
        <div className="payment-section">
          <h2>Booking Summary</h2>

          <div className="payment-detail">
            <span>Booking ID</span>
            <strong>#{booking.booking_id}</strong>
          </div>

          <div className="payment-detail">
            <span>Bike</span>
            <strong>Bike #{booking.bike}</strong>
          </div>

          <div className="payment-detail">
            <span>Rental Amount</span>
            <strong>₹{rentalAmount.toFixed(2)}</strong>
          </div>

          <div className="payment-detail">
            <span>Fine Amount</span>
            <strong>₹{fineAmount.toFixed(2)}</strong>
          </div>

          <div className="payment-total">
            <span>Total Payable</span>
            <strong>₹{totalPayable.toFixed(2)}</strong>
          </div>
        </div>

        {!payment ? (
          <>
            {/* Payment Methods */}
            <div className="payment-section">
              <h2>Select Payment Method</h2>

              <div className="payment-methods">
                {["UPI", "CARD", "CASH"].map((method) => (
                  <button
                    key={method}
                    type="button"
                    className={`payment-method ${
                      paymentMethod === method ? "selected" : ""
                    }`}
                    onClick={() => setPaymentMethod(method)}
                  >
                    <span>
                      {method === "UPI"
                        ? "📱"
                        : method === "CARD"
                        ? "💳"
                        : "💵"}
                    </span>

                    <strong>{method}</strong>

                    {paymentMethod === method && (
                      <span className="selected-check">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="payment-error">
                {typeof error === "string"
                  ? error
                  : JSON.stringify(error)}
              </div>
            )}

            <button
              className="pay-now-btn"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? "Processing..." : "Create Payment"}
            </button>
          </>
        ) : (
          /* Payment Result */
          <div className="payment-result">
            <div className="payment-result-icon">✓</div>

            <h2>Payment Record Created</h2>

            <p>Your payment record is available below.</p>

            <div className="payment-detail">
              <span>Payment ID</span>
              <strong>#{payment.id}</strong>
            </div>

            <div className="payment-detail">
              <span>Payment Method</span>
              <strong>{payment.payment_method}</strong>
            </div>

            <div className="payment-detail">
              <span>Payment Amount</span>
              <strong>₹{displayAmount.toFixed(2)}</strong>
            </div>

            <div className="payment-detail">
              <span>Payment Status</span>
              <strong
                className={
                  payment.payment_status === "SUCCESS"
                    ? "success-status"
                    : "pending-status"
                }
              >
                {payment.payment_status}
              </strong>
            </div>

            {/* UPI QR Code */}
            {payment.payment_method === "UPI" &&
              payment.payment_status === "PENDING" && (
                <div className="upi-qr-section">
                  <h3>Scan to Pay Using UPI</h3>

                  <p className="upi-qr-amount">
                    ₹{displayAmount.toFixed(2)}
                  </p>

                  <img
                    className="upi-qr-image"
                    src={qrImageUrl}
                    alt="RideOn UPI payment QR code"
                  />

                  <p className="upi-qr-instruction">
                    Open Google Pay, PhonePe, Paytm or another UPI
                    application. Scan this QR code and complete your payment.
                  </p>

                  {UPI_ID === "REPLACE_WITH_YOUR_UPI_ID" && (
                    <p className="upi-qr-warning">
                      Demo configuration: Replace UPI_ID in Payment.jsx
                      with your actual receiving UPI ID before accepting
                      real payments.
                    </p>
                  )}
                </div>
              )}

            {payment.payment_status === "PENDING" && (
              <div className="payment-pending-note">
                Your payment is pending admin verification. After making
                the payment, keep your UPI transaction reference for
                verification.
              </div>
            )}

            {payment.payment_status === "SUCCESS" && (
              <div className="payment-success-note">
                Your payment has been successfully verified.
              </div>
            )}

            <button
              className="pay-now-btn"
              onClick={() => navigate("/my-payments")}
            >
              View My Payments
            </button>

            <button
              className="back-bookings-btn"
              onClick={() => navigate("/my-bookings")}
            >
              Back to My Bookings
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default Payment;
