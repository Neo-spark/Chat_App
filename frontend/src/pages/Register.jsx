import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../api/axios';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('/auth/register', { name, email, password });
      // If successful, navigate to login
      navigate('/login');
    } catch (err) {
      console.error("Registration failed:", err);
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="flex h-screen bg-[#f0f2f5] justify-center items-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-[#00a884] mb-6">Create Account</h2>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleRegister} className="flex flex-col space-y-4">
          <input 
            type="text" 
            placeholder="Full Name" 
            className="p-3 border border-gray-300 rounded focus:outline-none focus:border-[#00a884]"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input 
            type="email" 
            placeholder="Email" 
            className="p-3 border border-gray-300 rounded focus:outline-none focus:border-[#00a884]"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="p-3 border border-gray-300 rounded focus:outline-none focus:border-[#00a884]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="bg-[#00a884] text-white p-3 rounded font-bold hover:bg-[#008f6f] transition">
            Register
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-[#00a884] font-semibold">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
