
import React from 'react';
import { Achievement } from '../types';

interface InventoryProps {
  achievements: Achievement[];
}

const Inventory: React.FC<InventoryProps> = ({ achievements }) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mb-8">
        <h3 className="text-2xl font-bold">Мой Инвентарь 🏆</h3>
        <p className="text-slate-400 text-sm mt-1">Доказательства твоей настойчивости и роста.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {achievements.map((item) => (
          <div 
            key={item.id} 
            className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 flex flex-col items-center text-center transition-all hover:scale-105 hover:border-amber-500/30 group"
          >
            <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-4xl mb-4 shadow-inner group-hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              {item.icon}
            </div>
            <h4 className="text-lg font-black text-slate-100 mb-1">{item.title}</h4>
            <p className="text-xs text-slate-500 mb-3">{item.description}</p>
            <div className="mt-auto pt-2 border-t border-slate-700 w-full">
               <span className="text-[10px] font-mono text-slate-600">Разблокировано: {new Date(item.unlockedAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Inventory;
