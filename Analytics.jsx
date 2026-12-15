
import React, { useState } from "react";

export default function Analytics({
  merchants = [],
  totalImpressions = 0,
  geofenceTriggers = 0,
  eventHistory = [],
  onClearAnalytics
}) {
  const [dateFilter, setDateFilter] = useState("all");

  // Filter events based on selected date range
  const filteredEvents = eventHistory.filter((event) => {
    const eventDate = new Date(event.timestamp);

    if (Number.isNaN(eventDate.getTime())) return false;

    const now = new Date();

    if (dateFilter === "today") {
      return eventDate.toDateString() === now.toDateString();
    }

    if (dateFilter === "week") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      return eventDate >= sevenDaysAgo && eventDate <= now;
    }

    return true;
  });

  // Merchant-wise impressions for selected period
  const merchantPerformance = merchants.map((merchant) => {
    const impressions = filteredEvents.filter(
      (event) =>
        String(event.merchantId) === String(merchant.id)
    ).length;

    return {
      ...merchant,
      impressions
    };
  });

  const sortedMerchants = [...merchantPerformance].sort(
    (a, b) => b.impressions - a.impressions
  );

  const topMerchant = sortedMerchants[0];

  const maxImpressions = Math.max(
    1,
    ...merchantPerformance.map((merchant) => merchant.impressions)
  );

  const filteredImpressions = filteredEvents.length;

  const filteredTriggers = filteredEvents.length;

  const totalMerchantImpressions = merchantPerformance.reduce(
    (sum, merchant) => sum + merchant.impressions,
    0
  );

  // Pie chart segments
  let currentPercentage = 0;

  const pieSegments = merchantPerformance.map(
    (merchant, index) => {
      const percentage = totalMerchantImpressions
        ? (merchant.impressions / totalMerchantImpressions) * 100
        : 0;

      const segment = {
        ...merchant,
        percentage,
        start: currentPercentage,
        end: currentPercentage + percentage,
        color: `hsl(${200 + index * 65}, 75%, 60%)`
      };

      currentPercentage += percentage;

      return segment;
    }
  );

  const pieBackground = totalMerchantImpressions
    ? `conic-gradient(${pieSegments
        .map(
          (item) =>
            `${item.color} ${item.start}% ${item.end}%`
        )
        .join(", ")})`
    : "#334155";

  // Date formatting
  const formatDate = (timestamp) => {
    if (!timestamp) return "Date unavailable";

    return new Date(timestamp).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  // CSV export
  const exportAnalyticsCSV = () => {
    const headers = [
      "Merchant Name",
      "Category",
      "Offer",
      "Location",
      "Impressions"
    ];

    const rows = merchantPerformance.map((merchant) => [
      merchant.name,
      merchant.category,
      merchant.offer,
      merchant.location,
      merchant.impressions
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers,
      ...rows
    ]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `smart-ride-analytics-${dateFilter}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="analytics-page">

      {/* Header */}
      <div className="analytics-heading">
        <div>
          <h1>📊 SMART RIDE Analytics</h1>
          <p>
            Monitor merchant campaigns and advertisement performance.
          </p>
        </div>

        <div className="analytics-actions">
          <button
            className="analytics-export-button"
            onClick={exportAnalyticsCSV}
          >
            📥 Export CSV
          </button>

          <button
            className="analytics-clear-button"
            onClick={onClearAnalytics}
          >
            Clear Analytics
          </button>
        </div>
      </div>

      {/* Date Filters */}
      <div className="analytics-date-filters">

        <button
          className={dateFilter === "today" ? "active" : ""}
          onClick={() => setDateFilter("today")}
        >
          Today
        </button>

        <button
          className={dateFilter === "week" ? "active" : ""}
          onClick={() => setDateFilter("week")}
        >
          Last 7 Days
        </button>

        <button
          className={dateFilter === "all" ? "active" : ""}
          onClick={() => setDateFilter("all")}
        >
          All Time
        </button>

      </div>

      {/* Summary Cards */}
      <div className="analytics-stats-grid">

        <div className="analytics-stat-card">
          <h3>Registered Merchants</h3>
          <h1>{merchants.length}</h1>
          <p>Total registered businesses</p>
        </div>

        <div className="analytics-stat-card">
          <h3>Ad Impressions</h3>
          <h1>{filteredImpressions}</h1>
          <p>Advertisements displayed</p>
        </div>

        <div className="analytics-stat-card">
          <h3>Geofence Triggers</h3>
          <h1>{filteredTriggers}</h1>
          <p>Recorded merchant entries</p>
        </div>

        <div className="analytics-stat-card">
          <h3>Active Campaigns</h3>
          <h1>{merchants.length}</h1>
          <p>Registered merchant campaigns</p>
        </div>

      </div>

      {/* Top Merchant */}
      <section className="analytics-section">
        <h2>🏆 Top Performing Merchant</h2>

        {topMerchant && topMerchant.impressions > 0 ? (
          <div className="top-merchant">
            <h3>{topMerchant.name}</h3>
            <p>{topMerchant.category} · {topMerchant.offer}</p>
            <h2>{topMerchant.impressions} Impressions</h2>
          </div>
        ) : (
          <p>No impressions recorded for this period.</p>
        )}
      </section>

      {/* Bar Chart */}
      <section className="analytics-section">
        <h2>📊 Merchant Impression Comparison</h2>

        {merchantPerformance.length === 0 ? (
          <p>No merchant data available.</p>
        ) : (
          <div className="chart-container">

            {merchantPerformance.map((merchant) => (
              <div className="bar-chart-item" key={merchant.id}>

                <div className="bar-chart-label">
                  <span>{merchant.name}</span>
                  <strong>{merchant.impressions}</strong>
                </div>

                <div className="bar-chart-track">
                  <div
                    className="bar-chart-fill"
                    style={{
                      width: `${
                        (merchant.impressions / maxImpressions) * 100
                      }%`
                    }}
                  />
                </div>

              </div>
            ))}

          </div>
        )}
      </section>

      {/* Pie Chart */}
      <section className="analytics-section">
        <h2>🍩 Impression Distribution</h2>

        <div className="pie-chart-layout">

          <div
            className="pie-chart"
            style={{ background: pieBackground }}
          >
            <div className="pie-chart-center">
              <strong>{totalMerchantImpressions}</strong>
              <span>Impressions</span>
            </div>
          </div>

          <div className="pie-chart-legend">
            {pieSegments.map((merchant) => (
              <div className="pie-legend-item" key={merchant.id}>
                <span
                  className="pie-legend-color"
                  style={{ background: merchant.color }}
                />
                <span>{merchant.name}</span>
                <strong>{merchant.percentage.toFixed(0)}%</strong>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Campaign Performance */}
      <section className="analytics-section">
        <h2>📈 Merchant Campaign Performance</h2>

        {merchantPerformance.map((merchant) => (
          <div className="analytics-merchant" key={merchant.id}>

            <div className="merchant-performance-info">
              <div>
                <h3>{merchant.name}</h3>
                <p>{merchant.category} · {merchant.offer}</p>
              </div>

              <strong>{merchant.impressions} impressions</strong>
            </div>

            <div className="performance-bar">
              <div
                className="performance-fill"
                style={{
                  width: `${
                    (merchant.impressions / maxImpressions) * 100
                  }%`
                }}
              />
            </div>

          </div>
        ))}
      </section>

      {/* Recent Activity */}
      <section className="analytics-section">
        <h2>🕒 Recent Advertisement Activity</h2>

        {filteredEvents.length === 0 ? (
          <p>No activity recorded for this period.</p>
        ) : (
          <div className="event-history">
            {filteredEvents.slice(0, 15).map((event) => (
              <div className="analytics-merchant" key={event.id}>

                <div>
                  <h3>{event.merchantName}</h3>
                  <p>{event.category} · {event.offer}</p>
                  <small>📍 {event.location}</small>
                  <br />
                  <small>{formatDate(event.timestamp)}</small>
                </div>

                <span className="event-status">
                  Ad Triggered
                </span>

              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
