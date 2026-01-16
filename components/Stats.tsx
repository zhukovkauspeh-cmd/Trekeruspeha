
import React from 'react';
import { UserProfile, FailureLog } from '../types';

interface StatsProps {
  profile: UserProfile;
  failures: FailureLog[];
}

const Stats: React.FC<StatsProps> = ({ profile, failures }) => {
  const stats = [
    { label: 'Квестов завершено', value: profile.questsCompleted, color: 'text-violet-400' },
    { label: 'Ошибок проанализировано', value: profile.failuresAnalyzed, color: 'text-emerald-400' },
    { label: 'Текущий уровень', value: profile.level, color: 'text-blue-400' },
    { label: 'Общий XP накоплен', value: profile.xp + (profile.level - 1) * 500, color: 'text-amber-400' },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mb-8">
        <h3 className="text-2xl font-bold">Статистика Прокачки 📊</h3>
        <p className="text-slate-400 text-sm mt-1">Твой Growth Mindset в цифрах.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {stats.map((s, i) => (
          <div key={i} className="bg-slate-800/40 border border-slate-700 p-6 rounded-2xl flex justify-between items-center">
            <p className="text-sm font-bold text-slate-400 uppercase">{s.label}</p>
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-800/60 border border-slate-700 rounded-3xl p-8">
        <h4 className="text-lg font-bold mb-6 text-center">Визуализация Роста</h4>
        <div className="flex items-end justify-center gap-2 h-48 border-b border-slate-700 pb-1">
          {Array(7).fill(0).map((_, i) => (
            <div 
              key={i} 
              className="bg-violet-600/50 w-full rounded-t-lg transition-all duration-1000"
              style={{ height: `${20 + (i * 10) + (i === 6 ? (profile.xp % 100) : 0)}%` }}
            ></div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-[10px] text-slate-500 font-bold uppercase">
           <span>Начало</span>
           <span>Сегодня</span>
        </div>
        <p className="mt-6 text-center text-sm text-slate-400 italic">
          "Неважно, как медленно ты идешь, главное — не останавливаться."
        </p>
      </div>
    </div>
  );
};

export default Stats;
