
import React, { useState, useEffect } from 'react';
import { generateAdviceBatch } from '../services/geminiService';

interface Advice {
  id: string;
  text: string;
  category: string;
  icon: string;
}

const AdviceFeed: React.FC = () => {
  const [adviceList, setAdviceList] = useState<Advice[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAdvice = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const batch = await generateAdviceBatch();
      setAdviceList(prev => [...prev, ...batch]);
    } catch (error) {
      console.error("Failed to fetch advice", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvice();
  }, []);

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h3 className="text-3xl font-black bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent uppercase tracking-tighter">
            Поток Мудрости 💡
          </h3>
          <p className="text-slate-400 text-sm mt-1 font-medium">Бесконечные инсайты для твоего успеха и уверенности.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {adviceList.map((advice, index) => (
          <div 
            key={advice.id} 
            className="group relative bg-slate-800/40 border border-slate-700/50 rounded-[2rem] p-8 hover:bg-slate-800/60 transition-all duration-500 hover:border-amber-500/30 hover:shadow-[0_20px_40px_rgba(245,158,11,0.05)] animate-in fade-in slide-in-from-bottom-4"
            style={{ animationDelay: `${(index % 4) * 0.1}s` }}
          >
            <div className="flex justify-between items-start mb-6">
              <span className="w-12 h-12 flex items-center justify-center bg-slate-900 rounded-2xl text-2xl shadow-inner group-hover:scale-110 transition-transform">
                {advice.icon}
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                {advice.category}
              </span>
            </div>
            <p className="text-lg font-bold text-slate-100 leading-relaxed mb-4">
              "{advice.text}"
            </p>
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <span className="text-8xl font-black italic">Advice</span>
            </div>
          </div>
        ))}

        {loading && Array(4).fill(0).map((_, i) => (
          <div key={i} className="bg-slate-800/20 border border-slate-700/30 h-48 rounded-[2rem] animate-pulse"></div>
        ))}
      </div>

      <div className="flex justify-center pb-12">
        <button 
          onClick={fetchAdvice}
          disabled={loading}
          className="group px-10 py-5 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black rounded-3xl shadow-2xl shadow-amber-900/20 transition-all active:scale-[0.98] uppercase tracking-widest text-sm flex items-center gap-3 disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              Больше Мудрости
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AdviceFeed;
