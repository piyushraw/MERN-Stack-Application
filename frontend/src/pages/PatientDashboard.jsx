import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function PatientDashboard() {
  const [subs, setSubs] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    API.get('/submissions/mine')
      .then(res => setSubs(res.data))
      .catch(err => {
        console.error(err);
        // if unauthorized, navigate to login
        if (err?.response?.status === 401) nav('/login');
      });
  }, []);

  return (
    <div>
      <Navbar title="Patient Dashboard" />
      <div className="container mt-8">
        <div className="card">
          <h3 className="text-xl font-semibold mb-4">My Submissions</h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-slate-600">Upload a new submission</div>
              <button className="btn" onClick={() => nav('/patient/upload')}>New Submission</button>
            </div>

            {subs.length === 0 && (
              <div className="text-sm text-slate-500">No submissions yet.</div>
            )}

            {subs.map(s => (
              <div key={s._id} className="p-4 border rounded flex items-center gap-4">
                <img
                  src={`${API.defaults.baseURL.replace('/api','')}/uploads/images/${s.imagePath}`}
                  alt="thumb"
                  className="w-24 h-24 object-cover rounded"
                />
                <div className="flex-1">
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-sm text-slate-600">{s.patientUniqueId || ''}</div>
                  <div className="text-sm text-slate-500 mt-1">Status: {s.status}</div>
                </div>

                <div className="flex flex-col gap-2">
                  {s.reportUrl ? (
                    <a
                      className="small-btn"
                      href={`${API.defaults.baseURL.replace('/api','')}${s.reportUrl}`}
                      target="_blank"
                    >
                      Download Report
                    </a>
                  ) : (
                    <div className="text-sm text-slate-400">Report not ready</div>
                  )}
                  <button className="small-btn" onClick={() => nav(`/patient/view/${s._id}`)}>View</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
