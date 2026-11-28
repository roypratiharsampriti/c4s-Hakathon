# CivicLens AI

**AI-Assisted Citizen Grievance Intelligence & Resolution Platform**  
*Hackathon Track: Problem Statement DG-01*

---

## Overview

**CivicLens AI** is an end-to-end civic intelligence platform that turns fragmented citizen complaints—such as damaged roads, overflowing garbage, drainage issues, broken streetlights, and water supply leaks—into prioritized, duplicate-free, and department-routed work orders in seconds.

By combining multimodal AI (photo + text + GPS) with geospatial clustering and a live authority command center, CivicLens AI eliminates manual triage bottlenecks and gives citizens transparent, real-time visibility from submission to resolution.

---

## Problem Statement

Traditional 311 helplines and municipal grievance portals break down due to four core challenges:

1. **Fragmented & Unstructured Inputs** — Complaints arrive across scattered channels without standardized categories, clear photo evidence, or accurate GPS coordinates.
2. **Manual Triage Bottlenecks** — Municipal staff spend hours reading reports and manually guessing which department owns an issue (Roads vs. Drainage vs. Water Supply).
3. **Duplicate Complaint Floods** — A single pothole or broken streetlight can generate dozens of separate tickets, inflating backlogs and wasting field crew trips.
4. **Zero Priority & Visibility** — Critical safety hazards sit behind minor requests while citizens receive little to no real-time status tracking.

---

## Key Features

- **Multimodal Intake (Text + Photo + GPS):** Citizens submit a photo, a short text or voice-to-text description, and an auto-captured GPS pin in under 30 seconds.
- **AI Complaint Categorization:** Dual Vision + NLP analysis classifies complaints into civic categories with high confidence.
- **Smart Priority Classification:** Dynamically scores urgency (`Critical`, `High`, `Medium`, `Low`) using hazard cues, visual damage severity, and proximity to sensitive zones (e.g., schools, transit corridors).
- **Geo-Semantic Duplicate Detection:** Combines Haversine radius matching with text/image similarity to cluster repeat reports into a single master incident.
- **Automated Department Routing:** Recommends and routes grievances to the right municipal authority (Public Works, Sanitation, Water Supply, Electrical, Storm Water Drainage).
- **Authority Command Center & Live Citizen Tracker:** Municipal officers manage `Pending`, `Active`, and `Resolved` queues with SLA alerts and resolution proof uploads, while citizens track every step in real time.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React / Next.js, Tailwind CSS, Leaflet |
| **Backend / API** | FastAPI / Node.js |
| **AI & ML** | Multimodal Vision-Language Models, Sentence Embeddings |
| **Database & Geo** | PostgreSQL + PostGIS |
| **Pitch & Presentation** | Interactive HTML5/CSS/JS Deck (`CivicLens_AI_Deck.html`), PowerPoint (`CivicLens_AI_Hackathon_Presentation.pptx`) |

---

## How to Run

This repository currently includes the **CivicLens AI interactive pitch deck** and **hackathon presentation**:

### 1. Clone the Repository
```bash
git clone https://github.com/roypratiharsampriti/c4s-Hakathon.git
cd c4s-Hakathon
```

### 2. View the Interactive Pitch Deck
Open `CivicLens_AI_Deck.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari).

- **Navigate slides:** `→` / `←` arrow keys, `Space`, or the on-screen **Prev / Next** buttons
- **Fullscreen mode:** Press `F` or click **Fullscreen**
- **Interactive AI Simulator (Slide 6):** Click the sample citizen reports (*Flooded Pothole*, *Overflowing Garbage*, *Dark Streetlight*) to preview live categorization, priority scoring, duplicate merging, and department routing

### 3. View the Presentation Deck
Open `CivicLens_AI_Hackathon_Presentation.pptx` in Microsoft PowerPoint, LibreOffice Impress, or Google Slides.
