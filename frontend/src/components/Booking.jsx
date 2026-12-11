
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import "./Booking.css";

function Booking() {
    const location = useLocation();
    const navigate = useNavigate();

    const bike = location.state?.bike;

    const [rentedAt, setRentedAt] = useState("");
    const [expectedReturn, setExpectedReturn] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    if (!bike) {
        return (
            <div className="booking-message">
                <h2>No bike selected</h2>
                <button onClick={() => navigate("/dashboard")}>
                    Explore Bikes
                </button>
            </div>
        );
    }

    const handleBooking = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const token = sessionStorage.getItem("access");

        if (!token) {
            navigate("/");
            return;
        }

        if (new Date(rentedAt) <= new Date()) {
            setError("Rental start must be in the future.");
            return;
        }

        if (new Date(expectedReturn) <= new Date(rentedAt)) {
            setError("Return date must be after rental start.");
            return;
        }

        try {
            setLoading(true);

            const bookingData = {
                bike: bike.id,
                rented_at: new Date(rentedAt).toISOString(),
                expected_return: new Date(expectedReturn).toISOString(),
            };

            const response = await api.post("bookings/", bookingData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            console.log("Booking Response:", response.data);

            // Get the newly created booking
            const newBooking = response.data;

            // Navigate to payment page
            navigate("/payment", {
                state: {
                    booking: newBooking,
                    bike: bike,
                },
            });
        } catch (err) {
            console.error("Booking Error:", err);

            const data = err.response?.data;

            setError(
                data?.detail ||
                data?.message ||
                (data ? JSON.stringify(data) : "Unable to create booking.")
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="booking-page">

            {/* Navbar */}
            <motion.header
                className="booking-navbar"
                initial={{ opacity: 0, y: -25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="booking-logo">
                    RIDE<span>ON</span>
                </div>

                <button
                    className="booking-back-button"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Back to Explore
                </button>
            </motion.header>

            <main className="booking-container">

                {/* Heading */}
                <motion.div
                    className="booking-heading"
                    initial={{ opacity: 0, y: 35 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <span>YOUR NEXT JOURNEY STARTS HERE</span>
                    <h1>Book Your Ride.</h1>
                    <p>
                        Choose your rental dates and get ready for the road.
                    </p>
                </motion.div>

                {/* Booking Layout */}
                <motion.div
                    className="booking-layout"
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: {},
                        visible: {
                            transition: { staggerChildren: 0.2 }
                        }
                    }}
                >

                    {/* Bike Details */}
                    <motion.section
                        className="selected-bike-card glass-card"
                        variants={{
                            hidden: { opacity: 0, x: -40 },
                            visible: { opacity: 1, x: 0 }
                        }}
                        whileHover={{ y: -6 }}
                        transition={{ duration: 0.4 }}
                    >

                        <div className="selected-bike-image">
                            {bike.image ? (
                                <img src={bike.image} alt={bike.name} />
                            ) : (
                                <div className="selected-bike-placeholder">
                                    <span>{bike.brand}</span>
                                    <h2>{bike.model}</h2>
                                </div>
                            )}

                            <span className="selected-bike-status">
                                {bike.status}
                            </span>
                        </div>

                        <div className="selected-bike-info">
                            <span>{bike.brand}</span>
                            <h2>{bike.name}</h2>

                            <p>
                                {bike.description ||
                                    "Discover this motorcycle."}
                            </p>

                            <div className="booking-bike-details">
                                <div>
                                    <label>Model</label>
                                    <p>{bike.model}</p>
                                </div>

                                <div>
                                    <label>Bike Number</label>
                                    <p>{bike.bike_number}</p>
                                </div>
                            </div>

                            <div className="booking-price">
                                <strong>
                                    ₹{Number(bike.rent_per_hour).toFixed(0)}
                                </strong>
                                <span> / hour</span>
                            </div>
                        </div>

                    </motion.section>

                    {/* Booking Form */}
                    <motion.section
                        className="booking-form-card glass-card"
                        variants={{
                            hidden: { opacity: 0, x: 40 },
                            visible: { opacity: 1, x: 0 }
                        }}
                    >

                        <h2>Rental Details</h2>

                        <p className="booking-form-description">
                            Enter your pickup and return date and time.
                        </p>

                        <form onSubmit={handleBooking}>

                            <div className="booking-input-group">
                                <label htmlFor="rentedAt">
                                    Rental Start Date & Time
                                </label>

                                <input
                                    id="rentedAt"
                                    type="datetime-local"
                                    value={rentedAt}
                                    min={new Date(
                                        Date.now() - new Date().getTimezoneOffset() * 60000
                                    ).toISOString().slice(0, 16)}
                                    onChange={(e) => setRentedAt(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="booking-input-group">
                                <label htmlFor="expectedReturn">
                                    Expected Return Date & Time
                                </label>

                                <input
                                    id="expectedReturn"
                                    type="datetime-local"
                                    value={expectedReturn}
                                    min={rentedAt || undefined}
                                    onChange={(e) =>
                                        setExpectedReturn(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        className="booking-error"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                {success && (
                                    <motion.div
                                        className="booking-success"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        ✓ {success}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <motion.button
                                type="submit"
                                className="confirm-booking-button"
                                disabled={
                                    loading ||
                                    bike.status !== "AVAILABLE" ||
                                    !!success
                                }
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                            >
                                {loading
                                    ? "Confirming Booking..."
                                    : success
                                        ? "Booking Confirmed ✓"
                                        : "Confirm Booking →"}
                            </motion.button>

                        </form>

                        <p className="booking-note">
                            Your booking request will be submitted securely.
                        </p>

                    </motion.section>

                </motion.div>
            </main>
        </div>
    );
}

export default Booking;
