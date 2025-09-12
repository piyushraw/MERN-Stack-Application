import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function UploadForm() {
  const [form, setForm] = useState({ name: '', patientUniqueId: '', email: '', message: '' });
  const [files, setFiles] = useState([]);
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files || files.length === 0) return alert('Choose at least one photo');
    const fd = new FormData();
    for (let i = 0; i < files.length; i++) {
      fd.append('photos', files[i]);
    }
    fd.append('name', form.name);
    fd.append('patientUniqueId', form.patientUniqueId);
    fd.append('email', form.email);
    fd.append('message', form.message);

    try {
      const res = await API.post('/submissions', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Uploaded');
      nav('/patient');
    } catch (err) {
      alert(err?.response?.data?.error || 'Upload failed');
    }
  };

  return (
    <div>
      <Navbar title="Upload Submission" />
      <div className="container mt-8">
        <div className="card max-w-2xl mx-auto">
          <h3 className="text-lg font-semibold mb-4">New Submission</h3>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder="Full name" className="w-full border rounded px-3 py-2"/>
            <input value={form.patientUniqueId} onChange={e=>setForm({...form, patientUniqueId:e.target.value})} placeholder="Patient ID" className="w-full border rounded px-3 py-2"/>
            <input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} placeholder="Email" className="w-full border rounded px-3 py-2"/>
            <textarea value={form.message} onChange={e=>setForm({...form, message:e.target.value})} placeholder="Notes" className="w-full border rounded px-3 py-2"/>
            <div>
              <label className="text-sm text-slate-600">Photos</label>
              <input type="file" accept="image/*" multiple onChange={e=>setFiles(Array.from(e.target.files))} className="mt-1"/>
              <div className="text-sm text-slate-500 mt-2">You can upload multiple images (teeth from different angles).</div>
            </div>
            <div>
              <button className="btn" type="submit">Upload</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
