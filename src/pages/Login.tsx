import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Sprout, Lock, Mail, Loader2 } from 'lucide-react';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-brand-950 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden">
        <div className="bg-brand-900 p-10 text-center text-white relative">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-600 to-transparent opacity-20" />
          <div className="relative z-10">
            <div className="bg-white/10 w-20 h-20 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 backdrop-blur-md border border-white/20 shadow-xl shadow-black/20">
              <Sprout size={40} className="text-brand-300" strokeWidth={2.5} />
            </div>
            <h1 className="text-3xl font-black tracking-tighter leading-none mb-2">AgriPortal</h1>
            <p className="text-brand-300 text-xs font-black uppercase tracking-[0.2em]">SKIT Department of CSE</p>
          </div>
        </div>
        
        <form onSubmit={handleLogin} className="p-10 space-y-8 bg-white">
          {error && (
            <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl text-xs font-black uppercase tracking-widest border border-rose-100 animate-shake">
              {error}
            </div>
          )}
          
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-brand-600 transition-colors" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-500/10 transition-all font-bold text-slate-700 placeholder:text-slate-300 outline-none"
                  placeholder="farmer@skit.ac.in"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-brand-600 transition-colors" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-500/10 transition-all font-bold text-slate-700 placeholder:text-slate-300 outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="group relative w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-[1.5rem] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-slate-200 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-brand-600 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <span className="relative z-10 flex items-center justify-center gap-2 uppercase tracking-[0.2em] text-xs">
              {loading ? <Loader2 className="animate-spin" size={18} /> : 'Access Portal'}
            </span>
          </button>
          
          <div className="text-center">
            <button type="button" className="text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-brand-600 transition-colors">
              Reset Security Access
            </button>
          </div>
        </form>
      </div>
      
      <p className="mt-10 text-brand-700/40 text-[10px] font-black uppercase tracking-[0.4em]">
        Secured by SKIT-Agri Initiative
      </p>
    </div>
  );
};

export default Login;
