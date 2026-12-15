
import { useState } from "react";

export default function Merchants({ merchants = [], setMerchants }) {
  const emptyForm = {
    name: "",
    category: "Restaurant",
    location: "",
    latitude: "12.9250",
    longitude: "77.5950",
    radius: "2500",
    offer: "",
    image: ""
  };

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  function uploadAd(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Please upload an image smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((previous) => ({
        ...previous,
        image: reader.result
      }));
    };

    reader.onerror = () => {
      alert("Unable to read image.");
    };

    reader.readAsDataURL(file);
  }

  function saveMerchant(event) {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.location.trim() ||
      !form.offer.trim() ||
      !form.image
    ) {
      alert("Complete all fields and upload an advertisement.");
      return;
    }

    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const radius = Number(form.radius);

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      alert("Enter a valid latitude.");
      return;
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      alert("Enter a valid longitude.");
      return;
    }

    if (!Number.isFinite(radius) || radius < 100 || radius > 10000) {
      alert("Radius must be between 100 and 10000 metres.");
      return;
    }

    const merchantData = {
      id: editingId ?? Date.now(),
      name: form.name.trim(),
      category: form.category,
      location: form.location.trim(),
      latitude,
      longitude,
      radius,
      offer: form.offer.trim(),
      image: form.image
    };

    if (editingId !== null) {
      setMerchants((previous) =>
        previous.map((merchant) =>
          merchant.id === editingId ? merchantData : merchant
        )
      );

      alert("Merchant updated successfully!");
    } else {
      setMerchants((previous) => [...previous, merchantData]);
      alert("Merchant registered successfully!");
    }

    setForm(emptyForm);
    setEditingId(null);
  }

  function editMerchant(merchant) {
    setEditingId(merchant.id);

    setForm({
      name: merchant.name,
      category: merchant.category,
      location: merchant.location,
      latitude: String(merchant.latitude),
      longitude: String(merchant.longitude),
      radius: String(merchant.radius),
      offer: merchant.offer,
      image: merchant.image
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteMerchant(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this merchant?"
    );

    if (!confirmed) return;

    setMerchants((previous) =>
      previous.filter((merchant) => merchant.id !== id)
    );

    if (editingId === id) {
      setForm(emptyForm);
      setEditingId(null);
    }
  }

  function cancelEdit() {
    setForm(emptyForm);
    setEditingId(null);
  }

  return (
    <div className="merchant-manager">

      <h2>🏪 Merchant Management</h2>
      <p>Register and manage location-based advertising campaigns.</p>

      <form onSubmit={saveMerchant}>

        <label>Merchant Name</label>
        <input
          name="name"
          value={form.name}
          onChange={updateField}
          placeholder="Example: Fresh Mart"
          required
        />

        <label>Business Category</label>
        <select
          name="category"
          value={form.category}
          onChange={updateField}
        >
          <option>Restaurant</option>
          <option>Cafe</option>
          <option>Retail</option>
          <option>Grocery</option>
          <option>Other</option>
        </select>

        <label>Merchant Location</label>
        <input
          name="location"
          value={form.location}
          onChange={updateField}
          placeholder="Jayanagar, Bengaluru"
          required
        />

        <label>Latitude</label>
        <input
          type="number"
          step="any"
          name="latitude"
          value={form.latitude}
          onChange={updateField}
          required
        />

        <label>Longitude</label>
        <input
          type="number"
          step="any"
          name="longitude"
          value={form.longitude}
          onChange={updateField}
          required
        />

        <label>Geofence Radius (metres)</label>
        <input
          type="number"
          min="100"
          max="10000"
          name="radius"
          value={form.radius}
          onChange={updateField}
          required
        />

        <label>Advertisement Offer</label>
        <input
          name="offer"
          value={form.offer}
          onChange={updateField}
          placeholder="Example: 15% OFF"
          required
        />

        <label>Upload Advertisement Image</label>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={uploadAd}
        />

        {form.image && (
          <div className="merchant-preview-container">
            <p>Advertisement Preview</p>
            <img
              className="merchant-preview"
              src={form.image}
              alt="Advertisement preview"
            />
          </div>
        )}

        <button type="submit">
          {editingId !== null ? "✓ Update Merchant" : "+ Register Merchant"}
        </button>

        {editingId !== null && (
          <button type="button" onClick={cancelEdit}>
            Cancel Edit
          </button>
        )}

      </form>

      <h3>Registered Merchants ({merchants.length})</h3>

      <div className="merchant-list">

        {merchants.map((merchant) => (
          <div className="merchant-card" key={merchant.id}>

            <img src={merchant.image} alt={merchant.name} />

            <div>
              <h3>{merchant.name}</h3>
              <p>{merchant.category}</p>
              <p>📍 {merchant.location}</p>
              <p>Latitude: {merchant.latitude}</p>
              <p>Longitude: {merchant.longitude}</p>
              <p>Geofence: {merchant.radius} metres</p>
              <strong>{merchant.offer}</strong>

              <div className="merchant-actions">
                <button
                  type="button"
                  onClick={() => editMerchant(merchant)}
                >
                  ✏️ Edit
                </button>

                <button
                  type="button"
                  onClick={() => deleteMerchant(merchant.id)}
                >
                  🗑 Delete
                </button>
              </div>
            </div>

          </div>
        ))}

        {merchants.length === 0 && (
          <p>No merchants registered yet.</p>
        )}

      </div>

    </div>
  );
}
