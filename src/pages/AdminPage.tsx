import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, LandPlot, Activity, MoreVertical, Plus, X, Loader2 } from 'lucide-react';
import { supabase } from '../services/supabase';
import { supabaseAdmin } from '../services/supabaseAdmin';
import { cn } from '../utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const AdminPage = () => {
  const [stats, setStats] = useState({ users: 0, farms: 0, logs: 0 });
  const [profiles, setProfiles] = useState<any[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Form State
  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'farmer'
  });

  const fetchData = async () => {
    const [u, f, l, p] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('farms').select('*', { count: 'exact', head: true }),
      supabase.from('logs').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false })
    ]);
    setStats({
      users: u.count || 0,
      farms: f.count || 0,
      logs: l.count || 0
    });
    setProfiles(p.data || []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const serviceKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
    
    if (!serviceKey) {
      toast.error("VITE_SUPABASE_SERVICE_ROLE_KEY missing in .env. Cannot create user.");
      return;
    }

    setIsCreating(true);
    try {
      // 1. Create Auth User via Admin API
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: newUser.email,
        password: newUser.password,
        email_confirm: true
      });

      if (authError) throw authError;

      // 2. Create Public Profile
      if (authData.user) {
        const { error: profileError } = await supabaseAdmin
          .from('profiles')
          .insert({
            id: authData.user.id,
            full_name: newUser.fullName,
            role: newUser.role
          });

        if (profileError) throw profileError;
      }

      toast.success("User created successfully!");
      setShowCreateModal(false);
      setNewUser({ fullName: '', email: '', password: '', role: 'farmer' });
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to create user.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-amber-600 mb-2">
            <ShieldCheck size={16} strokeWidth={3} />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Restricted Access</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Command <span className="text-amber-600">Center</span></h1>
          <p className="text-slate-500 font-medium">Global system health and user management.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200"
          >
            <Plus size={16} />
            Create Account
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <AdminTile icon={<Users />} label="Total Users" value={stats.users.toString()} color="amber" />
        <AdminTile icon={<LandPlot />} label="Registered Farms" value={stats.farms.toString()} color="brand" />
        <AdminTile icon={<Activity />} label="System Events" value={stats.logs.toString()} color="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="premium-card overflow-hidden">
             <div className="p-8 border-b border-slate-50 flex justify-between items-center">
               <h3 className="text-xl font-black text-slate-900 tracking-tight">Active Profiles</h3>
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{profiles.length} Accounts Found</span>
             </div>
             <div className="p-8 space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar">
               {profiles.map((p) => (
                 <UserRow key={p.id} name={p.full_name || 'Unnamed User'} role={p.role} email={p.email || 'No Email Linked'} />
               ))}
             </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="premium-card p-8 bg-slate-900 text-white inner-glow">
            <h3 className="text-sm font-black uppercase tracking-widest text-amber-500 mb-6">Database Health</h3>
            <div className="space-y-4">
              <HealthItem label="Postgres Connectivity" status="Stable" />
              <HealthItem label="Realtime Channel" status="Active" />
              <HealthItem label="API Throughput" status="Optimal" />
            </div>
            <button className="w-full mt-10 py-4 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
              Run Diagnostics
            </button>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => !isCreating && setShowCreateModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl p-10 overflow-hidden"
            >
              <button 
                onClick={() => setShowCreateModal(false)}
                className="absolute top-8 right-8 text-slate-300 hover:text-slate-900 transition-colors"
              >
                <X size={24} />
              </button>

              <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-8 leading-none">
                Create <span className="text-amber-600">Account</span>
              </h2>

              <form onSubmit={handleCreateUser} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                  <input 
                    required
                    type="text"
                    value={newUser.fullName}
                    onChange={(e) => setNewUser({...newUser, fullName: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-slate-700 outline-none"
                    placeholder="e.g. Arjun Sharma"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                  <input 
                    required
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-slate-700 outline-none"
                    placeholder="farmer@skit.ac.in"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
                  <input 
                    required
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-slate-700 outline-none"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">System Role</label>
                  <select 
                    value={newUser.role}
                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-slate-700 outline-none appearance-none"
                  >
                    <option value="farmer">Farmer (Field Data Access)</option>
                    <option value="manager">Manager (Fleet/Field Overview)</option>
                    <option value="officer">Officer (Analytics & Reporting)</option>
                    <option value="admin">Admin (Full System Access)</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  disabled={isCreating}
                  className="w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                >
                  {isCreating ? <Loader2 className="animate-spin" size={18} /> : 'Initialize Account'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminTile = ({ icon, label, value, color }: any) => (
  <div className="premium-card p-8 bg-white overflow-hidden relative group">
    <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 opacity-5", 
      color === 'amber' ? 'bg-amber-600' : color === 'brand' ? 'bg-brand-600' : 'bg-rose-600'
    )} />
    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border transition-transform group-hover:scale-110",
      color === 'amber' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
      color === 'brand' ? 'bg-brand-50 text-brand-600 border-brand-100' : 
      'bg-rose-50 text-rose-600 border-rose-100'
    )}>
      {React.cloneElement(icon, { size: 22 })}
    </div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-4xl font-black text-slate-900 tracking-tighter">{value}</p>
  </div>
);

const UserRow = ({ name, role, email }: any) => (
  <div className="flex justify-between items-center group">
    <div className="flex items-center gap-4">
      <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xs">
        {name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
      </div>
      <div>
        <p className="text-sm font-black text-slate-900 group-hover:text-amber-600 transition-colors">{name}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{email}</p>
      </div>
    </div>
    <div className="flex items-center gap-4">
       <span className={cn("text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg", 
         role === 'admin' || role === 'officer' ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-400")}>
         {role}
       </span>
       <button className="text-slate-200 hover:text-slate-400 transition-colors"><MoreVertical size={16} /></button>
    </div>
  </div>
);

const HealthItem = ({ label, status }: any) => (
  <div className="flex justify-between items-center">
    <span className="text-xs font-medium text-slate-400">{label}</span>
    <span className="text-xs font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
      <div className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  </div>
);

export default AdminPage;
