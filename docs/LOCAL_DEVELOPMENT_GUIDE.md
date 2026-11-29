# CareConnect Local Development Guide

## Prerequisites

- **Node.js:** v20+ or v24+ (Verified on v24.19.0)
- **npm:** v10+ or v11+ (Verified on v11.17.0)
- **Git:** Installed and available in terminal

---

## 1. Quick Start (Development Mode)

From the project root:

```bash
# 1. Install all dependencies across client, server, and shared workspaces
npm install

# 2. Build the shared TypeScript domain package
npm run build --workspace=shared

# 3. Generate the Prisma Client
npm run prisma:generate --workspace=server

# 4. Start both Server (port 5000) and Client (port 5173) concurrently
npm run dev:all
```

Once running:
- **Frontend Web UI:** [http://localhost:5173](http://localhost:5173)
- **Backend REST API:** [http://localhost:5000/api](http://localhost:5000/api)
- **API Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 2. Running Individual Workspaces

If you prefer running services in separate terminal tabs:

**Terminal 1 (Backend API):**
```bash
npm run dev:server
```

**Terminal 2 (Frontend Client):**
```bash
npm run dev:client
```

---

## 3. Running Automated Test Suites

```bash
# Run all tests across the entire repository:
npm run test

# Run frontend tests only (Vitest + React Testing Library):
npm run test --workspace=client

# Run backend API tests only (Vitest + Supertest):
npm run test --workspace=server
```

---

## 4. Default Demonstration Accounts

The system is pre-seeded with three demonstration accounts:

| Role | Email Address | Password | Permissions |
|---|---|---|---|
| **Administrator** | `admin@careconnect.health` | `AdminPassword123!` | Full control, facility verification, disease rule authoring |
| **Doctor** | `doctor@careconnect.health` | `DoctorPassword123!` | Directory listing, consultation viewing |
| **Patient** | `user@example.com` | `UserPassword123!` | Symptom assessment history, health profile, facility saving |
