
import React, { useState, useRef, useEffect } from 'react';
import { getAntiCringeHelp, connectLiveSOS, encode, decode, decodeAudioData } from '../services/geminiService';
import { LiveServerMessage } from '@google/genai';

const AntiCringe: React.FC = () => {
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  
  // Live API Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);

  const handleSOS = async () => {
    if (!context.trim() || loading) return;
    setLoading(true);
    try {
      const aid = await getAntiCringeHelp(context);
      setResponse(aid);
    } catch (error) {
      console.error("SOS call failed", error);
    } finally {
      setLoading(false);
    }
  };

  const startLiveMode = async () => {
    setIsLive(true);
    setLoading(true);

    try {
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = connectLiveSOS({
        onopen: () => {
          setLoading(false);
          const source = inputCtx.createMediaStreamSource(stream);
          const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const l = inputData.length;
            const int16 = new Int16Array(l);
            for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
            
            sessionPromise.then(session => {
              session.sendRealtimeInput({
                media: {
                  data: encode(new Uint8Array(int16.buffer)),
                  mimeType: 'audio/pcm;rate=16000',
                }
              });
            });
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputCtx.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio && audioContextRef.current) {
            const ctx = audioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            const buffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }
          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onerror: (e) => console.error("Live Error", e),
        onclose: () => stopLiveMode()
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      stopLiveMode();
    }
  };

  const stopLiveMode = () => {
    setIsLive(false);
    setLoading(false);
    if (sessionRef.current) {
      sessionRef.current.close?.();
      sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  const reset = () => {
    setContext('');
    setResponse(null);
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in zoom-in duration-500">
      <div className="text-center mb-10">
        <div className={`inline-block p-4 bg-rose-500/10 border border-rose-500/20 rounded-full text-5xl mb-6 shadow-lg shadow-rose-900/10 ${isLive ? 'animate-pulse scale-110' : ''}`}>
          🛡️
        </div>
        <h3 className="text-3xl font-black text-rose-500">Анти-Кринж Щит</h3>
        <p className="text-slate-400 mt-2">Экстренная ИИ-помощь при чувстве стыда или страха.</p>
      </div>

      {!isLive && !response ? (
        <div className="bg-slate-800/80 border-2 border-rose-500/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center">
          <label className="block text-sm font-bold text-slate-400 mb-4 uppercase">Что случилось?</label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Опиши ситуацию... (напр. 'Я ляпнул глупость на встрече')"
            className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50 h-32 resize-none text-center font-medium mb-6"
          />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={handleSOS}
              disabled={loading || !context.trim()}
              className="py-4 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-2xl transition-all uppercase text-sm"
            >
              {loading ? 'Анализ...' : 'Текстовый Рефрейминг'}
            </button>
            <button
              onClick={startLiveMode}
              className="py-4 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-2xl shadow-lg transition-all active:scale-[0.98] uppercase text-sm flex items-center justify-center gap-2"
            >
              🎙️ Голосовая поддержка
            </button>
          </div>
        </div>
      ) : isLive ? (
        <div className="bg-rose-600/10 border-2 border-rose-500 rounded-3xl p-12 shadow-2xl animate-in fade-in text-center">
          <div className="mb-8 flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="w-1.5 h-12 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
            ))}
          </div>
          <h4 className="text-2xl font-black text-white mb-4">Живой Щит Активен</h4>
          <p className="text-slate-300 mb-8 italic">"Я слушаю тебя. Расскажи мне, что тебя тревожит. Я здесь, чтобы поддержать."</p>
          <button 
            onClick={stopLiveMode}
            className="px-8 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-full uppercase text-sm transition-all"
          >
            Завершить сеанс
          </button>
        </div>
      ) : (
        <div className="bg-rose-600/10 border-2 border-rose-500 rounded-3xl p-8 shadow-2xl animate-in fade-in slide-in-from-top-4">
          <p className="text-xs font-black text-rose-400 uppercase mb-4">Взгляд ИИ Наставника</p>
          <div className="text-xl md:text-2xl font-bold text-slate-100 leading-relaxed italic mb-10">
            "{response}"
          </div>
          <button onClick={reset} className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-2xl border border-slate-700 transition-all">
            МНЕ СТАЛО ЛЕГЧЕ
          </button>
        </div>
      )}
    </div>
  );
};

export default AntiCringe;
