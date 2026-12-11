

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import "./MyBookings.css";

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState(null);
  const [submittingReviewId, setSubmittingReviewId] = useState(null);

  const [activeReviewId, setActiveReviewId] = useState(null);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const [error, setError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const token = sessionStorage.getItem("access");

  // Fetch bookings and reviews
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/");
        return;
      }

      const [bookingResponse, reviewResponse] = await Promise.all([
        api.get("bookings/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        api.get("reviews/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const bookingData = Array.isArray(bookingResponse.data)
        ? bookingResponse.data
        : bookingResponse.data.results || [];

      const reviewData = Array.isArray(reviewResponse.data)
        ? reviewResponse.data
        : reviewResponse.data.results || [];

      setBookings(bookingData);
      setReviews(reviewData);

    } catch (err) {
      console.error("Error fetching bookings/reviews:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load your bookings and reviews."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Check whether a booking already has a review
  const getBookingReview = (bookingId) => {
    return reviews.find(
      (review) => Number(review.booking) === Number(bookingId)
    );
  };

  // Return bike and navigate to payment
  const handleCompleteBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to return this bike?"
    );

    if (!confirmed) return;

    try {
      setCompletingId(bookingId);
      setError("");

      const response = await api.post(
        `bookings/${bookingId}/complete/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const existingBooking = bookings.find(
        (booking) => booking.booking_id === bookingId
      );

      const completedBooking = {
        ...existingBooking,
        ...(response.data || {}),
      };

      navigate("/payment", {
        state: {
          booking: completedBooking,
        },
      });

    } catch (err) {
      console.error("Error completing booking:", err);

      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Unable to complete booking."
      );

    } finally {
      setCompletingId(null);
    }
  };

  // Open payment page
  const handleProceedToPayment = (booking) => {
    navigate("/payment", {
      state: {
        booking: booking,
      },
    });
  };

  // Open review form
  const handleOpenReview = (bookingId) => {
    setActiveReviewId(bookingId);
    setRating(0);
    setReviewText("");
    setReviewError("");
    setSuccessMessage("");
  };

  // Submit review
  const handleSubmitReview = async (bookingId) => {
    if (rating < 1 || rating > 5) {
      setReviewError("Please select a rating between 1 and 5.");
      return;
    }

    if (!reviewText.trim()) {
      setReviewError("Please write your review.");
      return;
    }

    try {
      setSubmittingReviewId(bookingId);
      setReviewError("");
      setSuccessMessage("");

      const response = await api.post(
        "reviews/",
        {
          booking: bookingId,
          rating: rating,
          review_text: reviewText.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Add the newly created review to the list
      setReviews((previousReviews) => [
        ...previousReviews,
        response.data,
      ]);

      setActiveReviewId(null);
      setRating(0);
      setReviewText("");

      setSuccessMessage(
        `Review for Booking #${bookingId} submitted successfully!`
      );

    } catch (err) {
      console.error("Error submitting review:", err);

      const errorData = err.response?.data;

      setReviewError(
        errorData?.detail ||
        errorData?.booking?.[0] ||
        errorData?.rating?.[0] ||
        errorData?.review_text?.[0] ||
        errorData?.error ||
        "Unable to submit review. Please try again."
      );

    } finally {
      setSubmittingReviewId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div className="bookings-loading">
        Loading your bookings...
      </div>
    );
  }

  return (
    <div className="my-bookings-page">

      {/* Header */}
      <div className="bookings-header">
        <p className="bookings-subtitle">RIDEON ACCOUNT</p>

        <h1>My Bookings</h1>

        <p>
          Manage your bike rentals, payments and reviews.
        </p>
      </div>

      {error && (
        <div className="booking-error">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="review-success-message">
          {successMessage}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="empty-bookings">
          <h2>No bookings found</h2>
          <p>Your booking history will appear here.</p>
        </div>
      ) : (

        <div className="bookings-grid">

          {bookings.map((booking) => {

            const isActive =
              booking.booking_status === "ACTIVE";

            const isCompleted =
              booking.booking_status === "COMPLETED";

            const existingReview = getBookingReview(
              booking.booking_id
            );

            const isReviewOpen =
              activeReviewId === booking.booking_id;

            return (
              <motion.div
                className="booking-card"
                key={booking.booking_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >

                {/* Booking Header */}
                <div className="booking-card-header">

                  <div>
                    <span className="booking-label">
                      BOOKING ID
                    </span>

                    <h3>#{booking.booking_id}</h3>
                  </div>

                  <span
                    className={`booking-status ${
                      isActive ? "active" : "completed"
                    }`}
                  >
                    {booking.booking_status}
                  </span>

                </div>

                {/* Bike Information */}
                <div className="booking-bike-info">
                  <h2>Bike #{booking.bike}</h2>
                  <p>Your RideOn rental</p>
                </div>

                {/* Booking Details */}
                <div className="booking-details">

                  <div>
                    <span>Rental Start</span>

                    <strong>
                      {formatDate(booking.rented_at)}
                    </strong>
                  </div>

                  <div>
                    <span>Expected Return</span>

                    <strong>
                      {formatDate(booking.expected_return)}
                    </strong>
                  </div>

                  {booking.actual_return && (
                    <div>
                      <span>Actual Return</span>

                      <strong>
                        {formatDate(booking.actual_return)}
                      </strong>
                    </div>
                  )}

                  <div>
                    <span>Total Amount</span>

                    <strong>
                      ₹{booking.total_amount ?? "0.00"}
                    </strong>
                  </div>

                  <div>
                    <span>Fine Amount</span>

                    <strong>
                      ₹{booking.fine_amount ?? "0.00"}
                    </strong>
                  </div>

                </div>

                {/* Booking Actions */}
                {isActive ? (

                  <button
                    className="complete-booking-btn"
                    onClick={() =>
                      handleCompleteBooking(booking.booking_id)
                    }
                    disabled={
                      completingId === booking.booking_id
                    }
                  >
                    {completingId === booking.booking_id
                      ? "Processing..."
                      : "Complete Booking"}
                  </button>

                ) : isCompleted ? (

                  <>

                    <button
                      className="complete-booking-btn"
                      onClick={() =>
                        handleProceedToPayment(booking)
                      }
                    >
                      Proceed to Payment
                    </button>

                    {/* Review Section */}
                    <div className="booking-review-section">

                      <div className="review-section-heading">
                        <h3>Your Experience</h3>

                        <span>
                          {existingReview
                            ? "REVIEWED"
                            : "SHARE YOUR FEEDBACK"}
                        </span>
                      </div>

                      {existingReview ? (

                        <div className="existing-review">

                          <div className="review-stars">
                            {"★".repeat(existingReview.rating)}
                            {"☆".repeat(5 - existingReview.rating)}
                          </div>

                          <p>
                            {existingReview.review_text}
                          </p>

                          <small>
                            Reviewed on{" "}
                            {formatDate(existingReview.created_at)}
                          </small>

                        </div>

                      ) : (

                        <>

                          {!isReviewOpen ? (

                            <button
                              className="write-review-btn"
                              onClick={() =>
                                handleOpenReview(booking.booking_id)
                              }
                            >
                              <span>★</span>
                              Write a Review
                            </button>

                          ) : (

                            <div className="review-form">

                              <label>
                                Rate your experience
                              </label>

                              <div className="rating-stars">

                                {[1, 2, 3, 4, 5].map((star) => (

                                  <button
                                    type="button"
                                    key={star}
                                    className={
                                      star <= rating
                                        ? "star-selected"
                                        : "star-unselected"
                                    }
                                    onClick={() => setRating(star)}
                                  >
                                    ★
                                  </button>

                                ))}

                              </div>

                              <label htmlFor={`review-${booking.booking_id}`}>
                                Write your review
                              </label>

                              <textarea
                                id={`review-${booking.booking_id}`}
                                placeholder="Share your riding experience..."
                                value={reviewText}
                                onChange={(e) =>
                                  setReviewText(e.target.value)
                                }
                                rows={4}
                              />

                              {reviewError && (
                                <p className="review-error">
                                  {reviewError}
                                </p>
                              )}

                              <div className="review-form-actions">

                                <button
                                  className="submit-review-btn"
                                  onClick={() =>
                                    handleSubmitReview(booking.booking_id)
                                  }
                                  disabled={
                                    submittingReviewId === booking.booking_id
                                  }
                                >
                                  {submittingReviewId === booking.booking_id
                                    ? "Submitting..."
                                    : "Submit Review"}
                                </button>

                                <button
                                  className="cancel-review-btn"
                                  onClick={() => {
                                    setActiveReviewId(null);
                                    setReviewError("");
                                  }}
                                >
                                  Cancel
                                </button>

                              </div>

                            </div>

                          )}

                        </>

                      )}

                    </div>

                  </>

                ) : (

                  <div className="completed-message">
                    {booking.booking_status}
                  </div>

                )}

              </motion.div>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default MyBookings;
