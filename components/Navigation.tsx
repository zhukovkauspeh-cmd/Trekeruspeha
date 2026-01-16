
import React from 'react';
import { AppTab } from '../types';

interface NavigationProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'quests', label: 'Квесты', icon: '🚀' },
    { id: 'lab', label: 'Лаб. Ошибок', icon: '🧪' },
    { id: 'advice', label: 'Советы', icon: '💡' },
    { id: 'inventory', label: 'Инвентарь', icon: '🏆' },
    { id: 'stats', label: 'Статистика', icon: '📊' },
    { id: 'settings', label: 'Настройки', icon: '⚙️' },
  ];

  return (
    <>
      <nav className="hidden md:flex flex-col w-20 lg:w-64 bg-[#1e293b] border-r border-slate-700 p-4 shrink-0 h-screen sticky top-0">
        <div className="mb-10 mt-2 px-2">
          <h1 className="text-xl lg:text-2xl font-black bg-gradient-to-r from-violet-400 to-indigo-500 bg-clip-text text-transparent">
            LEVELUP
          </h1>
        </div>
        
        <div className="space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AppTab)}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${
                activeTab === tab.id 
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40' 
                  : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <span className="text-xl mr-3">{tab.icon}</span>
              <span className="hidden lg:block font-semibold">{tab.label}</span>
            </button>
          ))}
        </div>

        <button 
          onClick={() => setActiveTab('anticringe')}
          className={`mt-auto w-full flex items-center p-3 rounded-xl transition-all ${
            activeTab === 'anticringe' 
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/40' 
              : 'text-rose-400/70 hover:bg-rose-900/20'
          }`}
        >
          <span className="text-xl mr-3">🛡️</span>
          <span className="hidden lg:block font-semibold text-xs uppercase tracking-wider">Анти-Кринж</span>
        </button>
      </nav>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1e293b] border-t border-slate-700 px-4 py-3 z-50 flex justify-between items-center">
        {tabs.concat([{ id: 'anticringe', label: 'Щит', icon: '🛡️' }]).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AppTab)}
            className={`flex flex-col items-center transition-all ${
              activeTab === tab.id ? 'text-violet-400' : 'text-slate-500'
            }`}
          >
            <span className="text-2xl mb-1">{tab.icon}</span>
            <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

export default Navigation;
