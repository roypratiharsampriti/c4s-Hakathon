# CivicLens AI

**AI-Assisted Citizen Grievance Intelligence & Resolution Platform**  
*Hackathon Track: Problem Statement DG-01*

---

## Overview

**CivicLens AI** is an interactive web platform that turns fragmented citizen complaints—such as damaged roads, overflowing garbage, drainage issues, broken streetlights, and water supply leaks—into prioritized, duplicate-free, and department-routed civic action in seconds.

By combining multimodal AI triage (photo + text + GPS) with geospatial duplicate clustering, an Authority Command Center, and a live Citizen Status Tracker, CivicLens AI eliminates manual sorting bottlenecks and brings end-to-end transparency to municipal grievance resolution.

---

## Problem Statement

Traditional 311 helplines and municipal grievance portals break down due to four core challenges:

1. **Fragmented & Unstructured Inputs** — Complaints arrive across scattered channels without standardized categories, clear photo evidence, or accurate GPS coordinates.
2. **Manual Triage Bottlenecks** — Municipal staff spend hours reading reports and manually guessing which department owns an issue (Roads vs. Drainage vs. Water Supply).
3. **Duplicate Complaint Floods** — A single pothole or broken streetlight can generate dozens of separate tickets, inflating backlogs and wasting field crew trips.
4. **Zero Priority & Visibility** — Critical safety hazards sit behind minor requests while citizens receive little to no real-time status tracking.

---

## Key Features

- **Interactive Grievance Intake & AI Triage (`#submit-grievance`):** Submit a custom report or load sample citizen complaints to test live AI categorization, confidence scoring, priority classification (`CRITICAL` / `HIGH` / `MEDIUM`), geo-semantic duplicate merging, and department routing.
- **Authority Command Center (`#dashboard`):** Live KPI counters (`Pending`, `Active`, `Resolved`, `Duplicates Merged`), status filters, keyword search, and one-click workflow progression (`Pending` → `Active` → `Resolved`).
- **Citizen Live Status Tracker (`#tracker`):** Real-time 5-stage resolution timeline from submission and AI verification to crew dispatch and resolution proof.
- **Impact & Deployment Roadmap (`#roadmap`):** Visualized efficiency metrics and 3-phase municipal scaling plan.
- **Interactive Pitch Deck (`CivicLens_AI_Deck.html`):** Full 10-slide hackathon presentation with keyboard navigation.

---

## Project Structure

```text
c4s-Hakathon/
├── index.html               # Main CivicLens AI website & interactive prototype
├── CivicLens_AI_Deck.html   # Interactive 10-slide hackathon pitch deck
├── css/
│   └── style.css            # Responsive dark-theme styling & layout
├── js/
│   └── app.js               # Interactive AI triage, dashboard & live tracker logic
├── assets/
│   └── logo.svg             # CivicLens AI vector brand mark
├── .gitignore               # Excludes .env, OS files, editor configs, and logs
└── README.md                # Project documentation
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Prototype** | HTML5, CSS3 (Custom Properties, Grid/Flexbox), Vanilla JavaScript (ES6+) |
| **Target Production Stack** | React / Next.js + Tailwind CSS + Leaflet, FastAPI / Node.js, Multimodal Vision-Language Models + Sentence Embeddings, PostgreSQL + PostGIS |

---

## How to Run

### 1. Clone the Repository
```bash
git clone https://github.com/roypratiharsampriti/c4s-Hakathon.git
cd c4s-Hakathon
```

### 2. Launch the Website
Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari), or serve the folder locally:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then visit `http://localhost:8080` in your browser.

### 3. View the Pitch Deck
Open `CivicLens_AI_Deck.html` in your browser (or click **Pitch Deck** in the website navbar) and use `→` / `←` arrow keys or `F` for fullscreen.
