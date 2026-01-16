
import React, { useState, useMemo } from 'react';
import { Quest, Difficulty, QuestType } from '../types';
import { generateDailyQuests, validateReflection } from '../services/geminiService';

interface QuestBoardProps {
  quests: Quest[];
  setQuests: (quests: Quest[]) => void;
  onComplete: (id: string) => void;
  userName: string;
}

const QuestBoard: React.FC<QuestBoardProps> = ({ quests, setQuests, onComplete, userName }) => {
  const [loading, setLoading] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [activeInteraction, setActiveInteraction] = useState<{ 
    quest: Quest, 
    reflection: string, 
    feedback: string, 
    validating: boolean,
    approved: boolean | null 
  } | null>(null);

  const handleRefreshQuests = async () => {
    setLoading(true);
    try {
      const newQuests = await generateDailyQuests(userName);
      setQuests(newQuests);
    } catch (error) {
      console.error("Failed to fetch quests", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuests = useMemo(() => {
    return quests.filter(q => {
      // Квесты CHALLENGE всегда отображаются в EASY, независимо от их фактического difficulty (защита)
      if (q.type === QuestType.CHALLENGE) {
        return selectedDifficulty === Difficulty.EASY;
      }
      // Остальные (REFLECTION) фильтруются по сложности
      return q.difficulty === selectedDifficulty;
    });
  }, [quests, selectedDifficulty]);

  const difficultyCounts = useMemo(() => {
    return {
      [Difficulty.EASY]: quests.filter(q => q.difficulty === Difficulty.EASY || q.type === QuestType.CHALLENGE).length,
      [Difficulty.MEDIUM]: quests.filter(q => q.difficulty === Difficulty.MEDIUM && q.type !== QuestType.CHALLENGE).length,
      [Difficulty.HARD]: quests.filter(q => q.difficulty === Difficulty.HARD && q.type !== QuestType.CHALLENGE).length,
    };
  }, [quests]);

  const handleStartInteraction = (quest: Quest) => {
    if (quest.completed) return;
    setActiveInteraction({ 
      quest, 
      reflection: '', 
      feedback: '', 
      validating: false, 
      approved: null 
    });
  };

  const submitReflection = async () => {
    if (!activeInteraction || !activeInteraction.reflection.trim()) return;
    
    setActiveInteraction(prev => prev ? { ...prev, validating: true, feedback: '', approved: null } : null);
    try {
      const { feedback, approved } = await validateReflection(activeInteraction.quest.title, activeInteraction.reflection);
      
      setActiveInteraction(prev => prev ? { ...prev, feedback, approved, validating: false } : null);
      
      if (approved) {
        setTimeout(() => {
          onComplete(activeInteraction.quest.id);
          setActiveInteraction(null);
        }, 2500);
      }
    } catch (err) {
      console.error(err);
      setActiveInteraction(prev => prev ? { 
        ...prev, 
        validating: false, 
        feedback: 'Ошибка связи с ИИ. Попробуй еще раз.',
        approved: false
      } : null);
    }
  };

  const getDifficultyLabel = (diff: Difficulty) => {
    switch (diff) {
      case Difficulty.EASY: return 'Легко';
      case Difficulty.MEDIUM: return 'Средне';
      case Difficulty.HARD: return 'Сложно';
      default: return '';
    }
  };

  const getDifficultyTabStyle = (diff: Difficulty, isActive: boolean) => {
    if (!isActive) return 'text-slate-500 hover:text-slate-300 border-transparent bg-slate-800/20';
    
    switch (diff) {
      case Difficulty.EASY: return 'text-emerald-400 border-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]';
      case Difficulty.MEDIUM: return 'text-amber-400 border-amber-500 bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.2)]';
      case Difficulty.HARD: return 'text-rose-400 border-rose-500 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.2)]';
      default: return 'text-violet-400 border-violet-500 bg-violet-500/10';
    }
  };

  const getQuestTypeIcon = (type: QuestType) => {
    switch (type) {
      case QuestType.REFLECTION: return '✍️';
      case QuestType.CHALLENGE: return '⚔️';
      default: return '❓';
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h3 className="text-2xl font-bold">Квесты 🚀</h3>
          <p className="text-slate-400 text-sm mt-1">Твой путь к уверенности через ежедневные вызовы.</p>
        </div>
        <button 
          onClick={handleRefreshQuests}
          disabled={loading}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold rounded-lg border border-slate-700 transition-all disabled:opacity-50"
        >
          {loading ? 'Генерация...' : 'Обновить квесты'}
        </button>
      </div>

      {/* Tabs Section */}
      <div className="flex p-1.5 bg-slate-900/50 rounded-2xl border border-slate-800 mb-8 overflow-x-auto no-scrollbar">
        {[Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD].map((diff) => (
          <button
            key={diff}
            onClick={() => setSelectedDifficulty(diff)}
            className={`flex-1 min-w-[100px] py-3 px-4 rounded-xl border-b-2 font-bold text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap ${getDifficultyTabStyle(diff, selectedDifficulty === diff)}`}
          >
            {getDifficultyLabel(diff)}
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${selectedDifficulty === diff ? 'bg-current/20' : 'bg-slate-700/50 text-slate-500'}`}>
              {difficultyCounts[diff]}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="bg-slate-800 animate-pulse h-64 rounded-2xl border border-slate-700"></div>
          ))}
        </div>
      ) : quests.length === 0 ? (
        <div className="bg-slate-800/30 border-2 border-dashed border-slate-800 rounded-3xl p-16 text-center">
          <div className="text-5xl mb-6 grayscale opacity-50">🎭</div>
          <p className="text-slate-500 mb-6 font-medium">Список заданий пуст. Попроси ИИ составить план тренировок.</p>
          <button 
            onClick={handleRefreshQuests}
            className="px-8 py-4 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl shadow-xl shadow-violet-900/20 transition-all active:scale-95"
          >
            СГЕНЕРИРОВАТЬ ПЛАН
          </button>
        </div>
      ) : filteredQuests.length === 0 ? (
        <div className="bg-slate-800/20 border border-slate-800 rounded-3xl p-16 text-center animate-in fade-in duration-500">
          <p className="text-slate-500 font-medium italic">В категории «{getDifficultyLabel(selectedDifficulty)}» пока нет активных квестов.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuests.map((quest) => (
            <div 
              key={quest.id} 
              className={`relative group bg-slate-800/80 border rounded-2xl p-6 transition-all duration-500 flex flex-col ${
                quest.completed 
                  ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                  : 'border-slate-700 hover:border-violet-500/50'
              }`}
            >
              {quest.completed && (
                <div className="absolute inset-0 bg-emerald-500/5 backdrop-blur-[1px] rounded-2xl z-10 flex flex-col items-center justify-center animate-in fade-in duration-300">
                  <span className="text-4xl mb-3">✨</span>
                  <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-950/50 px-3 py-1 rounded-full">Завершено</span>
                  <div className="w-1/3 h-1 bg-emerald-900/30 rounded-full mt-3 overflow-hidden">
                     <div className="h-full bg-emerald-400 animate-[progress_3s_ease-in-out]"></div>
                  </div>
                </div>
              )}
              
              <div className="flex justify-between items-start mb-4">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border border-slate-600 bg-slate-700/50 text-slate-300 flex items-center gap-1.5">
                  {getQuestTypeIcon(quest.type)} {quest.type}
                </span>
                <span className="text-sm font-mono font-black text-violet-400 bg-violet-400/10 px-2 py-0.5 rounded">+{quest.xp} XP</span>
              </div>
              
              <h4 className="text-lg font-bold mb-3 text-slate-100 leading-tight">
                {quest.title}
              </h4>
              <p className="text-sm text-slate-400 mb-6 leading-relaxed flex-grow">
                {quest.description}
              </p>
              
              <button
                disabled={quest.completed}
                onClick={() => handleStartInteraction(quest)}
                className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all ${
                  quest.completed
                    ? 'bg-emerald-500 text-white cursor-default opacity-50'
                    : 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-900/30 active:scale-[0.97]'
                }`}
              >
                {quest.completed ? 'ГОТОВО' : 'ПРИНЯТЬ ВЫЗОВ'}
              </button>
            </div>
          ))}
        </div>
      )}

      {activeInteraction && (
        <div className="fixed inset-0 z-[100] bg-[#0f172a]/95 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-lg rounded-3xl p-8 shadow-2xl animate-in zoom-in duration-300">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[10px] font-black text-violet-400 uppercase tracking-widest bg-violet-400/10 px-2.5 py-1 rounded mb-2 inline-block">Интерактивный квест</span>
                <h4 className="text-2xl font-bold text-white leading-tight">{activeInteraction.quest.title}</h4>
              </div>
              <button onClick={() => setActiveInteraction(null)} className="p-2 text-slate-500 hover:text-white transition-colors">✕</button>
            </div>
            
            <p className="text-slate-300 mb-8 leading-relaxed italic bg-slate-900/50 p-5 rounded-2xl border border-slate-700/50">
              {activeInteraction.quest.interactionHint}
            </p>

            {activeInteraction.quest.type === QuestType.REFLECTION ? (
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Твои выводы</label>
                <textarea 
                  value={activeInteraction.reflection}
                  disabled={activeInteraction.validating || activeInteraction.approved === true}
                  onChange={(e) => setActiveInteraction({ ...activeInteraction, reflection: e.target.value })}
                  placeholder="Опиши свои мысли и чувства после выполнения..."
                  className={`w-full bg-slate-900 border rounded-2xl p-5 text-white focus:ring-2 h-40 resize-none transition-all duration-300 ${
                    activeInteraction.approved === false 
                      ? 'border-rose-500 focus:ring-rose-500' 
                      : 'border-slate-700 focus:ring-violet-500'
                  }`}
                />
                
                {activeInteraction.feedback && (
                  <div className={`p-5 rounded-2xl animate-in fade-in slide-in-from-top-2 border ${
                    activeInteraction.approved 
                      ? 'bg-emerald-500/10 border-emerald-500/20' 
                      : 'bg-rose-500/10 border-rose-500/20'
                  }`}>
                    <p className={`text-[10px] font-black uppercase mb-2 tracking-widest ${
                      activeInteraction.approved ? 'text-emerald-500' : 'text-rose-500'
                    }`}>
                      {activeInteraction.approved ? '✨ ОДОБРЕНО ИИ' : '⚠️ ТРЕБУЕТСЯ КОРРЕКТИРОВКА'}
                    </p>
                    <p className="text-sm text-slate-200 leading-relaxed">{activeInteraction.feedback}</p>
                  </div>
                )}

                <button 
                  disabled={activeInteraction.validating || !activeInteraction.reflection.trim() || activeInteraction.approved === true}
                  onClick={submitReflection}
                  className={`w-full py-4 font-black rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 uppercase tracking-tighter ${
                    activeInteraction.approved === true
                      ? 'bg-emerald-500 text-white'
                      : 'bg-violet-600 hover:bg-violet-700 text-white active:scale-[0.98]'
                  } disabled:opacity-50`}
                >
                  {activeInteraction.validating ? (
                    <>
                      <div className="w-5 h-5 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
                      ПРОВЕРКА...
                    </>
                  ) : activeInteraction.approved === true ? (
                    'КВЕСТ ВЫПОЛНЕН'
                  ) : (
                    'ПОДТВЕРДИТЬ РЕЗУЛЬТАТ'
                  )}
                </button>
              </div>
            ) : activeInteraction.quest.type === QuestType.CHALLENGE ? (
              <div className="space-y-6 text-center">
                <p className="text-slate-400 text-sm">Подтверди выполнение физического или социального действия:</p>
                <div className="py-12 bg-slate-900/30 border border-slate-700 rounded-3xl relative overflow-hidden group">
                   <span className="text-6xl animate-pulse inline-block z-10 relative">⚔️</span>
                   <div className="absolute inset-0 bg-gradient-to-t from-violet-600/5 to-transparent"></div>
                </div>
                <button 
                  onClick={() => {
                    onComplete(activeInteraction.quest.id);
                    setActiveInteraction(null);
                  }}
                  className="w-full py-5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-2xl shadow-2xl shadow-rose-900/20 transition-all active:scale-[0.98] uppercase tracking-widest"
                >
                  ЗАСЧИТАТЬ ПОБЕДУ
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
      <style>{`
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default QuestBoard;
