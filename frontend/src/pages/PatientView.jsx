// frontend/src/pages/PatientView.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API from '../services/api';

export default function PatientView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await API.get(`/submissions/${id}`);
        if (!mounted) return;
        setSubmission(res.data);
      } catch (err) {
        console.error('Error fetching submission', err);
        setError(err?.response?.data?.error || 'Failed to load submission');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [id]);

  if (loading) return (
    <div>
      <Navbar title="Submission" />
      <div className="container mt-8">Loading...</div>
    </div>
  );

  if (error) return (
    <div>
      <Navbar title="Submission" />
      <div className="container mt-8 text-red-600">{error}</div>
    </div>
  );

  if (!submission) return (
    <div>
      <Navbar title="Submission" />
      <div className="container mt-8">No submission found.</div>
    </div>
  );

  const baseUrl = API.defaults.baseURL.replace('/api','');

  return (
    <div>
      <Navbar title="My Submission" />
      <div className="container mt-8">
        <div className="card max-w-3xl mx-auto">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-semibold">{submission.name || 'Patient'}</h2>
              <div className="text-sm text-slate-500">ID: {submission.patientUniqueId || 'N/A'}</div>
            </div>
            <div className="text-sm text-slate-600">
              Status: <span className="font-medium">{submission.status}</span>
              <div className="text-xs text-slate-400">Submitted: {new Date(submission.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          {/* Submitted images gallery */}
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Submitted Images</h4>
            {submission.imagePaths && submission.imagePaths.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {submission.imagePaths.map((p, idx) => (
                  <img
                    key={idx}
                    src={`${baseUrl}/uploads/images/${p}`}
                    alt={`submitted-${idx}`}
                    className="w-full rounded object-cover border"
                  />
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-500">No original images available</div>
            )}
          </div>

          {/* Message / Notes */}
          <div className="mb-4">
            <h4 className="font-semibold">Message / Notes</h4>
            <div className="text-sm text-slate-700 mt-1">{submission.message || '—'}</div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex gap-3">
            {submission.reportUrl ? (
              <a className="btn" href={`${baseUrl}${submission.reportUrl}`} target="_blank" rel="noreferrer">Download Report</a>
            ) : (
              <button className="small-btn" disabled>Report not ready</button>
            )}

            <button className="small-btn" onClick={() => nav(-1)}>Back</button>
          </div>
        </div>
      </div>
    </div>
  );
}
