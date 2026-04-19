# AgriPortal System Documentation

## 1. Project Overview
AgriPortal is a specialized software solution designed for **SKIT (Swami Keshvanand Institute of Technology, Jaipur)** to centralize data collection and monitoring in Agriculture, FoodTech, and Rural Development.

## 2. Key Features
- **Visual Health Map:** Real-time field status using GIS (Leaflet.js). Green/Red color coding for healthy vs. low-moisture fields.
- **Hybrid Data Entry:**
  - **Manual:** Quantitative/Qualitative logs via optimized forms.
  - **Voice-to-Text:** Speech recognition (Web Speech API) for hands-free field logging.
  - **IoT Ready:** Backend schema optimized for telemetry pulses (moisture, temp, NPK).
- **Offline-First Resilience:** Local persistence via IndexedDB (Dexie.js). Automatic cloud synchronization when network coverage returns.
- **External API Integrations:**
  - **Mandi Prices:** Real-time commodity rates from data.gov.in (Agmarknet).
  - **Weather:** Hyper-local forecast and humidity via OpenWeatherMap.
- **Multilingual Support:** One-click toggle between English and Hindi.
- **Advanced Security:** Role-Based Access Control (RBAC) via Supabase Auth and Row-Level Security (RLS).

## 3. Technology Stack
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Framer Motion (Animations).
- **Backend:** Supabase (Postgres, Realtime, Auth, Edge Functions).
- **Offline DB:** Dexie.js (IndexedDB).
- **Mapping:** Leaflet.js with OpenStreetMap.

## 4. User Guide

### 4.1 Login
- Access the portal via authenticated credentials.
- Role-based redirection ensures farmers see field tools while managers see analytics.

### 4.2 Monitoring (Dashboard)
- **Top Stats:** View Soil Moisture, Temperature, Crop Health, and Humidity cards.
- **Visual Health Map:** Interactive map showing field polygons. Click a field to see detailed status.
- **Mandi Insights:** View the latest market prices for Jaipur and surrounding areas.

### 4.3 Capturing Data
1. Scroll to the **New Field Entry** section.
2. Select a **Category** (Soil, Crop, or Weather).
3. Type your observation or click the **Microphone** icon to speak.
4. Click **Save Entry**.
5. If offline, a green confirmation will appear stating data is saved locally.

### 4.4 Settings & Localization
- Use the **Nav Bar Toggle** to switch between Hindi and English.
- Click the **Book Icon** to re-open the interactive user guide.

## 5. Deployment & Configuration
- **Env Variables:** Ensure `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_DATA_GOV_KEY`, and `VITE_OWM_KEY` are set in the production environment.
- **Sync Logic:** The system uses the `useSync` hook which listens for the browser `online` event to trigger background uploads of unsynced logs.

---
*Created for SKIT Department of CSE • 2026*
