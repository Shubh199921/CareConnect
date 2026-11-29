# CareConnect Administrator Setup & Evaluation Guide

This guide describes how to access, evaluate, and test the administrative management and clinical governance features of CareConnect.

---

## 1. Accessing the Admin Control Panel

1. Start the application locally or navigate to the deployed URL:
   - Local: `http://localhost:5173/admin`
2. If unauthenticated, the system displays the **Restricted Access Screen**.
3. You can either log in manually using the default academic evaluation credentials:
   - **Email:** `admin@careconnect.health`
   - **Password:** `AdminPassword123!`
4. Or click the one-click **"Sign In as Administrator"** button provided on the restricted screen during academic exhibition mode.

---

## 2. Administrator Capabilities & Modules

### 2.1 KPI Dashboard
- Displays live counts of registered users, triage sessions performed, verified medical facilities, and active clinical disease rules.

### 2.2 Healthcare Facility Moderation
- **Viewing Facility Records:** Review all hospitals, clinics, pharmacies, and diagnostic laboratories in the database.
- **Verification Workflow:** Facilities with "Pending" status can be verified with one click via the **"Verify Listing"** action. This stamps the record with `isVerified: true` and records the current verification date.
- **Adding Facilities:** Click **"Add Healthcare Facility"** to register a new verified facility complete with name, category, city, address, operating hours, and verified medical services.

### 2.3 Clinical Rule Governance
- View all documented conditions in the rule matrix, including their correlation symptoms, recognized etiology, warning signs, and official public-health references (WHO, MoHFW, ICMR).

---

## 3. Security & Access Boundary Tests

- Attempting to access `/api/admin/*` endpoints with an ordinary `PATIENT` token or without an `Authorization` header will strictly return `403 Forbidden` or `401 Unauthorized`.
- These security controls have been validated via automated integration tests in `server/src/test/security.test.ts`.
