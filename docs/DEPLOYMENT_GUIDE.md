# CareConnect Production Deployment Guide

This guide provides step-by-step instructions for deploying CareConnect to production using **Neon PostgreSQL** (Managed Database), **Render** (Backend API), and **Vercel** (Frontend Web Application).

---

## 1. Managed Database Setup (Neon PostgreSQL)

1. **Sign Up:** Go to [neon.tech](https://neon.tech) and create a free account (no credit card required).
2. **Create Project:**
   - Project Name: `careconnect-prod`
   - Region: `Asia Pacific (Singapore)` or closest to India.
   - Database Name: `careconnect_db`
3. **Copy Connection String:**
   - In your Neon project dashboard, copy the PostgreSQL connection string.
   - It will look like:
     ```
     postgresql://username:password@ep-cool-snowflake-123456.ap-southeast-1.aws.neon.tech/careconnect_db?sslmode=require
     ```
4. **Push Schema & Run Seeds:**
   From your local terminal, apply the database schema to your Neon database:
   ```bash
   # In project root:
   $env:DATABASE_URL="your-neon-connection-string"
   npm run prisma:push --workspace=server
   npm run prisma:seed --workspace=server
   ```

---

## 2. Backend Deployment (Render.com)

1. **Create Web Service:**
   - Log into [render.com](https://render.com) and click **New > Web Service**.
   - Connect your GitHub repository (`project-avishkar` or `CareConnect`).
2. **Service Configuration:**
   - **Name:** `careconnect-api`
   - **Environment:** `Node`
   - **Branch:** `main`
   - **Root Directory:** Leave empty (root)
   - **Build Command:**
     ```bash
     npm install && npm run build --workspace=shared && npm run build --workspace=server
     ```
   - **Start Command:**
     ```bash
     npm run start --workspace=server
     ```
   - **Instance Type:** Free
3. **Environment Variables on Render:**
   Under **Environment Variables**, add:
   - `NODE_ENV`: `production`
   - `PORT`: `10000`
   - `DATABASE_URL`: *(Your Neon PostgreSQL connection string)*
   - `JWT_SECRET`: *(A random 32+ character string)*
   - `JWT_EXPIRES_IN`: `7d`
   - `CLIENT_URL`: *(Your Vercel frontend URL, e.g. `https://careconnect-web.vercel.app`)*
   - `EMERGENCY_NATIONAL`: `112`
   - `EMERGENCY_AMBULANCE`: `108`
4. **Deploy & Verify:**
   - Click **Create Web Service**.
   - Once deployed, test the health check:
     `https://careconnect-api.onrender.com/api/health`
   - You should see `{"status":"healthy","platform":"CareConnect API","version":"1.0.0"}`.

---

## 3. Frontend Deployment (Vercel)

1. **Import Project:**
   - Log into [vercel.com](https://vercel.com) and click **Add New > Project**.
   - Select your CareConnect GitHub repository.
2. **Project Settings:**
   - **Framework Preset:** `Vite`
   - **Root Directory:** Leave as `.` *(repository root, so npm workspaces resolve `@careconnect/shared`)*
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build --workspace=shared && npm run build --workspace=client`
   - **Output Directory:** `client/dist`
3. **Environment Variables on Vercel:**
   - `VITE_API_URL`: *(Your live Render backend URL, e.g. `https://careconnect-api.onrender.com/api`)*
4. **Deploy:**
   - Click **Deploy**.
   - Your frontend will be live at `https://careconnect-web.vercel.app`.

---

## 4. Post-Deployment Verification Checklist

- [ ] Open the live Vercel URL in your browser.
- [ ] Verify that the homepage renders with the Deep Teal branding and emergency advisory bar.
- [ ] Navigate to **Symptom Checker** and complete a full 4-step assessment.
- [ ] Click **Download PDF Report** on the results page to verify vector PDF generation.
- [ ] Navigate to **Find Healthcare** and verify that OpenStreetMap loads tiles and displays hospital pins.
- [ ] Click **Sign In**, log in with the Administrator credentials (`admin@careconnect.health` / `AdminPassword123!`), and verify that the Admin Dashboard displays live KPI counts.
