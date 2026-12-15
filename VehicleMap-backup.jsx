
import { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  Popup
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import PassengerView from "./PassengerView";

const initialPosition = [12.9716, 77.5946];
const merchant = [12.9900, 77.6200];
const radius = 2500;

const autoIcon = L.divIcon({
  className: "",
  html: '<div style="font-size:30px">🛺</div>',
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});

const merchantIcon = L.divIcon({
  className: "",
  html: '<div style="font-size:27px">🏪</div>',
  iconSize: [35, 35],
  iconAnchor: [17, 17]
});

export default function VehicleMap() {
  const [position, setPosition] = useState(initialPosition);
  const [running, setRunning] = useState(false);
  const [inside, setInside] = useState(false);
  const [distance, setDistance] = useState(0);

  // Advertisement details
  const [adTitle, setAdTitle] = useState("");
  const [merchantName, setMerchantName] = useState("");
  const [adDescription, setAdDescription] = useState("");
  const [discount, setDiscount] = useState("");
  const [adImage, setAdImage] = useState("");
  const [adSaved, setAdSaved] = useState(false);
  const [adTriggered, setAdTriggered] = useState(false);

  const timerRef = useRef(null);
  const adTriggeredRef = useRef(false);

  // Release previously selected image URL
  useEffect(() => {
    return () => {
      if (adImage) URL.revokeObjectURL(adImage);
    };
  }, [adImage]);

  // Stop simulation when component closes
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  function uploadImage(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setAdImage(URL.createObjectURL(file));
    setAdSaved(false);
    setAdTriggered(false);
  }

  function saveAdvertisement(event) {
    event.preventDefault();

    if (!adTitle.trim() || !merchantName.trim()) {
      alert("Please enter an advertisement title and merchant name.");
      return;
    }

    if (!adImage) {
      alert("Please upload an advertisement image.");
      return;
    }

    setAdSaved(true);
    setAdTriggered(false);

    alert("Advertisement saved successfully!");
  }

  function moveVehicle() {
    if (running) return;

    if (!adSaved) {
      alert("Please upload and save an advertisement first.");
      return;
    }

    setRunning(true);
    adTriggeredRef.current = false;

    let step = 0;

    timerRef.current = setInterval(() => {
      step++;

      const nextPosition = [
        initialPosition[0] + step * 0.0005,
        initialPosition[1] + step * 0.0005
      ];

      setPosition(nextPosition);

      const currentDistance = L.latLng(nextPosition)
        .distanceTo(L.latLng(merchant));

      const isInside = currentDistance <= radius;

      setDistance(currentDistance);
      setInside(isInside);

      if (isInside && !adTriggeredRef.current) {
        adTriggeredRef.current = true;
        setAdTriggered(true);
      }

      if (step >= 15) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
      }
    }, 1000);
  }

  function resetVehicle() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setPosition(initialPosition);
    setRunning(false);
    setInside(false);
    setDistance(0);
    setAdTriggered(false);
    adTriggeredRef.current = false;
  }

  return (
    <div className="map-section">

      <div className="ad-manager">

        <h2>📢 Advertisement Manager</h2>

        <p>
          Upload your own advertisement for geofence-based campaigns.
        </p>

        <form onSubmit={saveAdvertisement}>

          <label>Merchant Name</label>
          <input
            value={merchantName}
            onChange={(e) => {
              setMerchantName(e.target.value);
              setAdSaved(false);
            }}
            placeholder="Example: Cafe Coffee Day"
          />

          <label>Advertisement Title</label>
          <input
            value={adTitle}
            onChange={(e) => {
              setAdTitle(e.target.value);
              setAdSaved(false);
            }}
            placeholder="Example: Special Coffee Offer"
          />

          <label>Advertisement Description</label>
          <textarea
            value={adDescription}
            onChange={(e) => {
              setAdDescription(e.target.value);
              setAdSaved(false);
            }}
            placeholder="Describe your advertisement..."
            rows={3}
          />

          <label>Discount / Offer</label>
          <input
            value={discount}
            onChange={(e) => {
              setDiscount(e.target.value);
              setAdSaved(false);
            }}
            placeholder="Example: 20% OFF"
          />

          <label>Upload Advertisement Image</label>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={uploadImage}
          />

          {adImage && (
            <div className="ad-preview">
              <h3>Advertisement Preview</h3>
              <img src={adImage} alt="Advertisement preview" />
              <h3>{adTitle || "Your advertisement title"}</h3>
              <p>{adDescription}</p>
              <strong>{discount}</strong>
            </div>
          )}

          <button type="submit" className="save-ad-button">
            Save Advertisement
          </button>

          {adSaved && (
            <p className="saved-message">
              ✓ Advertisement saved and ready for simulation.
            </p>
          )}

        </form>
      </div>

      {adTriggered && adSaved && (
        <div className="ad-alert">

          <div className="ad-label">
            📢 ADVERTISEMENT AUTOMATICALLY TRIGGERED
          </div>

          <h2>{adTitle}</h2>

          <img
            src={adImage}
            alt={adTitle}
            className="triggered-ad-image"
          />

          <p>{adDescription}</p>

          <h2>{discount}</h2>

          <strong>Merchant: {merchantName}</strong>

          <p>
            Vehicle entered the merchant's 2.5 km advertising zone.
          </p>

        </div>
      )}

<PassengerView
  advertisement={{
    image: adImage,
    title: adTitle,
    discount: discount
  }}
  visible={adTriggered && adSaved}
/>


      <div className="map-controls">
        <button onClick={moveVehicle} disabled={running}>
          {running ? "Moving..." : "▶ Start Simulation"}
        </button>

        <button onClick={resetVehicle}>
          ↻ Reset
        </button>
      </div>

      <div className="map-status">
        Vehicle: {running ? "Moving" : "Stopped"}
        {" | "}
        Geofence: {inside ? "INSIDE" : "OUTSIDE"}
        {" | "}
        Distance: {distance.toFixed(0)} metres
      </div>

      <MapContainer
        center={initialPosition}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: "500px", width: "100%" }}
      >

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Circle
          center={merchant}
          radius={radius}
          pathOptions={{
            color: "#168cff",
            fillColor: "#168cff",
            fillOpacity: 0.15
          }}
        />

        <Marker position={merchant} icon={merchantIcon}>
          <Popup>
            {merchantName || "SMART RIDE Merchant"}
            <br />
            Advertising Radius: 2.5 km
          </Popup>
        </Marker>

        <Marker position={position} icon={autoIcon}>
          <Popup>Simulated Auto-Rickshaw</Popup>
        </Marker>

      </MapContainer>

    </div>
  );
}
