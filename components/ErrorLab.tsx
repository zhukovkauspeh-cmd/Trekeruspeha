
import React, { useState } from 'react';
import { FailureLog } from '../types';
import { analyzeFailure, createMentorChat } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

interface ErrorLabProps {
  failures: FailureLog[];
  onLog: (log: FailureLog) => void;
}

const ErrorLab: React.FC<ErrorLabProps> = ({ failures, onLog }) => {
  const [description, setDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [activeMentorChat, setActiveMentorChat] = useState<{
    log: FailureLog,
    messages: { role: 'user' | 'model', text: string }[],
    chatInstance: any
  } | null>(null);
  const [userInput, setUserInput] = useState('');
  const [streamingText, setStreamingText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || analyzing) return;

    setAnalyzing(true);
    try {
      const { lesson, xp } = await analyzeFailure(description);
      const newLog: FailureLog = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        description,
        lesson,
        category: 'Личный рост',
        xpEarned: xp
      };
      onLog(newLog);
      setDescription('');
    } catch (error) {
      console.error("Lab analysis failed", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const startMentorChat = (log: FailureLog) => {
    const chatInstance = createMentorChat(log.description);
    setActiveMentorChat({
      log,
      messages: [{ role: 'model', text: log.lesson }],
      chatInstance
    });
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || !activeMentorChat) return;
    
    const userMsg = userInput;
    setUserInput('');
    setActiveMentorChat(prev => prev ? ({
      ...prev,
      messages: [...prev.messages, { role: 'user', text: userMsg }]
    }) : null);

    setStreamingText('');
    try {
      const stream = await activeMentorChat.chatInstance.sendMessageStream({ message: userMsg });
      let fullText = '';
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        fullText += c.text;
        setStreamingText(fullText);
      }
      setActiveMentorChat(prev => prev ? ({
        ...prev,
        messages: [...prev.messages, { role: 'model', text: fullText }]
      }) : null);
      setStreamingText('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mb-8">
        <h3 className="text-2xl font-bold flex items-center">
          Лаборатория Ошибок 🧪
        </h3>
        <p className="text-slate-400 text-sm mt-1">Используй ИИ, чтобы извлечь максимум мудрости из провалов.</p>
      </div>

      <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 md:p-8 mb-12 shadow-2xl">
        <form onSubmit={handleSubmit}>
          <label className="block text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Что произошло? (Твой сырой опыт)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Опиши провал честно..."
            className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 text-slate-100 focus:ring-2 focus:ring-emerald-500/50 transition-all h-32 resize-none"
          />
          <div className="flex justify-end mt-4">
            <button
              disabled={analyzing || !description.trim()}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg disabled:opacity-50"
            >
              {analyzing ? 'ИИ думает...' : 'ПЕРЕРАБОТАТЬ В МУДРОСТЬ'}
            </button>
          </div>
        </form>
      </div>

      {activeMentorChat && (
        <div className="fixed inset-0 z-[100] bg-[#0f172a]/95 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-xl rounded-3xl flex flex-col h-[80vh] shadow-2xl">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-emerald-400">Сессия с ИИ-Наставником</h4>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Разбор: {activeMentorChat.log.description.slice(0, 30)}...</p>
              </div>
              <button onClick={() => setActiveMentorChat(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeMentorChat.messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl ${m.role === 'user' ? 'bg-violet-600 text-white' : 'bg-slate-700 text-slate-100'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {streamingText && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] p-4 rounded-2xl bg-slate-700 text-slate-100 animate-pulse">
                    {streamingText}
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-slate-700">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={userInput} 
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Спроси Наставника..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none"
                />
                <button onClick={handleSendMessage} className="bg-emerald-600 p-3 rounded-xl hover:bg-emerald-700 transition-all">
                  ↑
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">Результаты переработки</h4>
        {failures.map((log) => (
          <div key={log.id} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:bg-slate-800/60 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="max-w-[70%]">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Опыт</p>
                <p className="text-slate-300 italic">"{log.description}"</p>
              </div>
              <button 
                onClick={() => startMentorChat(log)}
                className="text-[10px] font-bold bg-violet-600/20 text-violet-400 px-3 py-1.5 rounded-lg border border-violet-500/20 hover:bg-violet-600 hover:text-white transition-all"
              >
                ОБСУДИТЬ С ИИ
              </button>
            </div>
            <div className="pl-4 border-l-2 border-emerald-500">
              <p className="text-xs font-bold text-emerald-500 uppercase mb-1">Мудрость</p>
              <p className="text-slate-100 font-semibold">{log.lesson}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ErrorLab;
