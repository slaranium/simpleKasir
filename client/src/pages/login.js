// client/src/pages/login.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { Lock, User, Coffee } from 'lucide-react';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Cek kalau user iseng buka halaman login padahal sudah login
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (token) {
        // Kalau sudah login, lempar sesuai role
        if (role === 'admin') router.push('/admin');
        else router.push('/');
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post('http://localhost:5001/api/login', form);
      
      // 1. SIMPAN SEMUA DATA PENTING
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('role', res.data.role); // <--- PENTING: Simpan Role
      
      // 2. REDIRECT SESUAI ROLE
      if (res.data.role === 'admin') {
          // Admin boleh ke Dashboard
          router.push('/admin');
      } else {
          // Kasir langsung ke halaman Kasir
          router.push('/');
      }

    } catch (err) {
      setError(err.response?.data?.error || "Login Gagal. Cek username/password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-8 animate-in fade-in zoom-in duration-300">
        
        <div className="text-center mb-8">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600 shadow-sm">
                <Lock size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Login System</h1>
            <p className="text-gray-500 text-sm mt-1">ScreambleStore POS</p>
        </div>

        {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center mb-6 font-semibold border border-red-200 flex items-center justify-center gap-2">
                <span>⚠️</span> {error}
            </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Username</label>
                <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white"
                        placeholder="Masukkan username"
                        value={form.username}
                        onChange={e => setForm({...form, username: e.target.value})}
                        autoFocus
                    />
                </div>
            </div>
            
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                        type="password" 
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white"
                        placeholder="Masukkan password"
                        value={form.password}
                        onChange={e => setForm({...form, password: e.target.value})}
                    />
                </div>
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-blue-200 transform active:scale-95"
            >
                {loading ? "Memproses..." : "Masuk"}
            </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-gray-100">
            <button onClick={() => router.push('/')} className="text-gray-400 text-sm hover:text-blue-600 flex items-center justify-center gap-2 mx-auto transition">
                <Coffee size={16}/> Kembali ke Kasir (Tamu)
            </button>
        </div>

      </div>
    </div>
  );
}