
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface SettingsProps {
  profile: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onLogout: () => void;
}

const avatars = ['👤', '🦁', '🦉', '🦊', '🦾', '💎', '🔥', '🌊'];
const archetypes = [
  { id: 'explorer', name: 'Искатель', icon: '🗺️' },
  { id: 'diplomat', name: 'Дипломат', icon: '🤝' },
  { id: 'stoic', name: 'Стоик', icon: '🗿' },
];

const Settings: React.FC<SettingsProps> = ({ profile, onUpdateProfile, onLogout }) => {
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [archetype, setArchetype] = useState(profile.archetype);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onUpdateProfile({ name, avatar, archetype });
      setIsSaving(false);
    }, 800);
  };

  const handleResetProgress = () => {
    if (window.confirm("Вы уверены, что хотите сбросить весь прогресс? Это действие необратимо.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-3xl">
      <div className="mb-8">
        <h3 className="text-2xl font-bold">Настройки Аккаунта ⚙️</h3>
        <p className="text-slate-400 text-sm mt-1">Персонализация твоего игрового опыта.</p>
      </div>

      <div className="space-y-6">
        {/* Profile Section */}
        <section className="bg-slate-800/40 border border-slate-700 rounded-3xl p-6 md:p-8">
          <h4 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6">Профиль персонажа</h4>
          
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Имя в системе</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-5 py-3 text-white focus:border-violet-500 transition-all outline-none"
                />
              </div>

              <div className="space-y-4">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Тип личности (Путь)</label>
                <div className="grid grid-cols-3 gap-2">
                  {archetypes.map((arch) => (
                    <button
                      key={arch.id}
                      onClick={() => setArchetype(arch.id)}
                      className={`py-3 rounded-xl border-2 text-xs font-bold transition-all ${
                        archetype === arch.id 
                          ? 'border-violet-500 bg-violet-500/10 text-white' 
                          : 'border-slate-800 text-slate-500 hover:border-slate-700'
                      }`}
                    >
                      <span className="block text-lg mb-1">{arch.icon}</span>
                      {arch.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Аватар героя</label>
              <div className="flex flex-wrap gap-3">
                {avatars.map((a) => (
                  <button
                    key={a}
                    onClick={() => setAvatar(a)}
                    className={`w-12 h-12 flex items-center justify-center text-xl rounded-xl transition-all border-2 ${
                      avatar === a 
                        ? 'bg-violet-600 border-violet-400 shadow-lg scale-110' 
                        : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full md:w-auto px-10 py-4 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-2xl shadow-xl shadow-violet-900/20 transition-all active:scale-95 uppercase tracking-widest text-sm"
            >
              {isSaving ? 'Сохранение...' : 'Применить изменения'}
            </button>
          </div>
        </section>

        {/* Simple Status Data */}
        <section className="bg-slate-800/40 border border-slate-700 rounded-3xl p-6 md:p-8">
          <h4 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4">Данные аккаунта</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/50">
              <span className="text-xs text-slate-400 font-bold uppercase">Уровень доступа</span>
              <span className="text-sm font-mono text-violet-300">Player Lvl {profile.level}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-xs text-slate-400 font-bold uppercase">Статус профиля</span>
              <span className="text-sm text-emerald-400 font-bold uppercase tracking-wider">Активен</span>
            </div>
          </div>
        </section>

        {/* Critical Actions */}
        <section className="bg-rose-950/20 border border-rose-900/30 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div>
            <h4 className="text-sm font-black text-rose-400 uppercase tracking-widest">Опасная зона</h4>
            <p className="text-xs text-rose-500/70 mt-1">Действия по управлению сессией и данными.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button 
              onClick={onLogout}
              className="flex-1 md:flex-none px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs uppercase tracking-wider transition-all"
            >
              Выйти из профиля
            </button>
            <button 
              onClick={handleResetProgress}
              className="flex-1 md:flex-none px-6 py-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white border border-rose-500/30 font-bold rounded-xl text-xs uppercase tracking-wider transition-all"
            >
              Удалить всё
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
