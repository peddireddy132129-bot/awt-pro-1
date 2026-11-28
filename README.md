# FreshBite — Food Menu & Ordering App

A full-stack **Food Menu & Table Ordering** web application built for **01CE1412 – Advance Web Technology (Practical 13)**.

## Tech Stack
- **Frontend:** React 19 + Vite (deployed on **Vercel**)
- **Backend:** Node.js + Express + Mongoose + JWT + Compression (deployed on **Render**)
- **Database:** **MongoDB Atlas**

## Project Structure
```text
awt-pro-1/
├── backend/
│   ├── config/          # Environment validation & MongoDB Atlas connection
│   ├── data/            # Auto-seed sample menu dishes on first startup
│   ├── middleware/      # JWT authentication helpers
│   ├── models/          # Mongoose schemas (User, MenuItem, Order)
│   ├── routes/          # /api/auth, /api/menu, /api/orders
│   ├── .env.example     # Backend environment template
│   └── server.js        # Express entry point with gzip & CORS
├── frontend/
│   ├── src/
│   │   ├── api/         # Fetch API client with JWT token handling
│   │   ├── components/  # Lazy-loaded views & modals
│   │   └── config/      # Vite environment config (VITE_API_URL)
│   ├── .env.example     # Frontend environment template
│   ├── vercel.json      # SPA fallback routing for Vercel
│   └── vite.config.js   # Manual chunking & bundle optimization
├── render.yaml          # Render Blueprint for backend deployment
└── README.md
```

## Practical 13 Highlights
1. **Bundle Size Optimization**
   - Route/view-level code splitting via `React.lazy()` and `<Suspense>` (`AuthView`, `OverviewView`, `MenuView`, `OrdersView`, `EnvInfoView`, `AddDishModal`).
   - Vite `manualChunks` separating `vendor-react` and `vendor-icons`.
   - Zero heavy chart libraries (lightweight inline SVG donut chart) + `compression` gzip middleware on Express.
2. **Environment Management**
   - Backend validates `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`, and `NODE_ENV` via `backend/config/env.js`.
   - Frontend reads `VITE_API_URL` and `VITE_APP_NAME` via `frontend/src/config/env.js`.

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
# Add your MongoDB Atlas URI in .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Deployment Guide

### Step 1: MongoDB Atlas
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow Network Access (`0.0.0.0/0` for Render).
3. Copy your `mongodb+srv://...` connection string.

### Step 2: Render (Backend)
1. Create a **New Web Service** on Render connected to this GitHub repository.
2. Set **Root Directory** to `backend`.
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your MongoDB Atlas connection string>`
   - `JWT_SECRET` = `<long random secret>`
   - `CLIENT_URL` = `https://<your-vercel-app>.vercel.app`

### Step 3: Vercel (Frontend)
1. Import this GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variables:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
   - `VITE_APP_NAME` = `FreshBite`
4. Deploy!
