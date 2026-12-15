
import { useState, useEffect, useRef, Fragment } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  Popup,
  Polyline
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import PassengerView from "./PassengerView";

// Vehicle starting location
const initialPosition = [12.9716, 77.5946];

// Auto icon
const autoIcon = L.divIcon({
  className: "",
  html: '<div style="font-size:30px">🛺</div>',
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});

// Merchant icon
const merchantIcon = L.divIcon({
  className: "",
  html: '<div style="font-size:27px">🏪</div>',
  iconSize: [35, 35],
  iconAnchor: [17, 17]
});

export default function VehicleMap({
  merchants = [],
  onAdTriggered
}) {
  const [position, setPosition] = useState(initialPosition);
  const [running, setRunning] = useState(false);

  const [inside, setInside] = useState(false);
  const [distance, setDistance] = useState(0);

  const [adTitle, setAdTitle] = useState("");
  const [merchantName, setMerchantName] = useState("");
  const [adDescription, setAdDescription] = useState("");
  const [discount, setDiscount] = useState("");
  const [adImage, setAdImage] = useState("");

  const [adSaved, setAdSaved] = useState(false);
  const [adTriggered, setAdTriggered] = useState(false);

  const [activeMerchant, setActiveMerchant] = useState(null);
  const [routePath, setRoutePath] = useState([]);

  const timerRef = useRef(null);
  const activeMerchantRef = useRef(null);
  const triggeredMerchantsRef = useRef(new Set());

  // Validate merchant coordinates
  const validMerchants = merchants.filter((item) => {
    const latitude = Number(item.latitude);
    const longitude = Number(item.longitude);
    const radius = Number(item.radius);

    return (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      Number.isFinite(radius) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180 &&
      radius > 0
    );
  });

  // Stop timer when component unmounts
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Detect merchant geofence
  function detectMerchant(vehiclePosition) {
    const nearbyMerchants = validMerchants
      .map((item) => {
        const merchantPosition = [
          Number(item.latitude),
          Number(item.longitude)
        ];

        const currentDistance = L.latLng(vehiclePosition)
          .distanceTo(L.latLng(merchantPosition));

        return {
          ...item,
          distance: currentDistance
        };
      })
      .filter((item) => item.distance <= Number(item.radius))
      .sort((a, b) => a.distance - b.distance);

    const nearestMerchant = nearbyMerchants[0];

    // Outside all geofences
    if (!nearestMerchant) {
      activeMerchantRef.current = null;

      setActiveMerchant(null);
      setInside(false);
      setDistance(0);
      setAdTriggered(false);
      setAdSaved(false);

      return;
    }

    setInside(true);
    setDistance(nearestMerchant.distance);

    // Display the current merchant advertisement
    if (activeMerchantRef.current !== nearestMerchant.id) {
      activeMerchantRef.current = nearestMerchant.id;

      setActiveMerchant(nearestMerchant);
      setMerchantName(nearestMerchant.name);
      setAdTitle(nearestMerchant.name);

      setAdDescription(
        `Visit ${nearestMerchant.name} at ${nearestMerchant.location} and enjoy this special offer!`
      );

      setDiscount(nearestMerchant.offer);
      setAdImage(nearestMerchant.image);

      setAdSaved(true);
      setAdTriggered(true);

      // Record only one trigger per merchant per simulation
      if (!triggeredMerchantsRef.current.has(nearestMerchant.id)) {
        triggeredMerchantsRef.current.add(nearestMerchant.id);

        if (typeof onAdTriggered === "function") {
          onAdTriggered(nearestMerchant);
        }
      }
    }
  }

  // Generate route through all merchants in registration order
  function generateRoute() {
    const route = [initialPosition];

    let currentPosition = initialPosition;

    validMerchants.forEach((merchant) => {
      const destination = [
        Number(merchant.latitude),
        Number(merchant.longitude)
      ];

      const start = L.latLng(currentPosition);
      const end = L.latLng(destination);

      const distanceInMetres = start.distanceTo(end);

      // Use enough steps to reach each merchant smoothly
      const steps = Math.max(
        1,
        Math.ceil(distanceInMetres / 100)
      );

      for (let i = 1; i <= steps; i++) {
        const progress = i / steps;

        const nextPosition = [
          currentPosition[0] +
            (destination[0] - currentPosition[0]) * progress,

          currentPosition[1] +
            (destination[1] - currentPosition[1]) * progress
        ];

        route.push(nextPosition);
      }

      currentPosition = destination;
    });

    return route;
  }

  // Start simulation
  function moveVehicle() {
    if (running) return;

    if (validMerchants.length === 0) {
      alert("Please register merchants with valid coordinates first.");
      return;
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Reset previous run
    triggeredMerchantsRef.current = new Set();
    activeMerchantRef.current = null;

    setPosition(initialPosition);
    setRunning(true);

    setInside(false);
    setDistance(0);

    setAdTriggered(false);
    setAdSaved(false);
    setActiveMerchant(null);

    setMerchantName("");
    setAdTitle("");
    setAdDescription("");
    setDiscount("");
    setAdImage("");

    // Generate complete route
    const route = generateRoute();

    setRoutePath(route);

    // Detect merchant at starting location
    detectMerchant(initialPosition);

    let step = 1;

    timerRef.current = setInterval(() => {
      const nextPosition = route[step];

      if (!nextPosition) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
        return;
      }

      setPosition(nextPosition);

      // Detect geofence at every movement step
      detectMerchant(nextPosition);

      step++;

      // Finish after visiting all merchants
      if (step >= route.length) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
      }
    }, 350);
  }

  // Reset simulation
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
    setAdSaved(false);

    setMerchantName("");
    setAdTitle("");
    setAdDescription("");
    setDiscount("");
    setAdImage("");

    setActiveMerchant(null);
    activeMerchantRef.current = null;
    triggeredMerchantsRef.current = new Set();

    setRoutePath([]);
  }

  return (
    <div className="map-section">

      {/* Advertisement alert */}
      {adTriggered && adSaved && (
        <div className="ad-alert">

          <div className="ad-label">
            📢 ADVERTISEMENT AUTOMATICALLY TRIGGERED
          </div>

          <h2>{adTitle}</h2>

          {adImage && (
            <img
              src={adImage}
              alt={adTitle}
              className="triggered-ad-image"
            />
          )}

          <p>{adDescription}</p>

          <h2>{discount}</h2>

          <strong>Merchant: {merchantName}</strong>

          <p>
            Vehicle entered this merchant's advertising zone.
          </p>

        </div>
      )}

      {/* Passenger screen */}
      <PassengerView
        advertisement={{
          image: adImage,
          title: adTitle,
          discount: discount
        }}
        visible={adTriggered && adSaved}
      />

      {/* Simulation controls */}
      <div className="map-controls">

        <button
          onClick={moveVehicle}
          disabled={running}
        >
          {running ? "Moving..." : "▶ Start Simulation"}
        </button>

        <button onClick={resetVehicle}>
          ↻ Reset
        </button>

      </div>

      {/* Vehicle status */}
      <div className="map-status">

        Vehicle: {running ? "Moving" : "Stopped"}

        {" | "}

        Geofence: {inside ? "INSIDE" : "OUTSIDE"}

        {" | "}

        Distance: {distance.toFixed(0)} metres

        {" | "}

        Active Merchant: {activeMerchant?.name || "None"}

      </div>

      <p>
        Registered merchants on map: {validMerchants.length}
      </p>

      <p>
        Route stops: {validMerchants.length} merchants
      </p>

      {/* Map */}
      <MapContainer
        center={initialPosition}
        zoom={13}
        scrollWheelZoom={true}
        style={{
          height: "500px",
          width: "100%"
        }}
      >

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Simulated route */}
        {routePath.length > 1 && (
          <Polyline
            positions={routePath}
            pathOptions={{
              color: "#00bfff",
              weight: 5,
              opacity: 0.8
            }}
          />
        )}

        {/* Merchant markers and geofences */}
        {validMerchants.map((item) => (
          <Fragment key={item.id}>

            <Marker
              position={[
                Number(item.latitude),
                Number(item.longitude)
              ]}
              icon={merchantIcon}
            >
              <Popup>
                <strong>{item.name}</strong>
                <br />
                {item.category}
                <br />
                Offer: {item.offer}
                <br />
                Geofence: {item.radius} metres
              </Popup>
            </Marker>

            <Circle
              center={[
                Number(item.latitude),
                Number(item.longitude)
              ]}
              radius={Number(item.radius)}
              pathOptions={{
                color: "#00bfff",
                fillColor: "#00bfff",
                fillOpacity: 0.15
              }}
            />

          </Fragment>
        ))}

        {/* Auto marker */}
        <Marker
          position={position}
          icon={autoIcon}
        >
          <Popup>
            Simulated Auto-Rickshaw
          </Popup>
        </Marker>

      </MapContainer>

    </div>
  );
}
