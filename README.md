# Infinity study . hub ♾️

Free AI learning hub for Class 1–12 (React 19 + Vite + Express + Gemini).

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`
3. `npm run dev`  → http://localhost:3000

## Production
`npm run build && NODE_ENV=production npm start`

> In production the OTP endpoints no longer echo codes or accept demo codes.
> Connect a real email provider in `/api/auth/send-otp` (server.ts) before launch.

## What's new
- Full-screen three.js 3D landing hero (`src/components/landing/Hero3D.tsx`)
- First-time visitors now actually see the landing page
- Working modal/panel entrance animations app-wide
