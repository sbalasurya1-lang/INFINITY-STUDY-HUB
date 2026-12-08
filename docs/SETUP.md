# Infinity Study Hub — Deployment & Setup Guide

## Requirements
- Node.js 20+
- Modern Web Browser (Chrome, Safari, Firefox, Edge)

## Environment Variables
The application reads configuration from environment variables (or `.env` in local development):

- `GEMINI_API_KEY`: Google Gemini API Key. Used for AI mentoring, grounded academic queries, and voice synthesis.
- `PORT`: (Default: `3000`) Server port.
- `DATA_STORE_PATH`: (Optional) Custom file path for JSON persistence (defaults to `./data/app-store.json`).
- `RESEND_API_KEY`: (Optional) For live parent email OTP delivery. If omitted, demo OTP mode is active with direct PIN verification.

## Scripts
- `npm run dev`: Runs the full-stack Vite + Express application using `tsx server.ts`.
- `npm run build`: Type-checks with `tsc --noEmit`, builds client bundle with Vite, and builds server with esbuild.
- `npm start`: Starts production Node server (`node dist/server.cjs`).
- `npm run lint`: Performs strict TypeScript verification across all components.
