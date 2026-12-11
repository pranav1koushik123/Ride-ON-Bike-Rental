
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Profile.css";

function Profile() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            const token = sessionStorage.getItem("access");

            if (!token) {
                navigate("/");
                return;
            }

            try {
                const response = await api.get("dashboard/user/", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setDashboard(response.data);
            } catch (err) {
                console.error("Profile Error:", err);

                setError(
                    err.response?.data?.detail ||
                    "Unable to load profile. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleLogout = () => {
        sessionStorage.removeItem("access");
        sessionStorage.removeItem("refresh");
        navigate("/");
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    if (error) {
        return (
            <div className="profile-loading">
                <p>{error}</p>
                <button onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (!dashboard) return null;

    const profile = dashboard.profile;
    const booking = dashboard.current_booking;
    const bookingSummary = dashboard.booking_summary;
    const paymentSummary = dashboard.payment_summary;
    const reviewSummary = dashboard.review_summary;

    return (
        <div className="profile-page">

            {/* Navigation */}
            <nav className="profile-navbar">
                <h2 className="profile-logo">RIDEON</h2>

                <div className="profile-nav-links">
                    <button onClick={() => navigate("/dashboard")}>
                        Explore
                    </button>

                    <button className="active-profile">
                        My Profile
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </nav>

            <main className="profile-content">

                {/* Heading */}
                <div className="profile-heading">
                    <p className="profile-subtitle">ACCOUNT SETTINGS</p>
                    <h1>My Profile</h1>
                    <p>
                        Manage your personal information and account details.
                    </p>
                </div>

                {/* Profile Card */}
                <section className="profile-card">

                    <div className="profile-top">

                        <div className="profile-avatar">
                            {profile.username?.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-user-info">
                            <h2>{profile.username}</h2>
                            <p>{profile.email}</p>
                        </div>

                    </div>

                    <div className="profile-divider"></div>

                    {/* Personal Information */}
                    <h3>Personal Information</h3>

                    <div className="profile-details">

                        <div className="profile-field">
                            <label>Username</label>
                            <p>{profile.username || "Not provided"}</p>
                        </div>

                        <div className="profile-field">
                            <label>Email Address</label>
                            <p>{profile.email || "Not provided"}</p>
                        </div>

                        <div className="profile-field">
                            <label>Phone Number</label>
                            <p>{profile.phone_number || "Not provided"}</p>
                        </div>

                        <div className="profile-field">
                            <label>Driving License Number</label>
                            <p>{profile.license_number || "Not provided"}</p>
                        </div>

                    </div>

                    <div className="profile-divider"></div>

                    {/* Current Booking */}
                    <h3>Current Booking</h3>

                    {booking ? (
                        <div className="profile-details">

                            <div className="profile-field">
                                <label>Booking ID</label>
                                <p>#{booking.booking_id}</p>
                            </div>

                            <div className="profile-field">
                                <label>Bike Name</label>
                                <p>{booking.bike_name}</p>
                            </div>

                            <div className="profile-field">
                                <label>Rented At</label>
                                <p>
                                    {new Date(booking.rented_at).toLocaleString()}
                                </p>
                            </div>

                            <div className="profile-field">
                                <label>Expected Return</label>
                                <p>
                                    {new Date(booking.expected_return).toLocaleString()}
                                </p>
                            </div>

                            <div className="profile-field">
                                <label>Booking Status</label>
                                <p>{booking.booking_status}</p>
                            </div>

                        </div>
                    ) : (
                        <p>No current booking found.</p>
                    )}

                    <div className="profile-divider"></div>

                    {/* Booking Summary */}
                    <h3>Booking Summary</h3>

                    <div className="profile-details">

                        <div className="profile-field">
                            <label>Total Bookings</label>
                            <p>{bookingSummary.total}</p>
                        </div>

                        <div className="profile-field">
                            <label>Active Bookings</label>
                            <p>{bookingSummary.active}</p>
                        </div>

                        <div className="profile-field">
                            <label>Completed Bookings</label>
                            <p>{bookingSummary.completed}</p>
                        </div>

                        <div className="profile-field">
                            <label>Cancelled Bookings</label>
                            <p>{bookingSummary.cancelled}</p>
                        </div>

                    </div>

                    <div className="profile-divider"></div>

                    {/* Payment Summary */}
                    <h3>Payment Summary</h3>

                    <div className="profile-details">

                        <div className="profile-field">
                            <label>Total Amount Paid</label>
                            <p>
                                ₹{Number(paymentSummary.total_paid).toFixed(2)}
                            </p>
                        </div>

                        <div className="profile-field">
                            <label>Successful Payments</label>
                            <p>{paymentSummary.successful_payments}</p>
                        </div>

                        <div className="profile-field">
                            <label>Pending Payments</label>
                            <p>{paymentSummary.pending_payments}</p>
                        </div>

                    </div>

                    <div className="profile-divider"></div>

                    {/* Review Summary */}
                    <h3>Review Summary</h3>

                    <div className="profile-details">

                        <div className="profile-field">
                            <label>Total Reviews</label>
                            <p>{reviewSummary.total}</p>
                        </div>

                        <div className="profile-field">
                            <label>Average Rating</label>
                            <p>
                                {Number(reviewSummary.average_rating).toFixed(1)} / 5
                            </p>
                        </div>

                    </div>

                    <div className="profile-footer">
                        <button onClick={() => navigate("/dashboard")}>
                            Back to Explore
                        </button>
                    </div>

                </section>
            </main>
        </div>
    );
}

export default Profile;
