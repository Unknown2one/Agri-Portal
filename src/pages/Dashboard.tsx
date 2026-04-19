import React from 'react';
import { motion } from 'framer-motion';
import { 
  Map, Leaf, Droplets, Thermometer, Wind, 
  TrendingUp, ChevronRight, Zap, LineChart as ChartIcon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useRealtimeLogs } from '../hooks/useRealtimeLogs';
import { useGovtData } from '../hooks/useGovtData';
import { useLanguage } from '../context/LanguageContext';
import DataEntryForm from '../components/DataEntryForm';
import HealthMap from '../components/HealthMap';
import { cn } from '../utils/helpers';
import { toast } from 'sonner';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer
} from 'recharts';

const Dashboard = () => {
  const navigate = useNavigate();
  const { stats } = useRealtimeLogs();
  const { mandiPrices, weather, soil, loading: govtLoading } = useGovtData();
  const { t } = useLanguage();

  // Mock historical data for trend visualization (to be replaced by actual DB logs)
  const soilTrendData = [
    { name: 'Mon', moisture: 22, temp: 28 },
    { name: 'Tue', moisture: 24, temp: 30 },
    { name: 'Wed', moisture: 21, temp: 32 },
    { name: 'Thu', moisture: 28, temp: 29 },
    { name: 'Fri', moisture: 25, temp: 27 },
    { name: 'Sat', moisture: 23, temp: 31 },
    { name: 'Sun', moisture: soil?.moisture || 24, temp: soil?.surface_temp || 32 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-12">
      {/* Hero Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{t('welcome')}</p>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter leading-none">
            Grow <span className="text-brand-600 italic">Smarter</span>.
          </h2>
        </motion.div>
        
        <div className="flex -space-x-3 overflow-hidden">
           {[1,2,3,4].map(i => (
             <div key={i} className="inline-block h-10 w-10 rounded-full ring-4 ring-[#FAFAFA] bg-slate-200 border border-white" />
           ))}
           <div className="flex items-center justify-center h-10 w-10 rounded-full ring-4 ring-[#FAFAFA] bg-brand-600 text-white text-[10px] font-black border border-white">
             +12
           </div>
           <div className="ml-6 flex flex-col justify-center">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Farmers</p>
             <p className="text-xs font-bold text-slate-900">Live monitoring now</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile 
          icon={<Droplets />} 
          label={t('soil_moisture')} 
          value={soil?.moisture ? `${soil.moisture}%` : stats.moisture !== '--' ? stats.moisture : 'Fetching...'} 
          color="emerald" 
          delay={0} 
          badge="Scientific Live"
        />
        <StatTile 
          icon={<Thermometer />} 
          label="Surface Temp" 
          value={soil?.surface_temp ? `${soil.surface_temp}°C` : stats.temp !== '--' ? stats.temp : 'Fetching...'} 
          color="orange" 
          delay={0.1} 
          badge="Scientific Live"
        />
        <StatTile icon={<Leaf />} label={t('crop_health')} value={t('healthy')} color="sky" delay={0.2} />
        <StatTile icon={<Wind />} label={t('humidity')} value={weather?.humidity ? `${weather.humidity}%` : stats.humidity} color="indigo" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Visual Analytics */}
        <div className="lg:col-span-8 space-y-8">
          <SectionCard 
            title="Soil Health Trend" 
            icon={<ChartIcon />} 
            badge="7-Day History"
          >
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={soilTrendData}>
                  <defs>
                    <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 10, fontWeight: 'bold'}} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Area type="monotone" dataKey="moisture" stroke="#22C55E" strokeWidth={3} fillOpacity={1} fill="url(#colorMoisture)" />
                  <Area type="monotone" dataKey="temp" stroke="#F97316" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-brand-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Moisture %</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temp °C</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard 
            title={t('visual_map')} 
            icon={<Map />} 
            badge="SKIT Campus"
            onClick={() => navigate('/map')}
          >
            <HealthMap />
          </SectionCard>
          
          <DataEntryForm />
        </div>

        <aside className="lg:col-span-4 space-y-6">
           {/* Mandi Insights Section - Already upgraded in previous turn, keep it pan-India */}
           <div className="premium-card p-8 border-none bg-brand-50 shadow-brand-100/50">
              <h4 className="text-[10px] font-black text-brand-600 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                <TrendingUp size={14} /> {t('mandi_insights')}
              </h4>
              <div className="space-y-6 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                {govtLoading ? (
                  <div className="space-y-4">
                    {[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-white rounded-2xl animate-pulse" />)}
                  </div>
                ) : mandiPrices.length > 0 ? (
                  mandiPrices.map((item, i) => (
                    <div key={i} className="flex justify-between items-center group cursor-default">
                      <div>
                        <p className="text-[10px] text-brand-600 font-black uppercase tracking-widest mb-0.5">{item.state}</p>
                        <p className="text-sm font-black text-slate-800 tracking-tight group-hover:text-brand-700 transition-colors uppercase">{item.market || item.market_name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.commodity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-brand-800 leading-none">₹{item.modal_price}</p>
                        <p className="text-[9px] text-brand-600/50 font-black uppercase">quintal</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 italic py-4 text-center">No price data available.</p>
                )}
              </div>
           </div>

           <div className="premium-card p-8 bg-slate-900 text-white inner-glow relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10">
                <Zap className="text-brand-400 mb-6" size={32} />
                <h4 className="text-lg font-black mb-3 leading-tight tracking-tight">AI Advisor</h4>
                <p className="text-slate-400 text-sm font-medium leading-relaxed mb-8">
                  {soil?.moisture < 20 
                    ? "Alert: Critical moisture levels detected via satellite. Schedule irrigation within 6 hours."
                    : "Conditions stable. Satellite monitoring indicates optimal growth phase for cereal crops."}
                </p>
                <button 
                  onClick={() => toast.success("Detailed AI report generated.")}
                  className="w-full bg-white text-slate-900 font-black py-4 rounded-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-widest"
                >
                  View Details <ChevronRight size={16} />
                </button>
              </div>
           </div>
        </aside>
      </div>
    </div>
  );
};

const StatTile = ({ icon, label, value, color, delay, badge }: any) => {
  const themes: any = {
    emerald: "from-emerald-50 to-white text-emerald-600 shadow-emerald-100/50",
    orange: "from-orange-50 to-white text-orange-600 shadow-orange-100/50",
    sky: "from-sky-50 to-white text-sky-600 shadow-sky-100/50",
    indigo: "from-indigo-50 to-white text-indigo-600 shadow-indigo-100/50"
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className={cn("premium-card p-8 bg-gradient-to-br border-none shadow-xl", themes[color])}
    >
      <div className="flex justify-between items-start mb-8">
        <div className="bg-white/50 backdrop-blur-sm w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm">
          {React.cloneElement(icon as React.ReactElement<any>, { size: 24, strokeWidth: 2.5 })}
        </div>
        {badge && (
          <span className="text-[8px] font-black uppercase tracking-widest bg-brand-900 text-white px-2 py-1 rounded-md">
            {badge}
          </span>
        )}
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">{label}</p>
      <p className="text-3xl font-black tracking-tighter text-slate-900">{value}</p>
    </motion.div>
  );
};

const SectionCard = ({ title, icon, badge, children, onClick }: any) => (
  <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-slate-100 relative group">
    <div className="flex justify-between items-center mb-8">
      <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-900">
        <div className="bg-slate-100 p-2 rounded-xl text-slate-600">
          {React.cloneElement(icon as React.ReactElement<any>, { size: 20 })}
        </div>
        {title}
      </h2>
      <div className="flex items-center gap-3">
        {badge && (
          <span className="text-[10px] font-black tracking-widest bg-slate-900 text-white px-3 py-1 rounded-full uppercase">
            {badge}
          </span>
        )}
        {onClick && (
          <button 
            onClick={onClick}
            className="p-2 hover:bg-slate-50 rounded-xl transition-all text-slate-300 hover:text-brand-600"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>
    </div>
    {children}
  </div>
);

export default Dashboard;
