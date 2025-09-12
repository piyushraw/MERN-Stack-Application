// frontend/src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [subs, setSubs] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    API.get('/submissions')
      .then(res => setSubs(res.data))
      .catch(err => {
        console.error('Error fetching submissions', err);
      });
  }, []);

  return (
    <div>
      <Navbar title="Admin Dashboard" />
      <div className="container mt-8">
        <div className="card">
          <h3 className="text-xl font-semibold mb-4">Submissions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subs.map(s => (
              <div key={s._id} className="p-4 border rounded">
                <div className="flex items-center gap-4">
                  {/* Thumbnail gallery */}
                  <div className="flex gap-3">
                    {s.imagePaths && s.imagePaths.length > 0 ? (
                      s.imagePaths.slice(0, 3).map((p, i) => (
                        <img
                          key={i}
                          src={`${API.defaults.baseURL.replace('/api','')}/uploads/images/${p}`}
                          alt=""
                          className="w-16 h-16 object-cover rounded"
                        />
                      ))
                    ) : (
                      <div className="w-16 h-16 bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="font-semibold">{s.name}</div>
                    <div className="text-sm text-slate-600">{s.email}</div>
                    <div className="text-sm text-slate-500 mt-1">Status: {s.status}</div>
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    className="small-btn"
                    onClick={() => nav(`/admin/review/${s._id}`)}
                  >
                    Review
                  </button>
                  {s.reportUrl && (
                    <a
                      className="small-btn"
                      href={`${API.defaults.baseURL.replace('/api','')}${s.reportUrl}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Download PDF
                    </a>
                  )}
                </div>
              </div>
            ))}
            {subs.length === 0 && (
              <div className="text-sm text-slate-500">No submissions yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
