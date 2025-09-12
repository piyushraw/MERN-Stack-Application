import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientView from './pages/PatientView';
import PatientDashboard from './pages/PatientDashboard';
import UploadForm from './pages/UploadForm';
import AdminDashboard from './pages/AdminDashboard';
import ReviewSubmission from './pages/ReviewSubmission';

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/patient" element={<PatientDashboard />} />
        <Route path="/patient/upload" element={<UploadForm />} />
        <Route path="/patient/view/:id" element={<PatientView />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/review/:id" element={<ReviewSubmission />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<AppRoutes />);
