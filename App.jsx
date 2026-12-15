
import { useState, useEffect } from "react";

import {
  Store,
  Car,
  Radio,
  Activity,
  Navigation
} from "lucide-react";

import "./App.css";

import VehicleMap from "./VehicleMap";
import Merchants from "./Merchants";
import Analytics from "./Analytics";

// Load saved data safely
function loadSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    return saved !== null
      ? JSON.parse(saved)
      : fallback;

  } catch (error) {
    console.error("Unable to load saved data:", error);
    return fallback;
  }
}

function App() {

  const [activeTab, setActiveTab] = useState("Overview");

  // Merchant records
  const [merchants, setMerchants] = useState(() =>
    loadSavedData("smartRideMerchants", [])
  );

  // Analytics counters
  const [totalImpressions, setTotalImpressions] = useState(() =>
    loadSavedData("smartRideImpressions", 0)
  );

  const [geofenceTriggers, setGeofenceTriggers] = useState(() =>
    loadSavedData("smartRideTriggers", 0)
  );

  // Advertisement event history
  const [eventHistory, setEventHistory] = useState(() =>
    loadSavedData("smartRideEventHistory", [])
  );

  const [backendStatus, setBackendStatus] = useState("Checking...");

  // Save merchant data
  useEffect(() => {
    try {
      localStorage.setItem(
        "smartRideMerchants",
        JSON.stringify(merchants)
      );
    } catch (error) {
      console.error("Unable to save merchants:", error);
      alert("Browser storage is full. Try smaller advertisement images.");
    }
  }, [merchants]);

  // Save impression count
  useEffect(() => {
    localStorage.setItem(
      "smartRideImpressions",
      JSON.stringify(totalImpressions)
    );
  }, [totalImpressions]);

  // Save geofence trigger count
  useEffect(() => {
    localStorage.setItem(
      "smartRideTriggers",
      JSON.stringify(geofenceTriggers)
    );
  }, [geofenceTriggers]);

  // Save advertisement history
  useEffect(() => {
    try {
      localStorage.setItem(
        "smartRideEventHistory",
        JSON.stringify(eventHistory)
      );
    } catch (error) {
      console.error("Unable to save advertising history:", error);
    }
  }, [eventHistory]);

  // Check backend connection
  useEffect(() => {
    fetch("http://127.0.0.1:8000/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend unavailable");
        }

        return response.json();
      })
      .then((data) => {
        setBackendStatus(data.status || "Connected");
      })
      .catch(() => {
        setBackendStatus("Disconnected");
      });
  }, []);

  // Record a new advertisement trigger
  function handleAdTriggered(merchant) {

    const event = {
      id: `${Date.now()}-${Math.random()}`,
      merchantId: merchant.id,
      merchantName: merchant.name,
      category: merchant.category,
      offer: merchant.offer,
      location: merchant.location,
      timestamp: new Date().toISOString()
    };

    setTotalImpressions((previous) => previous + 1);

    setGeofenceTriggers((previous) => previous + 1);

    setEventHistory((previous) => [
      event,
      ...previous
    ]);
  }

  // Clear analytics history
  function clearAnalytics() {

    const confirmed = window.confirm(
      "Are you sure you want to clear all advertising analytics?"
    );

    if (!confirmed) return;

    setTotalImpressions(0);
    setGeofenceTriggers(0);
    setEventHistory([]);
  }

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <h2>🚕 SMART RIDE</h2>

        <p>Geo-Fenced Advertising</p>

        <hr />

        <button onClick={() => setActiveTab("Overview")}>
          <Activity size={18} /> Overview
        </button>

        <button onClick={() => setActiveTab("Merchants")}>
          <Store size={18} /> Merchants
        </button>

        <button onClick={() => setActiveTab("Vehicle Tracking")}>
          <Car size={18} /> Vehicle Tracking
        </button>

        <button onClick={() => setActiveTab("Advertisements")}>
          <Radio size={18} /> Advertisements
        </button>

        <button onClick={() => setActiveTab("Analytics")}>
          <Activity size={18} /> Analytics
        </button>

        <div className="connection">
          Backend: {backendStatus}
        </div>

      </aside>

      {/* MAIN DASHBOARD */}

      <main className="main">

        <header>

          <h1>{activeTab}</h1>

          <p>
            Smart location-based advertising platform
          </p>

        </header>

        {/* WELCOME SECTION */}

        <section className="welcome">

          <div>

            <h2>Welcome to SMART RIDE</h2>

            <p>
              Intelligent advertising for autos and cabs
              using real-time GPS and geofencing.
            </p>

          </div>

          <Navigation size={45} />

        </section>

        {/* DASHBOARD STATISTICS */}

        <section className="stats">

          <div className="card">
            <Store />

            <p>Registered Merchants</p>

            <h2>{merchants.length}</h2>
          </div>

          <div className="card">
            <Car />

            <p>Active Vehicles</p>

            <h2>0</h2>
          </div>

          <div className="card">
            <Radio />

            <p>Active Campaigns</p>

            <h2>{merchants.length}</h2>
          </div>

          <div className="card">
            <Activity />

            <p>Ad Impressions</p>

            <h2>{totalImpressions}</h2>
          </div>

        </section>

        {/* PAGE CONTENT */}

        <section className="content">

          {activeTab === "Merchants" ? (

            <Merchants
              merchants={merchants}
              setMerchants={setMerchants}
            />

          ) : activeTab === "Analytics" ? (

            <Analytics
              merchants={merchants}
              totalImpressions={totalImpressions}
              geofenceTriggers={geofenceTriggers}
              eventHistory={eventHistory}
              onClearAnalytics={clearAnalytics}
            />

          ) : (

            <>

              <h2>Live Vehicle Tracking</h2>

              <p>
                Monitor simulated vehicles and merchant geofences.
              </p>

              <VehicleMap
                merchants={merchants}
                onAdTriggered={handleAdTriggered}
              />

            </>

          )}

        </section>

      </main>

    </div>
  );
}

export default App;
