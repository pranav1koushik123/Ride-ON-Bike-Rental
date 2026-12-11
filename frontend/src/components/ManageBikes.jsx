
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./ManageBikes.css";

const EMPTY_FORM = {
  name: "",
  brand: "",
  model: "",
  bike_number: "",
  rent_per_hour: "",
  status: "AVAILABLE",
  description: "",
};

const STATUSES = [
  "AVAILABLE",
  "BOOKED",
  "MAINTENANCE",
  "SOLD",
];

function ManageBikes() {
  const navigate = useNavigate();

  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingBike, setEditingBike] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [image, setImage] = useState(null);

  const token = sessionStorage.getItem("access");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    checkAdminAndLoadBikes();
    // Initial authentication and inventory load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAdminAndLoadBikes = async () => {
    try {
      setLoading(true);
      setError("");

      const profileResponse = await api.get(
        "accounts/profile/",
        authConfig
      );

      if (profileResponse.data.role !== "ADMIN") {
        navigate("/dashboard", { replace: true });
        return;
      }

      await fetchBikes();
    } catch (err) {
      console.error("Bike management error:", err);

      if (err.response?.status === 401) {
        sessionStorage.removeItem("access");
        sessionStorage.removeItem("refresh");
        navigate("/", { replace: true });
      } else if (err.response?.status === 403) {
        setError("You are not authorized to manage bikes.");
      } else {
        setError("Unable to load bike management. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchBikes = async () => {
    const response = await api.get("bikes/", authConfig);
    const data = response.data;

    setBikes(
      Array.isArray(data) ? data : data.results || []
    );
  };

  const openAddForm = () => {
    setEditingBike(null);
    setForm({ ...EMPTY_FORM });
    setImage(null);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (bike) => {
    setEditingBike(bike);

    setForm({
      name: bike.name || "",
      brand: bike.brand || "",
      model: bike.model || "",
      bike_number: bike.bike_number || "",
      rent_per_hour: bike.rent_per_hour || "",
      status: bike.status || "AVAILABLE",
      description: bike.description || "",
    });

    setImage(null);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingBike(null);
    setForm({ ...EMPTY_FORM });
    setImage(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (!data) {
      return "Something went wrong. Please try again.";
    }

    if (typeof data === "string") {
      return data;
    }

    return Object.entries(data)
      .map(([field, errors]) => {
        const detail = Array.isArray(errors)
          ? errors.join(", ")
          : String(errors);

        return `${field}: ${detail}`;
      })
      .join(" | ");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (image) {
        formData.append("image", image);
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      };

      if (editingBike) {
        await api.patch(
          `bikes/${editingBike.id}/`,
          formData,
          config
        );

        setMessage("Bike updated successfully.");
      } else {
        await api.post("bikes/", formData, config);
        setMessage("Bike added successfully.");
      }

      closeForm();
      await fetchBikes();
    } catch (err) {
      console.error("Save bike error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to manage bikes.");
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bike) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${bike.name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`bikes/${bike.id}/`, authConfig);

      setMessage(`${bike.name} deleted successfully.`);
      await fetchBikes();
    } catch (err) {
      console.error("Delete bike error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to delete bikes.");
      } else {
        setError(getErrorMessage(err));
      }
    }
  };

  const filteredBikes = bikes.filter((bike) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      bike.name,
      bike.brand,
      bike.model,
      bike.bike_number,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchText)
    );

    const matchesStatus =
      statusFilter === "ALL" || bike.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "";

    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    return `http://127.0.0.1:8000${imagePath}`;
  };

  if (loading) {
    return (
      <div className="bike-loading">
        <div className="bike-spinner"></div>
        <p>Loading bike inventory...</p>
      </div>
    );
  }

  return (
    <div className="bike-management-page">
      <header className="bike-management-header">
        <div>
          <button
            className="bike-back-btn"
            onClick={() => navigate("/admin")}
          >
            ← Back to Dashboard
          </button>

          <h1>Bike Management</h1>
          <p>Manage your RideOn bike inventory.</p>
        </div>

        <button className="bike-add-btn" onClick={openAddForm}>
          + Add New Bike
        </button>
      </header>

      {error && (
        <div className="bike-alert bike-alert-error">
          {error}
        </div>
      )}

      {message && (
        <div className="bike-alert bike-alert-success">
          {message}
        </div>
      )}

      <section className="bike-summary-grid">
        <div className="bike-summary-card">
          <span>Total Bikes</span>
          <h2>{bikes.length}</h2>
        </div>

        <div className="bike-summary-card">
          <span>Available</span>
          <h2>
            {bikes.filter((b) => b.status === "AVAILABLE").length}
          </h2>
        </div>

        <div className="bike-summary-card">
          <span>Booked</span>
          <h2>
            {bikes.filter((b) => b.status === "BOOKED").length}
          </h2>
        </div>

        <div className="bike-summary-card">
          <span>Maintenance</span>
          <h2>
            {bikes.filter((b) => b.status === "MAINTENANCE").length}
          </h2>
        </div>
      </section>

      <section className="bike-inventory-card">
        <div className="bike-inventory-heading">
          <div>
            <h2>Bike Inventory</h2>
            <p>{filteredBikes.length} bikes found</p>
          </div>

          <div className="bike-filters">
            <input
              type="text"
              placeholder="Search bikes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bike-table-wrapper">
          <table className="bike-table">
            <thead>
              <tr>
                <th>Bike</th>
                <th>Bike Number</th>
                <th>Brand / Model</th>
                <th>Rent / Hour</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredBikes.length > 0 ? (
                filteredBikes.map((bike) => (
                  <tr key={bike.id}>
                    <td>
                      <div className="bike-name-cell">
                        {bike.image ? (
                          <img
                            src={getImageUrl(bike.image)}
                            alt={bike.name}
                          />
                        ) : (
                          <div className="bike-image-placeholder">
                            🏍️
                          </div>
                        )}

                        <strong>{bike.name}</strong>
                      </div>
                    </td>

                    <td>{bike.bike_number}</td>
                    <td>{bike.brand} / {bike.model}</td>
                    <td>₹{Number(bike.rent_per_hour).toFixed(2)}</td>

                    <td>
                      <span
                        className={`bike-status ${bike.status.toLowerCase()}`}
                      >
                        {bike.status.replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      <div className="bike-action-buttons">
                        <button
                          className="bike-edit-btn"
                          onClick={() => openEditForm(bike)}
                        >
                          Edit
                        </button>

                        <button
                          className="bike-delete-btn"
                          onClick={() => handleDelete(bike)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="bike-empty">
                    No bikes found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="bike-modal-overlay">
          <div className="bike-modal">
            <div className="bike-modal-header">
              <div>
                <h2>{editingBike ? "Edit Bike" : "Add New Bike"}</h2>
                <p>Enter the bike details below.</p>
              </div>

              <button
                className="bike-modal-close"
                onClick={closeForm}
                type="button"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="bike-form-grid">
                <div className="bike-form-group">
                  <label>Bike Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="bike-form-group">
                  <label>Brand *</label>
                  <input
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="bike-form-group">
                  <label>Model *</label>
                  <input
                    name="model"
                    value={form.model}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="bike-form-group">
                  <label>Bike Number *</label>
                  <input
                    name="bike_number"
                    value={form.bike_number}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="bike-form-group">
                  <label>Rent Per Hour (₹) *</label>
                  <input
                    type="number"
                    name="rent_per_hour"
                    min="0.01"
                    step="0.01"
                    value={form.rent_per_hour}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="bike-form-group">
                  <label>Status *</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bike-form-group bike-description-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    rows="3"
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="bike-form-group bike-description-group">
                  <label>Bike Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setImage(e.target.files[0] || null)
                    }
                  />

                  {editingBike?.image && !image && (
                    <small>
                      Existing image will be retained unless you select a new one.
                    </small>
                  )}

                  {image && <small>Selected: {image.name}</small>}
                </div>
              </div>

              <div className="bike-form-actions">
                <button
                  type="button"
                  className="bike-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bike-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingBike
                      ? "Update Bike"
                      : "Add Bike"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageBikes;
