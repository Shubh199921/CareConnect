# CareConnect - Development Progress & Project Roadmap

**Project Title:** To Study and Develop a Smart Symptom-Based Healthcare Assistance and Medical Facility Recommendation System  
**Product Name:** CareConnect *(Configurable)*  
**Current Version:** v2.0 – Real Govt Medical Catalog + Prisma PostgreSQL + Live OpenStreetMap  
**Last Updated:** December 7, 2026  

---

## 1. Upgrade & Verification Tracker

| Step | Description | Status | Notes |
|---|---|---|---|
| **1** | Clean Dead Files & Expand Prisma Schema | ✅ Done | Removed unused placeholders, stray `index.js`, added `MedicineInfo`, `FirstAidProtocol`, `SavedFacility`, `resetToken`, `externalOsmId` |
| **2** | Curate & Seed Real Govt Medical Dataset | ✅ Done | 22 diseases, 38 symptoms (8 red flags), 8 public-health articles, 10 NLEM/Jan Aushadhi medicines, 6 first-aid protocols |
| **3** | Migrate Backend to Prisma & Live OSM APIs | ✅ Done | All controllers migrated to Prisma PostgreSQL + live Nominatim & Overpass OpenStreetMap service |
| **4** | Upgrade Clinical Assessment Engine | ✅ Done | Weighted `DiseaseSymptom` matrix, active NSAID/comorbidity/allergy cross-checks, NTEP TB ≥ 14 days warning |
| **5** | Upgrade Facility Finder, Doctors & Bookmarks | ✅ Done | Live All-India city/PIN/GPS search via Overpass API, NMC IMR verification link, facility bookmarking & correction reports |
| **6** | Add Medicine, First-Aid & Live API Frontend | ✅ Done | Removed `mockData.ts`; all pages fetch live from APIs; added `/care` (Medicines + First Aid + Feedback) |
| **7** | Dashboards, Multilingual UI & Analytics | ✅ Done | Live EN / हिं / म switcher, Recharts analytics, ProtectedRoute, Change/Forgot/Reset Password, Delete Account, Admin CRUD & Audit Logs |
| **8** | Tests, Security Audit & Live Deployment | ✅ Done | Full monorepo build passed; 28/28 tests passed (9 client, 19 server); pushed to GitHub |

---

## 2. Official Public-Health Data Sources Cited

- **MoHFW India** (`mohfw.gov.in`)
- **NCVBDC** (`ncvbdc.mohfw.gov.in`) – Dengue, Malaria, Chikungunya
- **NCDC India** (`ncdc.mohfw.gov.in`) – Typhoid, Cholera, Leptospirosis, Influenza
- **NTEP** (`tbcindia.mohfw.gov.in`) – Tuberculosis screening & DOTS/Nikshay Poshan
- **NVHCP** (`nvhcp.mohfw.gov.in`) – Viral Hepatitis & Jaundice
- **ICMR** (`icmr.gov.in`) – Hypertension, Type 2 Diabetes, Asthma, UTI, AMR
- **NDMA India** (`ndma.gov.in`) – Heatwave & Heat Stroke Emergency Protocols
- **NLEM / Jan Aushadhi / CDSCO** (`janaushadhi.gov.in`, `cdsco.gov.in`) – Essential Medicines Reference
- **World Health Organization (WHO)** (`who.int`) – ORS, CPR, Choking, Snakebite, Migraine, FAST Stroke
- **OpenStreetMap Overpass & Nominatim** – Live Indian Hospitals, Clinics, Pharmacies & Diagnostic Centres
