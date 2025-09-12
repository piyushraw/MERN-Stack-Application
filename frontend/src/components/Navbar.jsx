import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ title }) {
  const nav = useNavigate();
  const onLogout = () => {
    localStorage.removeItem('token');
    nav('/login');
  };
  return (
    <div className="bg-white shadow-sm">
      <div className="container flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          <div className="text-xl font-bold text-indigo-600">TeethReports</div>
          <div className="text-sm text-slate-500">{title}</div>
        </div>
        <div>
          <button className="small-btn" onClick={() => nav(-1)}>Back</button>
          <button className="ml-3 small-btn" onClick={onLogout}>Logout</button>
        </div>
      </div>
    </div>
  );
}
