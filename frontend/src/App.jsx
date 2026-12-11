
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Profile from "./components/Profile";
import Booking from "./components/Booking";
import Register from "./components/Register";
import VerifyOTP from "./components/VerifyOTP";
import MyBookings from "./components/MyBookings";
import Payment from "./components/Payment";
import MyPayments from "./components/MyPayments";

import AdminDashboard from "./components/AdminDashboard";
import ManageBikes from "./components/ManageBikes";
import ManageBookings from "./components/ManageBookings";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />

        {/* Customer pages */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/my-bookings" element={<MyBookings />} />

        {/* Payments */}
        <Route path="/payment" element={<Payment />} />
        <Route path="/my-payments" element={<MyPayments />} />

        {/* Admin pages */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/bikes" element={<ManageBikes />} />
        <Route path="/admin/bookings" element={<ManageBookings />} />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
