# OralVis Healthcare – MERN Application

A full-stack MERN app for oral health screening.  
- **Patient**: registers, uploads teeth images with details, views generated reports.  
- **Admin**: reviews submissions, annotates images (rectangles, circles, arrows, freehand), and generates PDF screening reports.  

---

## Tech Stack
- **MongoDB** – Database
- **Express.js** – Backend REST API
- **React** – Frontend
- **Node.js** – Server runtime
- **Fabric.js** – Image annotation (canvas)
- **Puppeteer + EJS** – PDF report generation

---

## Project Structure

backend - Express +mongoDB backend
models - Mongoose models
routes - Express routes
controllers- Business logic 
templates - PDF EJS template
server.js - Server entrypoint

frontend- React +vite frontend
src/pages- React pages (Login , Register, Patient , Admin, Review, etc.)
src/components - shared components(Navbar, AnnotationCanvas)
src/services - API helper

README.md This file

---

## ⚙️ Backend Setup

1. Go to backend folder:
   go to Terminal
   cd backend

2. Install Dependencies
   npm install

3. .env.example file

PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/teeth_report_app
JWT_SECRET=change_this_to_a_strong_secret
CLIENT_URL=http://localhost:5173

4. start backend
 npm run dev
 Backend runs at : http://localhost:4000

## Frontend setup

1. open frontend folder
Go to Terminal
cd frontend

2. install dependencies
npm install

3. Create .env in frontend if needed :
VITE_API_URL=http://localhost:4000/api

4. start frontend(Vite dev server):
npm run dev
frontend runs at: http://localhost:5173

## User Roles and flow

## Patient
1. Register and login
2. Upload multiple images + details
3. Dashboard: view submissions & download report once ready

## Admin
1. Login using seeded credentials (e.g., kunal@gmail.com/qwerty)
2. Dashboard: see all patient submissions
3. Review: select image, annotate with shapes (rect, circle, arrow, freehand)
4. Save annotations & generate PDF report
5. Reports include annotated images, legend (red = stains, yellow = malaligned), and treatment recommendations

## Scripts:

Backend
npm run dev - start backend with nodemon
npm start - run backend normally
npm run create admin - seed default admin user

Frontend:
npm run dev - start frontend
npm run build - production build
npm run preview - preview production build

## PDF Report

1. Single-page A4 layout
2. Patient details + notes
3. Annotated images laid out horizontally with labels (Front, Upper, Lower teeth)
4. Legend:
🔴 Red box → Stains
🟡 Yellow box → Malaligned
5. Treatment recommendations:
Stains: Teeth cleaning and polishing
Malaligned: Braces or Clear Aligner

## Requirements
Node.js >= 18
MongoDB running locally or a cloud instance (e.g., Atlas)







