
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./ManageBookings.css";

function ManageBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [processingBookingId, setProcessingBookingId] = useState(null);

  const getAuthHeaders = () => {
    const token = sessionStorage.getItem("access");

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // Fetch all bookings.
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("access");

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      const response = await api.get("bookings/", {
        params: {
          search: search || undefined,
          status: status || undefined,
        },
        headers: getAuthHeaders(),
      });

      const data = response.data;

      setBookings(
        Array.isArray(data) ? data : data.results || []
      );

    } catch (err) {
      console.error("Booking Fetch Error:", err);

      if (err.response?.status === 401) {
        setError("Authentication failed. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to view these bookings.");
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to load bookings."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [search, status]);

  // Complete booking.
  const completeBooking = async (bookingId) => {
    const confirmed = window.confirm(
      `Are you sure you want to complete booking #${bookingId}?`
    );

    if (!confirmed) return;

    try {
      setProcessingBookingId(bookingId);

      await api.post(
        `bookings/${bookingId}/complete/`,
        {},
        {
          headers: getAuthHeaders(),
        }
      );

      alert("Booking completed successfully.");

      await fetchBookings();

    } catch (err) {
      console.error("Complete Booking Error:", err);

      alert(
        err.response?.data?.detail ||
        "Unable to complete this booking."
      );

    } finally {
      setProcessingBookingId(null);
    }
  };

  // Cancel booking.
  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel booking #${bookingId}?\n\nThe associated bike will become available again.`
    );

    if (!confirmed) return;

    try {
      setProcessingBookingId(bookingId);

      await api.post(
        `bookings/${bookingId}/cancel/`,
        {},
        {
          headers: getAuthHeaders(),
        }
      );

      alert("Booking cancelled successfully.");

      await fetchBookings();

    } catch (err) {
      console.error("Cancel Booking Error:", err);

      alert(
        err.response?.data?.detail ||
        err.response?.data?.booking?.[0] ||
        "Unable to cancel this booking."
      );

    } finally {
      setProcessingBookingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="manage-bookings-page">

      <div className="manage-bookings-header">
        <div>
          <h1>Booking Management</h1>
          <p>View and manage all customer bookings.</p>
        </div>

        <button
          className="booking-back-btn"
          onClick={() => navigate("/admin")}
        >
          Back to Dashboard
        </button>
      </div>

      <div className="booking-filters">

        <input
          type="text"
          placeholder="Search booking ID, customer or bike..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Bookings</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <button onClick={fetchBookings}>
          Refresh
        </button>

      </div>

      {loading ? (
        <p className="booking-message">
          Loading bookings...
        </p>
      ) : error ? (
        <p className="booking-error">
          {error}
        </p>
      ) : bookings.length === 0 ? (
        <p className="booking-message">
          No bookings found.
        </p>
      ) : (

        <div className="booking-table-container">

          <table className="booking-table">

            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer ID</th>
                <th>Bike ID</th>
                <th>Rented At</th>
                <th>Expected Return</th>
                <th>Actual Return</th>
                <th>Status</th>
                <th>Total Amount</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.booking_id}>

                  <td>#{booking.booking_id}</td>
                  <td>{booking.user}</td>
                  <td>{booking.bike}</td>

                  <td>{formatDate(booking.rented_at)}</td>
                  <td>{formatDate(booking.expected_return)}</td>
                  <td>{formatDate(booking.actual_return)}</td>

                  <td>
                    <span
                      className={`booking-status ${booking.booking_status?.toLowerCase()}`}
                    >
                      {booking.booking_status}
                    </span>
                  </td>

                  <td>₹{booking.total_amount}</td>

                  <td>
                    {booking.booking_status === "ACTIVE" ? (
                      <div className="booking-action-buttons">

                        <button
                          className="booking-complete-btn"
                          disabled={processingBookingId !== null}
                          onClick={() =>
                            completeBooking(booking.booking_id)
                          }
                        >
                          {processingBookingId === booking.booking_id
                            ? "Processing..."
                            : "Complete"}
                        </button>

                        <button
                          className="booking-cancel-btn"
                          disabled={processingBookingId !== null}
                          onClick={() =>
                            cancelBooking(booking.booking_id)
                          }
                        >
                          {processingBookingId === booking.booking_id
                            ? "Processing..."
                            : "Cancel"}
                        </button>

                      </div>
                    ) : (
                      <span className="booking-no-action">-</span>
                    )}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

      <div className="booking-count">
        Total bookings displayed: {bookings.length}
      </div>

    </div>
  );
}

export default ManageBookings;
