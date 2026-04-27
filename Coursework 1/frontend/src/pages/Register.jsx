import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/auth/register', { name, email, password, role });
      alert('Registration successful. Please verify your email.');
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-slate-700">
        <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Create Account</h2>
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input 
              type="text" 
              className="w-full p-2 bg-slate-700 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
              value={name} onChange={(e) => setName(e.target.value)} required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">University Email</label>
            <input 
              type="email" 
              className="w-full p-2 bg-slate-700 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
              value={email} onChange={(e) => setEmail(e.target.value)} required 
              placeholder="e.g. user@westminster.ac.uk"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input 
              type="password" 
              className="w-full p-2 bg-slate-700 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
              value={password} onChange={(e) => setPassword(e.target.value)} required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select 
              className="w-full p-2 bg-slate-700 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
              value={role} onChange={(e) => setRole(e.target.value)}
            >
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
            </select>
          </div>
          <button type="submit" className="w-full py-2 bg-purple-600 hover:bg-purple-700 rounded font-semibold transition-colors">
            Register
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-400">
          Already have an account? <a href="/" className="text-purple-400 hover:underline">Login</a>
        </p>
      </div>
    </div>
  );
};

export default Register;
