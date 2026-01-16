
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface RegistrationProps {
  onRegister: (profile: Partial<UserProfile>) => void;
}

const avatars = ['👤', '🦁', '🦉', '🦊', '🦾', '💎', '🔥', '🌊'];
const archetypes = [
  { id: 'explorer', name: 'Искатель', desc: 'Фокус на новых местах и приключениях.', icon: '🗺️' },
  { id: 'diplomat', name: 'Дипломат', desc: 'Мастер переговоров и социального влияния.', icon: '🤝' },
  { id: 'stoic', name: 'Стоик', desc: 'Непоколебимая уверенность и внутренний покой.', icon: '🗿' },
];

const Registration: React.FC<RegistrationProps> = ({ onRegister }) => {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('👤');
  const [archetype, setArchetype] = useState('explorer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Пожалуйста, введите имя');
      return;
    }

    setLoading(true);

    // Имитация процесса входа/создания
    setTimeout(() => {
      if (mode === 'login') {
        const savedProfile = localStorage.getItem('user_profile');
        if (savedProfile) {
          const profileData = JSON.parse(savedProfile);
          // В упрощенном режиме просто проверяем совпадение имени (или просто входим, если данные есть)
          if (profileData.name.toLowerCase() === name.toLowerCase()) {
            onRegister(profileData);
          } else {
            setError('Персонаж с таким именем не найден на этом устройстве');
            setLoading(false);
          }
        } else {
          setError('Данные не найдены. Пожалуйста, создайте нового героя.');
          setLoading(false);
        }
      } else {
        // Регистрация нового пользователя
        onRegister({
          name,
          avatar,
          archetype,
          isRegistered: true,
          level: 1,
          xp: 0,
          questsCompleted: 0,
          failuresAnalyzed: 0,
          streak: 1
        });
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#0f172a] flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-8 md:p-12 shadow-[0_0_50px_rgba(124,58,237,0.1)] animate-in zoom-in duration-500">
        
        {/* Toggle Mode */}
        <div className="flex bg-slate-800/50 p-1 rounded-2xl mb-10 w-full max-w-xs mx-auto">
          <button 
            onClick={() => { setMode('signup'); setError(''); }}
            className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${mode === 'signup' ? 'bg-violet-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Создать Героя
          </button>
          <button 
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${mode === 'login' ? 'bg-violet-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Вход
          </button>
        </div>

        <div className="text-center mb-10">
          <h2 className="text-4xl font-black bg-gradient-to-r from-violet-400 to-indigo-500 bg-clip-text text-transparent mb-3 uppercase tracking-tighter">
            {mode === 'signup' ? 'Новое Приключение' : 'Возвращение Героя'}
          </h2>
          <p className="text-slate-400 font-medium">
            {mode === 'signup' ? 'Твой путь к уверенности начинается здесь.' : 'Продолжи свою прокачку.'}
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold p-4 rounded-xl mb-6 text-center animate-in shake duration-300">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Name Input */}
          <div className="relative group">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">Имя персонажа</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Введите ваше имя..."
              className="w-full bg-slate-800/50 border-2 border-slate-700 rounded-2xl px-6 py-4 text-lg font-bold text-white focus:outline-none focus:border-violet-500 transition-all placeholder:text-slate-600"
            />
          </div>

          {mode === 'signup' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              {/* Avatar Selection */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 text-center">Выберите аватар</label>
                <div className="flex flex-wrap justify-center gap-3">
                  {avatars.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setAvatar(a)}
                      className={`w-14 h-14 flex items-center justify-center text-2xl rounded-2xl transition-all border-2 ${
                        avatar === a 
                          ? 'bg-violet-600 border-violet-400 shadow-[0_0_15px_rgba(124,58,237,0.4)] scale-110' 
                          : 'bg-slate-800 border-slate-700 hover:border-slate-500 text-slate-400'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Archetype Selection */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Выберите путь развития</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {archetypes.map((arch) => (
                    <button
                      key={arch.id}
                      type="button"
                      onClick={() => setArchetype(arch.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        archetype === arch.id
                          ? 'bg-violet-600/10 border-violet-500 shadow-lg'
                          : 'bg-slate-800/30 border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <span className="text-2xl mb-2 block">{arch.icon}</span>
                      <h4 className="font-bold text-white text-xs mb-1">{arch.name}</h4>
                      <p className="text-[9px] text-slate-400 leading-tight">{arch.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-black rounded-2xl shadow-[0_10px_30px_rgba(124,58,237,0.3)] transition-all active:scale-[0.98] uppercase tracking-widest flex items-center justify-center gap-3"
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              mode === 'signup' ? 'Создать персонажа' : 'Войти в игру'
            )}
          </button>
        </form>
      </div>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default Registration;
