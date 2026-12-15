# 🛺 SMART RIDE
### Geo-Fenced Smart Advertising Platform

SMART RIDE is a location-based advertising simulation platform designed for autos and cabs. It helps local merchants display targeted advertisements to passengers when a vehicle enters a predefined geographical advertising zone.

## 🚀 Project Overview

SMART RIDE combines geofencing, interactive maps and digital advertising to demonstrate how local businesses can reach potential customers based on vehicle location.

Merchants can register their businesses, upload advertisements and configure geofence locations. When a simulated vehicle enters a merchant's geofence, the corresponding advertisement automatically appears on a passenger-screen interface.

## ✨ Key Features

- **Merchant Management:** Register, edit and delete merchant details.
- **Advertisement Upload:** Upload merchant advertisement images.
- **Geofence Configuration:** Configure latitude, longitude and advertising radius.
- **Vehicle Tracking:** Visualize simulated vehicle movement on an interactive map.
- **Automatic Ad Triggering:** Display advertisements when the vehicle enters a merchant's geofence.
- **Passenger Display:** Show relevant advertisements and offers.
- **Analytics Dashboard:** Track simulated advertisement impressions and geofence triggers.
- **Data Visualization:** Compare merchant performance using bar and donut charts.
- **Date Filters:** View analytics for today, the last seven days or all time.
- **CSV Export:** Export merchant performance data.
- **Local Data Persistence:** Preserve merchant and analytics data using browser LocalStorage.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| CSS | User interface styling |
| Leaflet | Interactive maps |
| React-Leaflet | React map integration |
| Lucide React | Icons |
| OpenStreetMap | Map tiles |
| LocalStorage | Browser-side data persistence |

## 🏗️ Project Structure

```text
smart-ride/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   ├── VehicleMap.jsx
│   │   ├── Merchants.jsx
│   │   ├── Analytics.jsx
│   │   ├── PassengerView.jsx
│   │   └── PassengerView.css
│   │
│   ├── package.json
│   └── index.html
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the frontend

```bash
cd smart-ride/frontend
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the development server

```bash
npm run dev
```

### Step 5: Open the application

Visit:

```text
http://localhost:5173
```

# 🛺 SMART RIDE

## 🌐 Live Demo

**Try SMART RIDE here:**

https://smart-ride-ejhw.onrender.com

**GitHub Repository:**  
https://github.com/harshitmishra24aiml-cyber/smart-ride

---

## 🔄 How It Works

1. A merchant registers their business.
2. The merchant uploads an advertisement image.
3. The merchant configures geographical coordinates and a geofence radius.
4. A simulated auto moves through registered merchant locations.
5. The system calculates the distance between the vehicle and merchant.
6. When the vehicle enters a merchant's geofence, the corresponding advertisement is triggered.
7. The advertisement appears on the passenger-screen interface.
8. The event is recorded in the analytics dashboard.

## 📊 Analytics

The analytics dashboard provides:

- Total simulated advertisement impressions.
- Geofence trigger counts.
- Merchant-wise performance.
- Top-performing merchant.
- Impression distribution charts.
- Recent advertisement activity.
- Date-based filtering.
- CSV data export.

## 🔮 Future Enhancements

- Real-time GPS integration.
- Road-based navigation.
- Backend database integration.
- Merchant authentication.
- Real passenger-screen hardware integration.
- Verified passenger engagement tracking.
- Advanced advertising analytics.

## ⚠️ Current Prototype Limitations

SMART RIDE currently operates as a frontend simulation.

- Vehicle coordinates are simulated.
- The route uses straight-line interpolation, not actual road navigation.
- Advertisement impressions represent recorded simulation events, not verified passenger views.
- Merchant and analytics data are stored in browser LocalStorage.
- Real GPS hardware and production backend integration are future enhancements.

## 🎯 Project Objective

To demonstrate how geofencing and location-based advertising can connect local businesses with passengers travelling nearby.

## 👨‍💻 Project Team

**SMART RIDE – Development Team**

Developed as an engineering project and hackathon prototype.

## 📄 License

This project is intended for educational, demonstration and development purposes. Add a license if you intend to distribute the source code under specific reuse permissions.
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
