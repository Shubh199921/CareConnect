# CareConnect System Architecture Documentation

## 1. System Overview

**CareConnect** is an integrated, non-diagnostic digital healthcare guidance and facility recommendation web application developed for academic evaluation and real-world utility in India.

The platform provides:
1. **Interactive Triage & Symptom Checker:** Multi-step clinical assessment evaluated against documented evidence matrices.
2. **Emergency Safeguards:** High-priority red-flag detection triggering immediate emergency contact and location guidance.
3. **Medical Facility Finder:** Map-driven, filterable discovery of verified hospitals, clinics, pharmacies, and diagnostic laboratories.
4. **Health Knowledge Hub & Doctor Directory:** Curated, referenced health awareness articles and verified specialist listings.
5. **Patient Health Dashboard:** Assessment records, trends, and downloadable PDF health summaries.
6. **Administrator Control Portal:** Content verification, facility moderation, and assessment rule version control.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    User["👤 General User / Patient"]
    Admin["🛡️ System Administrator"]

    subgraph ClientLayer["Frontend Client (React + Vite + Tailwind + Leaflet)"]
        Landing["Public Website & Health Library"]
        SympChecker["Multi-Step Symptom Checker"]
        MapFinder["Facility & Doctor Finder (Leaflet OSM)"]
        UserDash["User Dashboard (My Health + PDF Export)"]
        AdminDash["Admin Control Panel"]
    end

    subgraph APILayer["Backend REST API (Node.js + Express + TypeScript)"]
        AuthMiddleware["JWT & RBAC Middleware"]
        RateLimiter["Rate Limiting & Security (Helmet)"]
        TriageEngine["Clinical Assessment & Triage Engine"]
        FacilityEngine["Facility Geolocation & Overpass Adapter"]
        ContentEngine["Disease & Health Article Service"]
    end

    subgraph DataLayer["Persistence & External Services"]
        PostgresDB[("Managed PostgreSQL Database (Neon)")]
        OSMAPI["OpenStreetMap & Nominatim Geocoding"]
        OverpassAPI["Overpass Healthcare POI API"]
    end

    User --> Landing & SympChecker & MapFinder & UserDash
    Admin --> AdminDash

    ClientLayer --> RateLimiter --> AuthMiddleware
    AuthMiddleware --> TriageEngine & FacilityEngine & ContentEngine

    TriageEngine --> PostgresDB
    FacilityEngine --> PostgresDB & OverpassAPI & OSMAPI
    ContentEngine --> PostgresDB
```

---

## 3. Layer Breakdown

### 3.1 Frontend (`/client`)
- **Framework:** React 18 with Vite for high-speed builds and optimized HMR.
- **Styling:** Tailwind CSS using custom medical color tokens (`brand-700` Deep Teal, `mint-500` Soft Mint, `medical-600` Medical Blue).
- **Icons & Visuals:** Lucide React for consistent healthcare iconography.
- **Mapping:** Leaflet & React-Leaflet with OpenStreetMap tiles (zero vendor lock-in).
- **State & Data Fetching:** Clean React hooks pattern, centralized API client with automatic token attachment.
- **Reporting:** Client-side vector PDF generation using `jspdf` and `html2canvas`.

### 3.2 Shared Type Contracts (`/shared`)
- Type-safe domain models shared directly between client and server.
- Prevents drift in validation schemas, API contracts, triage levels, and facility models.

### 3.3 Backend (`/server`)
- **Runtime:** Node.js 20+ with Express in TypeScript.
- **Security:**
  - `helmet` for HTTP headers.
  - `cors` with configured origins.
  - `express-rate-limit` to prevent brute force on authentication and assessment endpoints.
  - `bcryptjs` for secure password hashing (12 salt rounds).
  - `jsonwebtoken` for stateless, signed authentication tokens with role verification.
- **Validation:** `zod` for request payload validation before handler execution.
- **Database Access:** Prisma ORM for type-safe queries, migration tracking, and relational integrity.

---

## 4. Security & Privacy Guarantees

1. **Non-Diagnostic Medical Disclaimer:**
   Every assessment output carries a prominent, legally unambiguous disclaimer stating that findings are informational and do not constitute a medical diagnosis or prescription.
2. **Data Minimization:**
   Users can complete assessments with minimal inputs (age and symptoms). Personal identifiers are kept separate from assessment records.
3. **No Unaudited External AI Transmission:**
   Assessment calculations are performed entirely on the internal, deterministic rule matrix. Patient inputs are never sent to external third-party generative AI endpoints without explicit user consent.
4. **Audit Logs:**
   All administrative changes (modifying disease definitions, altering assessment rules, updating facility verification statuses) are recorded in an immutable `AuditLog` table.
