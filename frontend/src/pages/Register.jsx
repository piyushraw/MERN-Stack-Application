// frontend/src/pages/Register.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      // always create a patient via public signup
      const res = await API.post('/auth/signup', { name, email, password });
      localStorage.setItem('token', res.data.token);
      nav('/patient');
    } catch (err) {
      alert(err?.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="container">
      <div className="card max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-4">Register (Patient)</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-600">Name</label>
            <input required value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm text-slate-600">Email</label>
            <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm text-slate-600">Password</label>
            <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
          </div>

          <div>
            <button className="btn w-full" type="submit">Register</button>
          </div>

          <div className="text-sm text-slate-500 mt-2">
            Already have an account? <span onClick={()=>nav('/login')} className="text-indigo-600 cursor-pointer">Login</span>
          </div>
        </form>
      </div>
    </div>
  );
}
