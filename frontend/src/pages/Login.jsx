// frontend/src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/auth/login', { email, password });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      if (user.role === 'admin') nav('/admin'); else nav('/patient');
    } catch (err) {
      const msg = err?.response?.data?.error || 'Login failed';
      alert(msg + '. If you are new, please register first.');
    }
  };

  return (
    <div className="container">
      <div className="card max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-4">Sign in</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-600">Email</label>
            <input required value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm text-slate-600">Password</label>
            <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
          </div>

          <div>
            <button className="btn w-full" type="submit">Login</button>
          </div>

          <div className="text-sm text-slate-500 mt-2">
            Don’t have an account? <span onClick={()=>nav('/register')} className="text-indigo-600 cursor-pointer">Register</span>
          </div>
        </form>
      </div>
    </div>
  );
}
