# OralVis HealthCare MERN Application (Local)

## Prereqs
- Node 18+
- MongoDB running locally
- npm or yarn

## Backend
cd backend
cp .env.example .env   # edit values if needed
npm install
npm run dev

Server runs at http://localhost:4000

## Frontend
cd frontend
npm install
npm run dev

Client runs at http://localhost:5173

## Usage
- Sign up as patient or admin (Login page).
- Patient: Upload submission (photo + details).
- Admin: Go to admin dashboard, review submissions, annotate and generate PDF.

Notes:
- Uploaded images and generated PDFs stored in backend/uploads/.
- Puppeteer may require extra dependencies on some Linux hosts (libnss, libatk, etc.). Use --no-sandbox flags in server.js route (already included).
