
import React, { useState, useEffect, useCallback } from 'react';
import { AppTab, UserProfile, Quest, FailureLog, Achievement } from './types';
import Navigation from './components/Navigation';
import Header from './components/Header';
import QuestBoard from './components/QuestBoard';
import ErrorLab from './components/ErrorLab';
import Inventory from './components/Inventory';
import Stats from './components/Stats';
import AntiCringe from './components/AntiCringe';
import Registration from './components/Registration';
import Settings from './components/Settings';
import AdviceFeed from './components/AdviceFeed';
import { generateReplacementQuest } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('quests');
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('user_profile');
    return saved ? JSON.parse(saved) : {
      email: '',
      name: '',
      avatar: '👤',
      archetype: 'explorer',
      level: 1,
      xp: 0,
      questsCompleted: 0,
      failuresAnalyzed: 0,
      streak: 1,
      isRegistered: false
    };
  });

  const [quests, setQuests] = useState<Quest[]>(() => {
    const saved = localStorage.getItem('daily_quests');
    return saved ? JSON.parse(saved) : [];
  });

  const [failures, setFailures] = useState<FailureLog[]>(() => {
    const saved = localStorage.getItem('failure_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('achievements');
    return saved ? JSON.parse(saved) : [
      { id: 'start', title: 'Начало пути', description: 'Сделал первый шаг к уверенности.', icon: '👣', unlockedAt: Date.now() }
    ];
  });

  useEffect(() => {
    if (profile.isRegistered) {
      localStorage.setItem('user_profile', JSON.stringify(profile));
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('daily_quests', JSON.stringify(quests));
  }, [quests]);

  useEffect(() => {
    localStorage.setItem('failure_logs', JSON.stringify(failures));
  }, [failures]);

  useEffect(() => {
    localStorage.setItem('achievements', JSON.stringify(achievements));
  }, [achievements]);

  const checkAchievements = useCallback((updatedProfile: UserProfile) => {
    const newAchievements: Achievement[] = [...achievements];
    let changed = false;

    const addAch = (id: string, title: string, desc: string, icon: string) => {
      if (!newAchievements.find(a => a.id === id)) {
        newAchievements.push({ id, title, description: desc, icon, unlockedAt: Date.now() });
        changed = true;
      }
    };

    if (updatedProfile.questsCompleted >= 1) addAch('first_quest', 'Первая кровь', 'Завершен первый квест.', '🎯');
    if (updatedProfile.failuresAnalyzed >= 1) addAch('first_lab', 'Алхимик Ошибок', 'Первая ошибка превращена в опыт.', '🧪');
    if (updatedProfile.level >= 5) addAch('level_5', 'Опытный игрок', 'Достигнут 5 уровень.', '🎖️');
    if (updatedProfile.questsCompleted >= 10) addAch('quest_master', 'Мастер действий', 'Завершено 10 квестов.', '🔥');

    if (changed) setAchievements(newAchievements);
  }, [achievements]);

  const addXp = (amount: number) => {
    setProfile(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      const xpNeeded = prev.level * 500;
      
      if (newXp >= xpNeeded) {
        newLevel += 1;
        newXp -= xpNeeded;
      }
      
      const newProfile = { ...prev, xp: newXp, level: newLevel };
      checkAchievements(newProfile);
      return newProfile;
    });
  };

  const handleQuestComplete = async (id: string) => {
    const completedQuest = quests.find(q => q.id === id);
    if (!completedQuest || completedQuest.completed) return;

    addXp(completedQuest.xp);
    setProfile(p => {
      const up = { ...p, questsCompleted: p.questsCompleted + 1 };
      checkAchievements(up);
      return up;
    });

    setQuests(prev => prev.map(q => q.id === id ? { ...q, completed: true } : q));

    try {
      const replacement = await generateReplacementQuest(profile.name, completedQuest.title);
      setTimeout(() => {
        setQuests(prev => prev.map(q => q.id === id ? replacement : q));
      }, 3000);
    } catch (err) {
      console.error("Failed to generate replacement quest", err);
    }
  };

  const handleNewFailure = (log: FailureLog) => {
    setFailures(prev => [log, ...prev]);
    addXp(log.xpEarned);
    setProfile(p => {
        const up = { ...p, failuresAnalyzed: p.failuresAnalyzed + 1 };
        checkAchievements(up);
        return up;
    });
  };

  const handleRegister = (data: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...data } as UserProfile));
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const handleLogout = () => {
    setProfile(prev => ({ ...prev, isRegistered: false }));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'quests': return <QuestBoard quests={quests} setQuests={setQuests} onComplete={handleQuestComplete} userName={profile.name} />;
      case 'lab': return <ErrorLab failures={failures} onLog={handleNewFailure} />;
      case 'advice': return <AdviceFeed />;
      case 'inventory': return <Inventory achievements={achievements} />;
      case 'stats': return <Stats profile={profile} failures={failures} />;
      case 'anticringe': return <AntiCringe />;
      case 'settings': return <Settings profile={profile} onUpdateProfile={handleUpdateProfile} onLogout={handleLogout} />;
      default: return null;
    }
  };

  if (!profile.isRegistered) {
    return <Registration onRegister={handleRegister} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0f172a] text-slate-100 selection:bg-violet-500 selection:text-white">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto max-w-5xl mx-auto w-full">
        <Header profile={profile} />
        <div className="mt-8 pb-24 md:pb-8">
          {renderContent()}
        </div>
      </main>

      <div className="fixed bottom-24 right-6 md:hidden">
        <button 
          onClick={() => setActiveTab('anticringe')}
          className="bg-rose-500 hover:bg-rose-600 text-white p-4 rounded-full shadow-lg shadow-rose-900/50 transition-all active:scale-95 border-2 border-rose-400"
        >
          <span className="text-xl">🛡️</span>
        </button>
      </div>
    </div>
  );
};

export default App;
