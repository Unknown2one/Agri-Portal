import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { 
  Map, Leaf, LogOut, BookOpen, 
  LayoutDashboard, Database, TrendingUp, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSync } from '../hooks/useSync';
import { useLanguage } from '../context/LanguageContext';
import { useProfile } from '../hooks/useProfile';
import { supabase } from '../services/supabase';
import { cn } from '../utils/helpers';
import { Toaster, toast } from 'sonner';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isOnline } = useSync();
  const { t, language, setLanguage } = useLanguage();
  const { profile } = useProfile();
  const [showGuide, setShowGuide] = useState(false);

  const handleLogout = () => supabase.auth.signOut();

  const isAdmin = profile?.role === 'admin' || profile?.role === 'officer';

  return (
    <div className="min-h-screen selection:bg-brand-100 selection:text-brand-900 bg-[#FAFAFA]">
      <Toaster position="top-right" richColors />
      
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-24 hidden lg:flex flex-col items-center py-8 bg-white border-r border-slate-100 z-[1002]">
        <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center shadow-xl shadow-brand-100 mb-12 cursor-pointer hover:scale-105 transition-all" onClick={() => navigate('/')}>
          <Leaf className="text-white w-6 h-6" />
        </div>
        
        <div className="flex flex-col gap-8 flex-1">
          <SidebarIcon 
            icon={<LayoutDashboard />} 
            active={location.pathname === '/'} 
            onClick={() => navigate('/')}
            tooltip="Dashboard"
          />
          <SidebarIcon 
            icon={<Map />} 
            active={location.pathname === '/map'} 
            onClick={() => navigate('/map')}
            tooltip="Visual Health Map"
          />
          <SidebarIcon 
            icon={<Database />} 
            active={location.pathname === '/logs'} 
            onClick={() => navigate('/logs')}
            tooltip="Data Logs"
          />
          <SidebarIcon 
            icon={<TrendingUp />} 
            active={location.pathname === '/market'} 
            onClick={() => navigate('/market')}
            tooltip="Mandi Market"
          />
          {isAdmin && (
            <SidebarIcon 
              icon={<ShieldCheck />} 
              active={location.pathname === '/admin'} 
              onClick={() => navigate('/admin')}
              tooltip="Admin Panel"
              admin
            />
          )}
        </div>

        <button onClick={handleLogout} className="w-12 h-12 rounded-2xl flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all group relative">
          <LogOut size={20} />
          <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap z-[1003]">
            Sign Out
          </div>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-24 min-h-screen flex flex-col">
        <header className="sticky top-0 z-[1001] glass-morphism px-6 md:px-12 py-5 flex justify-between items-center">
          <div className="flex flex-col">
             <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-0.5">
               {isOnline ? 'System Live' : 'Offline Cache Active'}
             </h2>
             <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
               {t('dashboard_title')} <div className={cn("w-2 h-2 rounded-full", isOnline ? "bg-brand-500 animate-pulse" : "bg-rose-500")} />
             </h1>
          </div>

          <div className="flex items-center gap-3">
             <button 
                onClick={() => {
                  setLanguage(language === 'en' ? 'hi' : 'en');
                  toast.success(`Language changed to ${language === 'en' ? 'Hindi' : 'English'}`);
                }}
                className="px-4 py-2 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-white hover:shadow-md transition-all hidden sm:block"
              >
                {language === 'en' ? 'हिन्दी' : 'English'}
              </button>
              <button 
                onClick={() => setShowGuide(true)}
                className="w-10 h-10 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center hover:bg-brand-100 transition-all border border-brand-100"
              >
                <BookOpen size={18} />
              </button>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>

        <footer className="mt-auto border-t border-slate-50 py-8 px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
             <div className="flex items-center gap-3 opacity-40 hover:opacity-100 transition-opacity duration-700">
                <Leaf className="text-slate-400" size={20} />
                <span className="font-bold text-sm tracking-tight text-slate-600">AgriPortal v2.5</span>
             </div>
             
             {/* API Pulse Status */}
             <div className="flex flex-wrap justify-center gap-4">
                <ApiStatus label="Supabase" online={isOnline} />
                <ApiStatus label="Mandi API" online={isOnline} />
                <ApiStatus label="Satellite (SAR)" online={isOnline} />
                <ApiStatus label="Weather" online={isOnline} />
             </div>

             <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] opacity-40">
               SKIT CSE • Jaipur 2026
             </p>
          </div>
        </footer>
      </div>

      {/* Handbook Modal */}
      <AnimatePresence>
        {showGuide && (
           <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowGuide(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 40 }}
                className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl p-10 md:p-16 overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 via-emerald-500 to-sky-400" />
                
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-10 flex items-center gap-4 leading-none">
                  User <span className="text-brand-600">Handbook</span>
                </h2>

                <div className="space-y-10 custom-scrollbar max-h-[50vh] overflow-y-auto pr-6">
                  <GuideCard i="01" t="Precision Mapping" d="Our Visual Health Map uses real-time GIS telemetry to color-code your fields. Keep an eye on red zones for urgent moisture needs." />
                  <GuideCard i="02" t="Hybrid Inputs" d="Seamlessly switch between precision manual entry and voice-activated logging. Every entry is audit-trailed for transparency." />
                  <GuideCard i="03" t="Zero Latency Sync" d="Farm with confidence in no-signal zones. Our offline architecture ensures zero data loss, syncing instantly when back on the grid." />
                  <GuideCard i="04" t="Market Intelligence" d="Access the pulse of Rajasthan's mandis. We aggregate data.gov.in records to give you the most accurate commodity pricing." />
                </div>

                <button 
                  onClick={() => setShowGuide(false)}
                  className="mt-12 w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-black transition-all shadow-2xl shadow-slate-300 uppercase tracking-[0.2em] text-xs"
                >
                  Confirm & Enter
                </button>
              </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SidebarIcon = ({ icon, active, onClick, tooltip, admin }: any) => (
  <div 
    onClick={onClick}
    className={cn(
      "w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer group relative",
      active 
        ? (admin ? "bg-amber-50 text-amber-600 shadow-md border border-amber-100" : "bg-brand-50 text-brand-600 shadow-md border border-brand-100") 
        : "text-slate-300 hover:text-slate-600 hover:bg-slate-50"
    )}
  >
    {React.cloneElement(icon, { size: 22 })}
    {active && <div className={cn("absolute left-0 w-1 h-6 rounded-r-full -ml-6", admin ? "bg-amber-600" : "bg-brand-600")} />}
    
    {/* Tooltip */}
    <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap z-[1003]">
      {tooltip}
    </div>
  </div>
);

const ApiStatus = ({ label, online }: { label: string, online: boolean }) => (
  <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-slate-50 shadow-sm">
    <div className={cn("w-1.5 h-1.5 rounded-full", online ? "bg-brand-500 animate-pulse" : "bg-rose-400")} />
    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
  </div>
);

const GuideCard = ({ i, t, d }: any) => (
  <div className="flex gap-6 group">
    <span className="text-3xl font-black text-slate-100 group-hover:text-brand-100 transition-colors leading-none">{i}</span>
    <div className="space-y-1">
      <h4 className="text-lg font-bold text-slate-900 tracking-tight">{t}</h4>
      <p className="text-slate-500 text-sm font-medium leading-relaxed">{d}</p>
    </div>
  </div>
);

export default Layout;
