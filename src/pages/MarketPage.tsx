import { useState, useEffect } from 'react';
import { TrendingUp, Search, Globe, MapPin, Loader2, ArrowRight } from 'lucide-react';
import { useGovtData } from '../hooks/useGovtData';
import { fetchMandiPrices } from '../services/govt';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const statesOfIndia = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli", "Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const MarketPage = () => {
  const { mandiPrices: initialPrices, loading: initialLoading } = useGovtData();
  const [prices, setPrices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCommodity, setSelectedCommodity] = useState('');

  useEffect(() => {
    if (initialPrices) setPrices(initialPrices);
  }, [initialPrices]);

  const handleApplyFilters = async () => {
    setLoading(true);
    try {
      const data = await fetchMandiPrices(selectedCommodity, selectedState);
      setPrices(data);
      toast.success(`Found ${data.length} markets.`);
    } catch (e) {
      toast.error("Fetch failed.");
    } finally {
      setLoading(false);
    }
  };

  const filteredDisplay = prices.filter(item => 
    item.market?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.commodity?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-5xl font-black tracking-tighter text-slate-900 leading-none">
          Mandi <span className="text-brand-600 italic">Live</span>
        </h1>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">National Commodity Intelligence</p>
      </div>

      {/* FIXED FILTER BAR */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-900 p-6 rounded-[2.5rem] shadow-2xl shadow-brand-100">
        <div className="md:col-span-4 relative group">
          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
          <select 
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white focus:ring-4 focus:ring-brand-500/20 transition-all outline-none appearance-none cursor-pointer"
          >
            <option value="" className="bg-slate-900">All India</option>
            {statesOfIndia.map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
          </select>
        </div>

        <div className="md:col-span-5 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search crop..." 
            value={selectedCommodity}
            onChange={(e) => setSelectedCommodity(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white focus:ring-4 focus:ring-brand-500/20 transition-all outline-none"
          />
        </div>

        <button 
          onClick={handleApplyFilters}
          disabled={loading}
          className="md:col-span-3 bg-brand-500 hover:bg-brand-400 text-brand-950 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] shadow-xl shadow-brand-500/20"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <>Update Feed <ArrowRight size={16} /></>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text" 
                placeholder="Filter results..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-xl text-xs font-bold outline-none shadow-sm"
              />
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {initialLoading || loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-44 bg-slate-50 rounded-[2rem] animate-pulse" />
                ))
              ) : filteredDisplay.length > 0 ? (
                filteredDisplay.map((item, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i} 
                    className="premium-card p-8 group"
                  >
                    <div className="flex justify-between items-start mb-6">
                       <div className="space-y-1">
                          <p className="text-[9px] font-black text-brand-600 uppercase tracking-[0.2em]">{item.state}</p>
                          <h3 className="text-lg font-black text-slate-900 group-hover:text-brand-700 transition-colors uppercase leading-tight">{item.market || item.market_name}</h3>
                          <div className="flex items-center gap-2 text-slate-400">
                             <MapPin size={12} />
                             <span className="text-[9px] font-bold uppercase">{item.district}</span>
                          </div>
                       </div>
                       <div className="bg-slate-50 p-3 rounded-xl text-slate-300 group-hover:text-brand-500 group-hover:bg-brand-50 transition-all">
                          <TrendingUp size={20} />
                       </div>
                    </div>
                    <div className="flex justify-between items-end pt-6 border-t border-slate-50">
                       <div>
                          <p className="text-[10px] font-black text-slate-300 uppercase mb-1">{item.commodity}</p>
                          <p className="text-3xl font-black text-slate-900 leading-none">₹{item.modal_price}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[9px] font-black text-slate-400 uppercase opacity-40">Per Quintal</p>
                       </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-20 text-center text-slate-300 font-bold uppercase tracking-widest italic border-2 border-dashed border-slate-100 rounded-[3rem]">
                  No markets found.
                </div>
              )}
          </div>
        </div>

        <aside className="lg:col-span-4">
           <div className="premium-card p-10 bg-brand-900 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
              <h3 className="text-2xl font-black mb-4 tracking-tighter">Market Pulse</h3>
              <p className="text-brand-200 text-sm leading-relaxed mb-10">
                Daily arrivals and pricing indices for <b>{selectedState || 'All India'}</b>. 
              </p>
              <button className="w-full bg-white text-brand-900 font-black py-4 rounded-xl hover:bg-brand-50 transition-all uppercase tracking-widest text-[10px]">
                Export Detailed CSV
              </button>
           </div>
        </aside>
      </div>
    </div>
  );
};

export default MarketPage;
