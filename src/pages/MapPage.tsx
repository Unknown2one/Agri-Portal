import React from 'react';
import { Compass, Layers, Maximize } from 'lucide-react';
import HealthMap from '../components/HealthMap';
import { motion } from 'framer-motion';
import { cn } from '../utils/helpers';

const MapPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Visual Health <span className="text-brand-600">GIS</span></h1>
          <p className="text-slate-500 font-medium">Real-time spatial monitoring of SKIT Campus fields.</p>
        </div>
        <div className="flex gap-2">
          <MapTool icon={<Compass />} label="Coordinates" />
          <MapTool icon={<Layers />} label="Layers" />
          <MapTool icon={<Maximize />} label="Fullscreen" />
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="premium-card p-4 h-[70vh] relative overflow-hidden"
      >
        <HealthMap />
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatusCard title="Active Fields" value="12" desc="Currently monitored" color="brand" />
        <StatusCard title="Critical Zones" value="02" desc="Need immediate irrigation" color="rose" />
        <StatusCard title="Last Scan" value="14m ago" desc="Satellite sync complete" color="slate" />
      </div>
    </div>
  );
};

const MapTool = ({ icon, label }: any) => (
  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
    {React.cloneElement(icon as React.ReactElement<any>, { size: 14 })}
    {label}
  </button>
);

const StatusCard = ({ title, value, desc, color }: any) => {
  const themes: any = {
    brand: "bg-brand-50 text-brand-600 border-brand-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
    slate: "bg-slate-50 text-slate-600 border-slate-100"
  };
  return (
    <div className={cn("premium-card p-8 border", themes[color])}>
      <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{title}</p>
      <h3 className="text-3xl font-black text-slate-900 mb-2">{value}</h3>
      <p className="text-xs font-bold text-slate-500">{desc}</p>
    </div>
  );
};

export default MapPage;
