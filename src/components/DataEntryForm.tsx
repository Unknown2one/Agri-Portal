import React, { useState } from 'react';
import { db } from '../services/db';
import { useLanguage } from '../context/LanguageContext';
import { Mic, CheckCircle, Sparkles, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/helpers';
import { toast } from 'sonner';

const DataEntryForm = () => {
  const { t } = useLanguage();
  const [category, setCategory] = useState<'soil' | 'crop' | 'weather'>('soil');
  const [value, setValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleVoiceEntry = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => setValue(event.results[0][0].transcript);
    recognition.start();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic Validation
    if (value.trim().length < 2) {
      toast.error("Entry too short. Please provide more detail.");
      return;
    }

    if (category === 'soil') {
      const moistureMatch = value.match(/(\d+)%/);
      if (moistureMatch) {
        const val = parseInt(moistureMatch[1]);
        if (val < 0 || val > 100) {
          toast.error("Invalid moisture percentage (0-100%).");
          return;
        }
      }
    }

    try {
      await db.logs.add({
        farm_id: 'default-farm',
        user_id: 'default-user',
        type: 'manual',
        category,
        data: { manual_input: value },
        created_at: new Date().toISOString(),
        synced: false
      });
      setStatus('success');
      setValue('');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className="premium-card p-8 inner-glow bg-gradient-to-br from-white to-slate-50/50">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-200">
          <Wand2 className="text-white w-5 h-5" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">{t('new_entry')}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(['soil', 'crop', 'weather'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "py-3 px-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border-2",
                category === cat 
                  ? "bg-brand-900 border-brand-900 text-white shadow-xl shadow-brand-100 scale-[1.02]" 
                  : "bg-white border-slate-100 text-slate-400 hover:border-brand-200 hover:text-slate-600"
              )}
            >
              {t(`${cat}_data` as any) || t(`${cat}_note` as any) || cat}
            </button>
          ))}
        </div>

        <div className="relative group">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">
            {t('details')}
          </label>
          <div className="relative">
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-3xl border-none bg-slate-100/50 p-6 text-slate-700 placeholder:text-slate-300 focus:ring-2 focus:ring-brand-500/20 transition-all min-h-[140px] text-lg font-medium leading-relaxed"
              placeholder="Tell us what you see..."
            />
            <button
              type="button"
              onClick={handleVoiceEntry}
              className={cn(
                "absolute right-4 bottom-4 p-4 rounded-2xl transition-all shadow-lg",
                isListening 
                  ? "bg-rose-500 text-white animate-pulse shadow-rose-200" 
                  : "bg-white text-slate-400 hover:text-brand-600 hover:scale-110 shadow-slate-200 border border-slate-50"
              )}
            >
              <Mic size={22} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={!value || status === 'success'}
          className="group relative w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-[1.5rem] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-slate-200 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-brand-400 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <span className="relative z-10 flex items-center justify-center gap-2 uppercase tracking-widest text-sm">
            {status === 'success' ? <CheckCircle size={20} /> : <Sparkles size={20} />}
            {status === 'success' ? 'Saved Successfully' : t('save_entry')}
          </span>
        </button>

        <AnimatePresence>
          {status === 'success' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2 text-brand-700 font-bold text-sm bg-brand-50 py-3 rounded-2xl border border-brand-100"
            >
              <CheckCircle size={16} /> 
              Local cache updated. Auto-sync active.
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
};

export default DataEntryForm;
