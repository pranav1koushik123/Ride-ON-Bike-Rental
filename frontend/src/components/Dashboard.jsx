
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import "./Dashboard.css";

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.12,
        },
    },
};

const itemVariants = {
    hidden: {
        opacity: 0,
        y: 25,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
            ease: "easeOut",
        },
    },
};

function Dashboard() {
    const [bikes, setBikes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    // Fetch bikes from Django REST API
    useEffect(() => {
        const fetchBikes = async () => {
            try {
                const token = sessionStorage.getItem("access");

                if (!token) {
                    navigate("/");
                    return;
                }

                const response = await api.get("bikes/", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const bikeData = Array.isArray(response.data)
                    ? response.data
                    : response.data.results || [];

                setBikes(bikeData);

            } catch (err) {
                console.error("Bike API Error:", err);

                setError(
                    err.response?.data?.detail ||
                    "Unable to load bikes. Please try again."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchBikes();
    }, [navigate]);

    // Logout
    const handleLogout = () => {
        sessionStorage.removeItem("access");
        sessionStorage.removeItem("refresh");

        navigate("/");
    };

    // Count available and booked bikes
    const availableCount = bikes.filter(
        (bike) => bike.status === "AVAILABLE"
    ).length;

    const bookedCount = bikes.filter(
        (bike) => bike.status !== "AVAILABLE"
    ).length;

    // Navigate to booking page
    const handleBookNow = (bike) => {
        navigate("/booking", {
            state: { bike },
        });
    };

    return (
        <div className="dashboard">

            {/* Navbar */}
            <motion.header
                className="navbar"
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
            >
                <div
                    className="navbar-brand"
                    onClick={() => navigate("/dashboard")}
                >
                    <span className="brand-mark">R</span>

                    <span className="brand-name">
                        RIDE<span>ON</span>
                    </span>
                </div>

                <nav className="nav-links">
                    <button
                        className="nav-active"
                        onClick={() => navigate("/dashboard")}
                    >
                        Explore
                    </button>

                    <a href="#collection">
                        Our Bikes
                    </a>
                    <Link to="/my-bookings">
                        My Bookings
                    </Link>
                    <Link to="/my-payments">
                        My Payments
                    </Link>


                </nav>

                <div className="nav-right">
                    <button
                        className="profile-button"
                        onClick={() => navigate("/profile")}
                    >
                        My Profile
                    </button>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Logout <span>↗</span>
                    </button>
                </div>
            </motion.header>

            {/* Hero Section */}
            <section className="hero">

                <div className="hero-glow hero-glow-one"></div>
                <div className="hero-glow hero-glow-two"></div>

                <div className="hero-content">

                    <motion.div
                        className="hero-text"
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="hero-eyebrow">
                            <span className="eyebrow-line"></span>
                            PREMIUM MOTORCYCLE RENTALS
                        </span>

                        <h1>
                            FIND YOUR
                            <br />
                            <span>NEXT RIDE.</span>
                        </h1>

                        <p>
                            Discover your perfect motorcycle. Choose your
                            machine, hit the road and experience the freedom
                            of every journey.
                        </p>

                        <a
                            href="#collection"
                            className="hero-button"
                        >
                            EXPLORE COLLECTION
                            <span>→</span>
                        </a>

                        <div className="hero-features">
                            <div>
                                <span className="feature-dot"></span>
                                Premium Bikes
                            </div>

                            <div>
                                <span className="feature-dot"></span>
                                Easy Booking
                            </div>

                            <div>
                                <span className="feature-dot"></span>
                                Flexible Rentals
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        className="hero-visual"
                        initial={{ opacity: 0, scale: 0.85, x: 40 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        transition={{ duration: 1, delay: 0.2 }}
                    >
                        <div className="hero-circle hero-circle-outer"></div>
                        <div className="hero-circle hero-circle-inner"></div>

                        <div className="hero-visual-content">
                            <span>THE FREEDOM TO RIDE</span>
                            <div className="hero-r-symbol">R</div>
                            <strong>RIDE YOUR WAY.</strong>
                            <small>YOUR JOURNEY STARTS HERE</small>
                        </div>

                        <div className="hero-visual-label">
                            <span>01</span>
                            <div></div>
                            <span>RIDEON EXPERIENCE</span>
                        </div>
                    </motion.div>

                </div>

                <div className="hero-bottom">
                    <span>THE OPEN ROAD IS CALLING</span>
                    <span>RIDEON — EST. 2026</span>
                </div>

            </section>

            {/* Collection Section */}
            <main className="collection" id="collection">

                <motion.div
                    className="collection-header"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                >
                    <div>
                        <span className="section-label">
                            CURATED FOR YOUR JOURNEY
                        </span>

                        <h2>
                            Explore the <span>collection.</span>
                        </h2>

                        <p>
                            Find the machine that matches your style.
                            Your next adventure starts here.
                        </p>
                    </div>

                    <div className="collection-count">
                        <strong>
                            {String(bikes.length).padStart(2, "0")}
                        </strong>

                        <span>TOTAL BIKES</span>
                    </div>
                </motion.div>

                {/* Statistics */}
                {!loading && !error && (
                    <motion.div
                        className="bike-stats"
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        <motion.div
                            className="stat-card"
                            variants={itemVariants}
                        >
                            <span className="stat-icon available-icon">✓</span>
                            <div>
                                <strong>{availableCount}</strong>
                                <span>Available Bikes</span>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stat-card"
                            variants={itemVariants}
                        >
                            <span className="stat-icon booked-icon">↗</span>
                            <div>
                                <strong>{bookedCount}</strong>
                                <span>Currently Booked</span>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stat-card"
                            variants={itemVariants}
                        >
                            <span className="stat-icon total-icon">✦</span>
                            <div>
                                <strong>{bikes.length}</strong>
                                <span>Total Collection</span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="dashboard-state">
                        <div className="loading-spinner"></div>
                        <p>Loading your collection...</p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="dashboard-state error-state">
                        <span>!</span>
                        <p>{error}</p>
                        <button onClick={() => window.location.reload()}>
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty Collection */}
                {!loading && !error && bikes.length === 0 && (
                    <div className="dashboard-state">
                        <p>No bikes available at the moment.</p>
                    </div>
                )}

                {/* Bike Collection */}
                {!loading && !error && bikes.length > 0 && (
                    <>
                        <div className="availability-line">
                            <span className="availability-dot"></span>
                            {availableCount} BIKES CURRENTLY AVAILABLE
                        </div>

                        <motion.div
                            className="bike-grid"
                            variants={containerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.08 }}
                        >
                            {bikes.map((bike) => (
                                <motion.article
                                    className="bike-card"
                                    key={bike.id}
                                    variants={itemVariants}
                                    whileHover={{
                                        y: -9,
                                        transition: { duration: 0.25 },
                                    }}
                                >
                                    {/* Bike Image */}
                                    <div className="bike-visual">

                                        {bike.image ? (
                                            <img
                                                src={bike.image}
                                                alt={bike.name}
                                            />
                                        ) : (
                                            <div className="bike-image-placeholder">
                                                <span>{bike.brand}</span>
                                                <strong>{bike.model}</strong>
                                                <small>RIDEON COLLECTION</small>
                                            </div>
                                        )}

                                        <span
                                            className={`status-tag ${bike.status === "AVAILABLE"
                                                ? "status-available"
                                                : "status-booked"
                                                }`}
                                        >
                                            <span></span>
                                            {bike.status}
                                        </span>

                                        <span className="bike-card-number">
                                            #{String(bike.id).padStart(3, "0")}
                                        </span>
                                    </div>

                                    {/* Bike Information */}
                                    <div className="bike-info">

                                        <span className="bike-brand">
                                            {bike.brand}
                                        </span>

                                        <h3>{bike.name}</h3>

                                        <p className="bike-description">
                                            {bike.description ||
                                                "Discover this motorcycle and enjoy your journey."}
                                        </p>

                                        <div className="bike-divider"></div>

                                        {/* Price and Bike Number */}
                                        <div className="bike-card-bottom">

                                            <div className="price">
                                                <strong>
                                                    ₹{Number(
                                                        bike.rent_per_hour
                                                    ).toFixed(0)}
                                                </strong>

                                                <span>/ hour</span>
                                            </div>

                                            <span className="bike-number">
                                                {bike.bike_number}
                                            </span>

                                        </div>

                                        {/* Available Bikes Only */}
                                        {bike.status === "AVAILABLE" ? (
                                            <motion.button
                                                className="book-now-button"
                                                onClick={() =>
                                                    handleBookNow(bike)
                                                }
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.97 }}
                                            >
                                                BOOK THIS BIKE
                                                <span>→</span>
                                            </motion.button>
                                        ) : (
                                            <button
                                                className="book-now-button unavailable-button"
                                                disabled
                                            >
                                                CURRENTLY UNAVAILABLE
                                            </button>
                                        )}

                                    </div>
                                </motion.article>
                            ))}
                        </motion.div>
                    </>
                )}

            </main>

            {/* Footer */}
            <footer className="dashboard-footer">

                <div className="footer-top">
                    <div className="footer-brand">
                        RIDE<span>ON</span>
                    </div>

                    <p>
                        THE ROAD IS YOURS.
                        <br />
                        MAKE IT COUNT.
                    </p>

                    <button
                        className="back-top-button"
                        onClick={() =>
                            window.scrollTo({
                                top: 0,
                                behavior: "smooth",
                            })
                        }
                    >
                        BACK TO TOP ↑
                    </button>
                </div>

                <div className="footer-bottom">
                    <span>© 2026 RIDEON. ALL RIGHTS RESERVED.</span>
                    <span>BUILT FOR THE LOVE OF RIDING.</span>
                </div>

            </footer>

        </div>
    );
}

export default Dashboard;
