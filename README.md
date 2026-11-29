# CareConnect: Smart Symptom-Based Healthcare Assistance & Facility Recommendation System

[![Project Status: Complete](https://img.shields.io/badge/Project_Status-Production_Ready-emerald.svg)](DEVELOPMENT_PROGRESS.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/Frontend-React_18_%2B_Vite-cyan.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38bdf8.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Backend-Node.js_%2B_Express-green.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_%2B_Prisma-indigo.svg)](https://www.prisma.io/)
[![Leaflet](https://img.shields.io/badge/Maps-Leaflet_%2B_OpenStreetMap-orange.svg)](https://leafletjs.com/)
[![Tests](https://img.shields.io/badge/Tests-27%2F27_Passed-brightgreen.svg)](docs/DEVELOPMENT_PROGRESS.md)

---

## 1. Project Identity & Academic Context

- **Academic Project Title:** *"To Study and Develop a Smart Symptom-Based Healthcare Assistance and Medical Facility Recommendation System"*
- **Working Product Name:** **CareConnect** *(Configurable branding)*
- **Target Geography:** India (configured with National Emergency **112**, Ambulance **108**, and Indian healthcare infrastructure)
- **Primary Purpose:** A centralized digital healthcare assistance platform providing preliminary, non-diagnostic symptom triage, verified health awareness resources, and interactive map-driven medical facility discovery.

> [!IMPORTANT]
> **Mandatory Medical Disclaimer:** CareConnect is an educational and preliminary triage system. It does **not** provide definitive clinical diagnoses, calculate drug dosages, or prescribe medications. In any life-threatening emergency, users are instructed to dial **112 / 108** immediately.

---

## 2. Core Features

### 🩺 1. Guided Multi-Step Symptom Checker
- **Step 1 (Patient Profile):** Age validation, gender selection, pre-existing conditions (Diabetes, Hypertension, Asthma, Heart disease), known allergies, and current medications.
- **Step 2 (Symptom Selection):** Real-time symptom search across 8 anatomical body regions (`Head`, `Throat & Neck`, `Chest`, `Abdomen`, `Limbs`, `Skin`, `Whole Body`).
- **Step 3 (Severity & Duration):** Per-symptom severity grading (`Mild`, `Moderate`, `Severe`), duration in days, and progression trend (`Improving`, `Stable`, `Worsening`).
- **Step 4 (Review & Consent):** Summary inspection and explicit non-diagnostic acknowledgment.

### 🚨 2. Emergency Red-Flag Safety Engine
- Immediate detection of critical indicators:
  - Severe / crushing chest pain radiating to left arm or jaw
  - Acute respiratory distress / gasping at rest
  - FAST stroke symptoms (sudden unilateral weakness, facial droop, slurred speech)
  - Hemoptysis (coughing up frank blood)
  - High fever with neck rigidity and altered consciousness
  - Sudden agonizing abdominal pain with board-like rigidity
- Automated escalation triggering high-priority emergency alerts, suppressing standard self-care, and providing direct one-click `tel:112` and `tel:108` calling buttons.

### 🗺️ 3. Map-Driven Facility Finder (Leaflet & OpenStreetMap)
- Interactive map rendering hospitals, clinics, 24/7 pharmacies, and diagnostic laboratories.
- Custom SVG marker pins categorized by medical type.
- User GPS geolocation detection with polite permission handling and fallback.
- Real-time spherical distance calculation (Haversine formula).
- Quick Indian city focus selectors: **Pune**, **Mumbai**, **Delhi NCR**, **Bengaluru**.
- One-click driving directions via Google Maps / OpenStreetMap.

### 📄 4. Clinical Report Generation & PDF Export
- Structured report breaking down reported symptoms, matched health explanations with correlation percentages, general care precautions, warning signs to monitor, and recommended specialist disciplines.
- Client-side vector PDF generation using `jspdf` and `html2canvas`.
- Permanent saving to personal user health records for authenticated users.

### 📚 5. Health Awareness Hub & Disease Catalog
- Peer-reviewed medical articles with official citations (MoHFW India, WHO, ICMR, NCDC).
- Categorized by Seasonal, Infectious, General Health, Preventive Care, and First Aid Protocols.
- Comprehensive disease profiles detailing causes, symptoms, risk factors, prevention, red flags, and care measures.

### 🛡️ 6. Role-Based Admin Control Panel
- Protected portal for users with `ADMIN` role.
- Live KPI analytics (Users, Assessments, Facilities, Diseases).
- Facility verification queue: Inspect community-submitted facilities and approve with one click.
- Add and author verified healthcare facilities and medical conditions.

---

## 3. System Architecture

```
                       ┌────────────────────────────────────────────────────────┐
                       │                     CLIENT (Vite)                      │
                       │ React 18+ • TypeScript • Tailwind CSS • Lucide Icons   │
                       │ Leaflet / OSM • Recharts • jsPDF (Report Generation)   │
                       └───────────────────────────┬────────────────────────────┘
                                                   │ HTTPS / REST API
                                                   ▼
                       ┌────────────────────────────────────────────────────────┐
                       │                   SERVER (Node.js)                     │
                       │ Express • TypeScript • Zod Validation • Helmet & CORS  │
                       │ Rate Limiting • JWT Auth (httpOnly) • Audit Logging    │
                       └─────────────┬────────────────────────────┬─────────────┘
                                     │                            │
             ┌───────────────────────┴────────┐          ┌────────┴─────────────────────┐
             ▼                                ▼          ▼                              ▼
 ┌─────────────────────────┐     ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
 │    Assessment Engine    │     │  Facility Finder │  │  Prisma ORM & DB │  │ OpenStreetMap /  │
 │  • Rule Matrix (v1.0)   │     │  • Overpass API  │  │  PostgreSQL      │  │ Nominatim API    │
 │  • Red-Flag Safety Unit │     │  • Verified DB   │  │  (Neon / Local)  │  │ (Geocoding/OSM)  │
 └─────────────────────────┘     └──────────────────┘  └──────────────────┘  └──────────────────┘
```

---

## 4. Quick Start (Local Development)

### Prerequisites
- Node.js v20+ or v24+ (Tested on v24.19.0)
- npm v10+ or v11+ (Tested on v11.17.0)

### 1. Install & Build Shared Package
```bash
# Clone or navigate to project directory
cd "project Avishkar"

# Install all workspace dependencies
npm install

# Build shared types package
npm run build --workspace=shared

# Generate Prisma Client
npm run prisma:generate --workspace=server
```

### 2. Run Application
```bash
# Start Client and Server concurrently
npm run dev:all
```

- **Frontend Client:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000/api](http://localhost:5000/api)
- **Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 5. Automated Test Results

The repository features comprehensive automated unit and integration tests across both the client and server:

```
=== SERVER TEST SUITE (Vitest + Supertest) ===
 ✓ src/test/facilities.test.ts  (4 tests)
 ✓ src/test/assessment.test.ts  (2 tests)
 ✓ src/test/security.test.ts    (6 tests)
 ✓ src/test/auth.test.ts        (6 tests)
 Test Files: 4 passed | Tests: 18 passed (18)

=== CLIENT TEST SUITE (Vitest + Testing Library) ===
 ✓ src/test/Alert.test.tsx          (2 tests)
 ✓ src/test/Button.test.tsx         (4 tests)
 ✓ src/test/SymptomChecker.test.tsx (3 tests)
 Test Files: 3 passed | Tests: 9 passed (9)

==============================================
 TOTAL AUTOMATED TESTS: 27 / 27 PASSED (100%)
==============================================
```

Run tests at any time using:
```bash
npm run test
```

---

## 6. Demonstration Credentials

| Role | Email Address | Password | Capabilities |
|---|---|---|---|
| **Administrator** | `admin@careconnect.health` | `AdminPassword123!` | Facility verification, disease rule authoring, platform statistics |
| **Doctor** | `doctor@careconnect.health` | `DoctorPassword123!` | Directory listing, consultation viewing |
| **Patient** | `user@example.com` | `UserPassword123!` | Symptom assessment history, health profile, facility saving |

---

## 7. Documentation Index

- [System Architecture Specification](docs/ARCHITECTURE.md)
- [Database Schema & ER Diagram](docs/DATABASE_SCHEMA.md)
- [Clinical Assessment Engine Specification](docs/CLINICAL_ASSESSMENT_ENGINE.md)
- [Production Deployment Guide (Neon, Render, Vercel)](docs/DEPLOYMENT_GUIDE.md)
- [Local Development Guide](docs/LOCAL_DEVELOPMENT_GUIDE.md)
- [REST API Specification](docs/API_DOCUMENTATION.md)
- [Administrator Setup Guide](docs/ADMIN_SETUP_GUIDE.md)
- [Development Progress Log](DEVELOPMENT_PROGRESS.md)
