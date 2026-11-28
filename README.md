# CivicLens AI

**AI-Assisted Citizen Grievance Intelligence & Resolution Platform**  
*Tech4Society 2026 • Problem Statement DG-01 • Team Quadra*

---

## Overview

**CivicLens AI** is a full-stack civic intelligence platform that turns fragmented citizen complaints—such as damaged roads, overflowing garbage, drainage issues, broken streetlights, and water supply leaks—into prioritized, duplicate-free, and department-routed civic action in seconds.

By combining multimodal AI triage (photo + text + GPS) with Haversine geo-duplicate clustering, a live MySQL-backed Authority Command Center, and a Citizen Status Tracker, CivicLens AI eliminates manual sorting bottlenecks and brings end-to-end transparency to municipal grievance resolution.

---

## Problem Statement

Traditional 311 helplines and municipal grievance portals break down due to four core challenges:

1. **Fragmented & Unstructured Inputs** — Complaints arrive across scattered channels without standardized categories, clear photo evidence, or accurate GPS coordinates.
2. **Manual Triage Bottlenecks** — Municipal staff spend hours reading reports and manually guessing which department owns an issue (Roads vs. Drainage vs. Water Supply).
3. **Duplicate Complaint Floods** — A single pothole or broken streetlight can generate dozens of separate tickets, inflating backlogs and wasting field crew trips.
4. **Zero Priority & Visibility** — Critical safety hazards sit behind minor requests while citizens receive little to no real-time status tracking.

---

## Key Features

- **Citizen Grievance Intake & AI Triage (`#submit-grievance`):** Upload photo evidence, drop an interactive map pin (or auto-detect GPS), and run multimodal Gemini AI triage for category, confidence, priority (`CRITICAL` / `HIGH` / `MEDIUM`), and department routing.
- **Geo-Semantic Duplicate Detection:** Haversine distance matching (150m radius) automatically merges nearby repeat reports into a master ticket and increments `report_count`.
- **Authority Command Center (`#dashboard`):** Live KPI counters (`Pending`, `Active`, `Resolved`, `Duplicates Merged`), interactive Leaflet.js issue map, status filters, keyword search, and one-click workflow updates persisted to MySQL.
- **Citizen Live Status Tracker (`#tracker`):** Real-time audit timeline backed by `status_history` in MySQL.
- **Interactive Pitch Deck (`CivicLens_AI_Deck.html`):** Full 10-slide hackathon presentation.

---

## Project Structure

```text
c4s-Hakathon/
├── index.html               # Main CivicLens AI web application
├── CivicLens_AI_Deck.html   # Interactive 10-slide hackathon pitch deck
├── css/
│   └── style.css            # Responsive dark-theme styling & map/UI layout
├── js/
│   └── app.js               # Interactive Leaflet maps, photo upload & API client
├── assets/
│   └── logo.svg             # CivicLens AI vector brand mark
├── backend/
│   ├── server.js            # Express REST API & static file server
│   ├── db.js                # MySQL connection pool & initial demo seeding
│   ├── aiTriage.js          # Gemini multimodal AI triage + rule-based fallback
│   ├── dedup.js             # Haversine 150m geo-duplicate detection
│   ├── package.json         # Backend dependencies
│   └── uploads/             # Stored citizen photo uploads (gitignored)
├── .gitignore               # Excludes .env, node_modules, uploads & OS files
└── README.md                # Project documentation
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+), Leaflet.js (OpenStreetMap) |
| **Backend** | Node.js, Express.js, Multer (file uploads), CORS, dotenv |
| **AI & Deduplication** | Google Gemini API (`@google/genai` / `gemini-2.5-flash`) + Haversine Geo-Clustering |
| **Database** | MySQL (`complaints`, `complaint_reports`, `status_history`) |

---

## How to Run

### 1. Clone the Repository
```bash
git clone https://github.com/roypratiharsampriti/c4s-Hakathon.git
cd c4s-Hakathon
```

### 2. Set Up MySQL Database
Create the `civiclens_ai` database and its 3 tables (`complaints`, `complaint_reports`, `status_history`) in MySQL.

### 3. Configure `.env`
Create a `.env` file in the project root:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=civiclens_ai
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Install Backend Dependencies & Start the Server
```bash
cd backend
npm install
npm start
```
Then open **http://localhost:8000** in your browser.
