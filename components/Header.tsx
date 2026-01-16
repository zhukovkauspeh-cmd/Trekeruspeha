
import React from 'react';
import { UserProfile } from '../types';

interface HeaderProps {
  profile: UserProfile;
}

const Header: React.FC<HeaderProps> = ({ profile }) => {
  const xpToNextLevel = profile.level * 500;
  const progressPercent = (profile.xp / xpToNextLevel) * 100;

  const getArchetypeLabel = (arch: string) => {
    switch(arch) {
      case 'explorer': return 'Искатель';
      case 'diplomat': return 'Дипломат';
      case 'stoic': return 'Стоик';
      default: return '';
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-violet-600/20 border-2 border-violet-500 rounded-2xl flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(124,58,237,0.2)]">
            {profile.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">Герой {getArchetypeLabel(profile.archetype)}</p>
              <span className="px-2 py-0.5 bg-violet-600 rounded text-[10px] font-mono tracking-tighter text-white font-bold">
                Lvl {profile.level}
              </span>
            </div>
            <h2 className="text-3xl font-black text-white leading-tight">
              {profile.name}
            </h2>
          </div>
        </div>
        
        <div className="flex gap-6 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
          <div className="text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Побед</p>
            <p className="text-xl font-black text-violet-400">{profile.questsCompleted}</p>
          </div>
          <div className="w-px h-10 bg-slate-800 self-center"></div>
          <div className="text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Мудрость</p>
            <p className="text-xl font-black text-emerald-400">{profile.failuresAnalyzed}</p>
          </div>
          <div className="w-px h-10 bg-slate-800 self-center"></div>
          <div className="text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Серия</p>
            <p className="text-xl font-black text-amber-400">🔥 {profile.streak}</p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex justify-between items-end mb-2">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Опыт персонажа</span>
          <span className="text-[10px] font-mono font-bold text-slate-500">
            {profile.xp} / {xpToNextLevel} XP
          </span>
        </div>
        <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          <div 
            className="h-full bg-gradient-to-r from-violet-600 via-indigo-500 to-emerald-400 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(124,58,237,0.3)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default Header;
