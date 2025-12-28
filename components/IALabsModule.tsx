
import React, { useState } from 'react';
import { 
  FlaskConical, Sparkles, ImageIcon, Mic, Zap, 
  MessageSquare, Wand2, Volume2, ArrowRight,
  Loader2, Maximize2, X, Download, Copy, Play
} from 'lucide-react';
import { aiService } from '../services/aiBackend';

interface IALabsModuleProps {
  theme: any;
  darkMode?: boolean;
}

export const IALabsModule: React.FC<IALabsModuleProps> = ({ theme, darkMode }) => {
  const [activeLab, setActiveLab] = useState<'reasoning' | 'visual' | 'acoustic'>('reasoning');
  const [provider, setProvider] = useState<'gemini' | 'openai'>('gemini');
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);



  const handleReasoning = async () => {
    if (!prompt) return;
    setIsProcessing(true);
    setResult(null);
    try {
      const text = await aiService.generateText(
        prompt, 
        provider, 
        provider === 'gemini' ? 'gemini-2.0-flash-exp' : 'gpt-4o',
        undefined,
        provider === 'gemini' ? { thinkingConfig: { thinkingBudget: 4000 } } : undefined
      );
      setResult(text);
    } catch (e: any) {
      setResult("Error en el procesamiento del razonamiento: " + e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVisualForge = async () => {
    if (!prompt) return;
    setIsProcessing(true);
    setResult(null);
    try {
      const image = await aiService.generateImage(
        prompt,
        provider,
        provider === 'gemini' ? 'gemini-2.5-flash-image' : 'dall-e-3'
      );
      setResult(image);
    } catch (e: any) {
      setResult(`Error en la forja visual: ${e.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAcousticEngine = async () => {
    if (!prompt) return;
    setIsProcessing(true);
    setResult(null);
    try {
      const audio = await aiService.generateAudio(
        prompt,
        provider,
        provider === 'gemini' ? 'gemini-2.0-flash-exp' : 'tts-1',
        provider === 'gemini' ? 'Zephyr' : 'alloy'
      );
      setResult(audio);
    } catch (e: any) {
      setResult(`Error en el motor acústico: ${e.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const playAudio = async () => {
    if (activeLab !== 'acoustic' || !result) return;
    try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const binaryString = atob(result);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
        
        const dataInt16 = new Int16Array(bytes.buffer);
        const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start();
    } catch(e) { console.error("Audio playback error", e); }
  };

  const handleSwitchLab = (lab: 'reasoning' | 'visual' | 'acoustic') => {
    if (activeLab !== lab) {
      setActiveLab(lab);
      setResult(null);
      setPrompt('');
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-4 animate-in fade-in duration-700 overflow-hidden">
      {/* Sidebar with Expandable "Agent" Cards */}
      <div className="w-full md:w-[350px] flex flex-col gap-3 overflow-y-auto scrollbar-hide shrink-0 pb-10">
        <LabCard 
          id="reasoning" 
          active={activeLab === 'reasoning'} 
          icon={MessageSquare} 
          label="Reasoning Forge" 
          desc="Gemini 2.0 Flash Exp" 
          onClick={() => handleSwitchLab('reasoning')} 
          theme={theme}
          darkMode={darkMode}
          prompt={prompt}
          setPrompt={setPrompt}
          onRun={handleReasoning}
          isProcessing={isProcessing}
          provider={provider}
          setProvider={setProvider}
          placeholder="Analiza arquitectura, lógica o da soluciones complejas..."
        />
        <LabCard 
          id="visual" 
          active={activeLab === 'visual'} 
          icon={ImageIcon} 
          label="Visual Studio" 
          desc="Imagen 3.0 Gen" 
          onClick={() => handleSwitchLab('visual')} 
          theme={theme}
          darkMode={darkMode}
          prompt={prompt}
          setPrompt={setPrompt}
          onRun={handleVisualForge}
          isProcessing={isProcessing}
          provider={provider}
          setProvider={setProvider}
          placeholder="Describe una escena, personaje o activo visual..."
        />
        <LabCard 
          id="acoustic" 
          active={activeLab === 'acoustic'} 
          icon={Mic} 
          label="Acoustic Engine" 
          desc="Gemini TTS" 
          onClick={() => handleSwitchLab('acoustic')} 
          theme={theme}
          darkMode={darkMode}
          prompt={prompt}
          setPrompt={setPrompt}
          onRun={handleAcousticEngine}
          isProcessing={isProcessing}
          provider={provider}
          setProvider={setProvider}
          placeholder="Escribe el texto para sintetizar voz humana..."
        />
      </div>

      {/* Main Result Area */}
      <div className={`flex-1 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-3xl border shadow-sm relative overflow-hidden flex flex-col`}>
          <div className={`absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent ${darkMode ? 'via-slate-700' : 'via-slate-200'} to-transparent`} />
          
          <div className={`p-4 border-b ${darkMode ? 'border-slate-700 bg-slate-900/80' : 'border-slate-100 bg-slate-50/80'} backdrop-blur-md z-10 flex justify-between items-center`}>
              <h4 className={`text-[10px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest flex items-center gap-2`}>
                <Sparkles size={14} className="text-amber-500" />
                Resultados de Generación {isProcessing && <Loader2 size={12} className="animate-spin text-indigo-500" />}
              </h4>
              <div className="flex gap-2">
                  {result && !isProcessing && <button onClick={() => setResult(null)} className={`px-3 py-1 ${darkMode ? 'bg-slate-700 hover:bg-rose-900/50 hover:text-rose-400' : 'bg-slate-100 hover:bg-rose-100/50 hover:text-rose-500'} rounded-lg text-[9px] font-black uppercase tracking-widest transition-all`}>Limpiar</button>}
              </div>
          </div>

          <div className={`flex-1 p-8 overflow-y-auto relative ${darkMode ? 'bg-slate-900/50' : 'bg-slate-50/50'}`}>
              {isProcessing ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-60 space-y-6">
                    {activeLab === 'reasoning' ? (
                      <div className="w-full max-w-sm space-y-3">
                        <div className="h-2 w-full animate-shimmer rounded-full bg-slate-800" />
                        <div className="h-2 w-[90%] animate-shimmer rounded-full bg-slate-800" />
                        <div className="h-2 w-[95%] animate-shimmer rounded-full bg-slate-800" />
                      </div>
                    ) : activeLab === 'visual' ? (
                      <div className="w-48 h-48 animate-shimmer rounded-3xl bg-slate-800 border-4 border-slate-700 shadow-sm" />
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-20 h-20 rounded-full animate-shimmer bg-slate-200" />
                        <div className="flex gap-1">
                          <div className="w-1 h-4 bg-slate-300 animate-pulse" />
                          <div className="w-1 h-6 bg-slate-300 animate-pulse delay-75" />
                          <div className="w-1 h-3 bg-slate-300 animate-pulse delay-150" />
                        </div>
                      </div>
                    )}
                     <div className={`flex items-center gap-2 px-4 py-2 ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-full shadow-sm border ${darkMode ? 'border-slate-700' : 'border-slate-100'}`}>
                       <Loader2 size={12} className="animate-spin text-indigo-500" />
                       <p className={`text-[9px] font-bold uppercase tracking-widest ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Procesando...</p>
                    </div>
                  </div>
              ) : result ? (
                  <div className="animate-in zoom-in-95 fade-in duration-500 max-w-4xl mx-auto">
                    {activeLab === 'reasoning' && (
                      <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} p-8 rounded-3xl border`}>
                        <div className={`prose prose-sm max-w-none ${darkMode ? 'text-slate-300' : 'text-slate-700'} font-medium leading-relaxed whitespace-pre-wrap`}>
                          {result}
                        </div>
                      </div>
                    )}

                    {activeLab === 'visual' && (
                      <div className="flex flex-col items-center gap-6">
                        {typeof result === 'string' && result.startsWith('data:image') ? (
                          <>
                            <div className="relative group">
                              <div className="absolute inset-0 bg-fuchsia-500 blur-2xl opacity-20 rounded-full group-hover:opacity-30 transition-opacity" />
                               <img src={result} className="relative w-full max-w-lg rounded-3xl shadow-2xl border-8 border-slate-800 animate-in zoom-in-95 duration-700" alt="IA Generated" />
                            </div>
                            <button className="px-8 py-3 bg-slate-800 text-slate-300 rounded-full border border-slate-700 text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-slate-700 flex items-center gap-2 transform hover:-translate-y-1 transition-all">
                              <Download size={14} /> Descargar Activo Visual
                            </button>
                          </>
                        ) : (
                          <div className="bg-rose-50 border border-rose-100 p-8 rounded-2xl text-center">
                              <X size={48} className="text-rose-400 mx-auto mb-4" />
                              <h3 className="text-rose-700 font-bold mb-2">No se pudo generar la imagen</h3>
                              <p className="text-xs text-rose-600">{result}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {activeLab === 'acoustic' && (
                      <div className={`flex flex-col items-center justify-center p-12 gap-8 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'} rounded-[3rem] border max-w-lg mx-auto`}>
                        <div className="w-32 h-32 rounded-full bg-linear-to-tr from-fuchsia-500 to-indigo-500 text-white flex items-center justify-center shadow-lg relative group overflow-hidden">
                           <div className="absolute inset-0 bg-white/20 animate-pulse" />
                           <Volume2 size={48} className="relative z-10" />
                        </div>
                        <div className="space-y-4 text-center w-full">
                           <div className={`h-12 w-full ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} rounded-xl overflow-hidden flex items-center px-2 gap-1 justify-center`}>
                              {Array.from({length: 20}).map((_, i) => (
                                <div key={i} className="w-1 bg-indigo-400 rounded-full animate-pulse" style={{height: `${Math.random() * 100}%`, animationDelay: `${i * 0.05}s`}} />
                              ))}
                           </div>
                           <button onClick={playAudio} className="w-full px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                              <Play size={16} fill="currentColor" /> Reproducir Audio
                           </button>
                        </div>
                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Generado con {provider === 'gemini' ? 'Zephyr Model' : 'OpenAI TTS-1'}</p>
                      </div>
                    )}
                  </div>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-6">
                    <div className={`p-8 rounded-full ${darkMode ? 'bg-slate-900 border-slate-700 shadow-inner' : 'bg-slate-50 border-slate-100 shadow-sm'} border`}>
                       <Zap size={48} className="opacity-20" />
                    </div>
                    <div className="text-center space-y-2">
                       <p className={`text-xs font-black uppercase tracking-widest ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Sistema en Espera</p>
                       <p className={`text-[10px] font-medium ${darkMode ? 'text-slate-600' : 'text-slate-400'} max-w-[200px] mx-auto`}>Selecciona un motor de IA en la izquierda y escribe un prompt para comenzar.</p>
                    </div>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

const LabCard = ({ id, active, icon: Icon, label, desc, onClick, theme, darkMode, prompt, setPrompt, onRun, isProcessing, placeholder, provider, setProvider }: any) => (
  <div 
    onClick={!active ? onClick : undefined}
    className={`rounded-3xl border transition-all overflow-hidden flex flex-col shrink-0 ${
      active 
        ? `${darkMode ? 'bg-slate-800 border-indigo-500 ring-indigo-900/50' : 'bg-white border-indigo-400 ring-indigo-100 shadow-2xl shadow-indigo-100'} ring-1 flex-1 min-h-[300px]` 
        : `${darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-900' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'} hover:border-indigo-500/50 cursor-pointer h-[80px]`
    }`}
  >
    <div className={`p-4 flex items-center gap-3 border-b ${active ? (darkMode ? 'border-indigo-900/30 bg-indigo-900/20' : 'border-indigo-50 bg-indigo-50/50') : 'border-transparent'}`}>
      <div className={`p-2 rounded-xl transition-all ${active ? 'bg-indigo-600 text-white shadow-lg scale-110' : (darkMode ? 'bg-slate-900 text-slate-500' : 'bg-slate-100 text-slate-400') + ' group-hover:text-indigo-400'}`}>
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
         <h3 className={`text-xs font-black uppercase tracking-tight truncate ${active ? (darkMode ? 'text-indigo-400' : 'text-indigo-600') : (darkMode ? 'text-slate-400' : 'text-slate-500')}`}>{label}</h3>
         <p className={`text-[9px] font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'} truncate`}>{desc}</p>
      </div>
      {active && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
    </div>

     {active && (
        <div className={`flex-1 p-4 ${darkMode ? 'bg-slate-800' : 'bg-white'} flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-300`}>
           <textarea 
             value={prompt}
             onChange={(e) => setPrompt(e.target.value)}
             placeholder={placeholder}
             className={`flex-1 w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white focus:bg-slate-950' : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white'} border-2 rounded-2xl p-3 text-xs font-medium outline-none focus:border-indigo-500 transition-all resize-none shadow-inner leading-relaxed placeholder:text-slate-400`}
             autoFocus
           />
          <button 
             onClick={(e) => { e.stopPropagation(); onRun(); }}
             disabled={!prompt || isProcessing}
             className={`w-full py-3 ${darkMode ? 'bg-slate-900 text-white hover:bg-slate-950' : 'bg-indigo-600 text-white hover:bg-indigo-700'} rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2`}
          >
             {isProcessing ? <Loader2 size={12} className="animate-spin" /> : <Zap size={12} fill="currentColor" />}
             {isProcessing ? 'Procesando...' : 'Ejecutar'}
          </button>
       </div>
    )}
  </div>
);
