
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Briefcase, Palette, PenLine, Code, BarChart3, 
  Megaphone, Globe, ImageIcon, Music, 
  Search, RefreshCcw, LayoutGrid, ChevronRight, MessageSquare,
  Bot, Send, X, Sparkles, Loader2, Zap, Terminal, Cpu,
  ShieldCheck, ArrowLeft, Target, Terminal as TerminalIcon,
  Settings2
} from 'lucide-react';
import { aiService } from '../services/aiBackend';

interface Agent {
  name: string;
  role: string;
  description: string;
  icon: any;
  colorClass: string;
  prompt: string;
  suggestions: string[];
}

const AGENTS: Agent[] = [
  { 
    name: "Nexus Strategist", 
    role: "PROJECT MANAGER & PLANNER", 
    description: "Experto en roadmaps, asignación de recursos y planificación estratégica.", 
    icon: Briefcase, 
    colorClass: "bg-indigo-600",
    prompt: "Eres Nexus Strategist, un PM de élite. Ayudas a estructurar proyectos, definir hitos y optimizar recursos.",
    suggestions: ["Generar Roadmap", "Analizar Riesgos", "Estructura de WBS"]
  },
  { 
    name: "Muse Creative", 
    role: "DESIGNER & ARTIST", 
    description: "Especialista en conceptos visuales, feedback UX/UI y generación de activos.", 
    icon: Palette, 
    colorClass: "bg-fuchsia-600",
    prompt: "Eres Muse Creative, experta en diseño visual y experiencia de usuario. Proporcionas ideas estéticas y feedback de UI.",
    suggestions: ["Moodboard de Color", "Critica de UI", "Concepto de Logo"]
  },
  { 
    name: "Scribe Writer", 
    role: "CONTENT & COPYWRITER", 
    description: "Maestro de las palabras para blogs, marketing y documentación técnica.", 
    icon: PenLine, 
    colorClass: "bg-emerald-600",
    prompt: "Eres Scribe Writer, experto en copywriting y redacción técnica. Tu tono es profesional y persuasivo.",
    suggestions: ["Borrador de Blog", "Copy para Landing", "Documentación"]
  },
  { 
    name: "Dev Architect", 
    role: "FULL-STACK DEVELOPER", 
    description: "Asiste con generación de código, debugging y decisiones de arquitectura.", 
    icon: Code, 
    colorClass: "bg-sky-600",
    prompt: "Eres Dev Architect, un ingeniero senior. Ayudas con lógica de código, arquitectura de software y optimización.",
    suggestions: ["Estructura de API", "Revisión de Código", "Setup Docker"]
  },
  { 
    name: "Data Seer", 
    role: "DATA ANALYST", 
    description: "Interpreta métricas, datos financieros y proporciona insights accionables.", 
    icon: BarChart3, 
    colorClass: "bg-blue-600",
    prompt: "Eres Data Seer, analista de datos. Ayudas a encontrar patrones en la información y proyectar resultados.",
    suggestions: ["Proyección de Ventas", "Análisis de KPI", "Métricas de Usuario"]
  },
  { 
    name: "Growth Catalyst", 
    role: "MARKETING SPECIALIST", 
    description: "Estrategias para redes sociales, SEO y adquisición de usuarios.", 
    icon: Megaphone, 
    colorClass: "bg-amber-600",
    prompt: "Eres Growth Catalyst, experto en marketing digital. Te enfocas en viralidad, SEO y crecimiento exponencial.",
    suggestions: ["Estrategia SEO", "Plan de Social Media", "Funnel de Ventas"]
  },
  { 
    name: "Insight Scout", 
    role: "RESEARCH ASSISTANT", 
    description: "Investiga temas a profundidad, análisis de competencia y fact-checking.", 
    icon: Globe, 
    colorClass: "bg-violet-600",
    prompt: "Eres Insight Scout, investigador experto. Analizas la competencia y buscas información veraz y actualizada.",
    suggestions: ["Análisis de Mercado", "Benchmarking", "Búsqueda de Tendencias"]
  },
  { 
    name: "Pixel Weaver", 
    role: "IMAGE GENERATOR", 
    description: "Crea visuales impactantes, iconos e ilustraciones usando IA generativa.", 
    icon: ImageIcon, 
    colorClass: "bg-rose-600",
    prompt: "Eres Pixel Weaver, artista generativo. Ayudas a redactar los mejores prompts para crear imágenes artísticas.",
    suggestions: ["Prompt para Logo", "Asset de Juego", "Arte Conceptual"]
  }
];

export const AgentsSquadModule: React.FC<{ theme: any, searchTerm: string, darkMode?: boolean }> = ({ theme, searchTerm, darkMode }) => {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [input, setInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'agent'; text: string }[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isThinking]);

  const filteredAgents = useMemo(() => {
    if (!searchTerm) return AGENTS;
    const lower = searchTerm.toLowerCase();
    return AGENTS.filter(a => 
      a.name.toLowerCase().includes(lower) || 
      a.role.toLowerCase().includes(lower) || 
      a.description.toLowerCase().includes(lower)
    );
  }, [searchTerm]);

  const handleSendMessage = async (text: string = input) => {
    if (!text.trim() || !selectedAgent || isThinking) return;

    const userMsg = text;
    if (!input || text !== input) setInput('');
    else setInput('');

    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsThinking(true);

    try {

      const responseText = await aiService.chat(
         chatHistory.map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text })),
         userMsg,
         'gemini',
         'gemini-2.0-flash-exp',
         selectedAgent.prompt
      );
      setChatHistory(prev => [...prev, { role: 'agent', text: responseText }]);
    } catch (e) {
      setChatHistory(prev => [...prev, { role: 'agent', text: 'Error en la conexión con el agente.' }]);
    } finally {
      setIsThinking(false);
    }
  };

  if (selectedAgent) {
    return (
      <div className={`h-full flex flex-col ${darkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-200'} rounded-[3rem] border shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-300`}>
        {/* Agent Dashboard Header */}
        <header className={`${selectedAgent.colorClass} p-8 text-white relative overflow-hidden shrink-0`}>
          <div className="relative z-10 flex justify-between items-center">
             <div className="flex items-center gap-5">
                <button 
                  onClick={() => { setSelectedAgent(null); setChatHistory([]); }}
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl backdrop-blur-md transition-all group"
                >
                   <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                </button>
                <div>
                   <div className="flex items-center gap-3">
                      <selectedAgent.icon size={28} />
                      <h3 className="text-2xl font-black uppercase tracking-tighter">{selectedAgent.name}</h3>
                   </div>
                   <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">{selectedAgent.role}</p>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Sincronizado
                </div>
                {/* Fix: Added missing Settings2 icon to the lucide-react imports */}
                <button className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all"><Settings2 size={18}/></button>
             </div>
          </div>
          <Zap className="absolute -right-10 -bottom-10 text-white/5 rotate-12" size={240} />
        </header>

        <div className="flex-1 flex overflow-hidden">
           {/* Chat Canvas */}
           <main className={`flex-1 flex flex-col ${darkMode ? 'bg-slate-950/40' : 'bg-slate-50/50'}`}>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
                 {chatHistory.length === 0 && (
                   <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-8 animate-in fade-in duration-700">
                      <div className={`p-8 rounded-[2.5rem] ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'} border ${selectedAgent.colorClass.replace('bg-', 'text-')}`}>
                         <selectedAgent.icon size={64} className="opacity-20 mx-auto" />
                      </div>
                      <div className="space-y-3">
                         <h4 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tighter`}>¿Cuál es nuestra misión hoy?</h4>
                         <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} font-medium leading-relaxed`}>
                            {selectedAgent.description} Estoy lista para ejecutar comandos avanzados en tu espacio de trabajo.
                         </p>
                      </div>
                      <div className="grid grid-cols-1 gap-2 w-full">
                         {selectedAgent.suggestions.map(s => (
                           <button 
                             key={s} 
                             onClick={() => handleSendMessage(s)}
                             className={`p-4 ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:border-indigo-400 hover:text-indigo-300' : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-500 hover:text-indigo-600 shadow-sm'} rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all text-left flex justify-between items-center group`}
                           >
                              {s} <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all" />
                           </button>
                         ))}
                      </div>
                   </div>
                 )}

                 {chatHistory.map((chat, idx) => (
                   <div key={idx} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                      <div className={`max-w-[85%] p-6 rounded-[2.5rem] shadow-sm relative ${
                        chat.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-200' 
                          : (darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700 shadow-slate-100') + ' rounded-tl-none font-medium leading-relaxed'
                      }`}>
                         <div className="prose prose-sm max-w-none">
                            {chat.text}
                         </div>
                         <div className={`absolute top-0 ${chat.role === 'user' ? '-right-2' : '-left-2'} w-4 h-4 bg-inherit rotate-45 -z-10`} />
                      </div>
                   </div>
                 ))}

                 {isThinking && (
                   <div className="flex justify-start animate-in fade-in slide-in-from-left-2 duration-300">
                      <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm shadow-slate-200/50'} p-6 rounded-[2.5rem] rounded-tl-none flex flex-col gap-4 min-w-[300px]`}>
                         <div className="flex items-center gap-3">
                            <Loader2 className="animate-spin text-indigo-600" size={16} />
                            <span className={`text-[10px] font-black ${darkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest`}>Nexus Neural Sync...</span>
                         </div>
                         <div className="space-y-2">
                            <div className={`h-3 w-full animate-shimmer rounded-full ${darkMode ? 'bg-slate-700' : 'bg-slate-100'}`} />
                            <div className={`h-3 w-[85%] animate-shimmer rounded-full ${darkMode ? 'bg-slate-700' : 'bg-slate-100'}`} />
                            <div className={`h-3 w-[60%] animate-shimmer rounded-full ${darkMode ? 'bg-slate-700' : 'bg-slate-100'}`} />
                         </div>
                      </div>
                   </div>
                 )}
                 <div ref={chatEndRef} />
              </div>

              {/* Input Zone */}
              <div className={`p-8 ${darkMode ? 'bg-[#0b0e11] border-t-slate-700' : 'bg-white border-t-slate-100'} border-t`}>
                 <div className="max-w-4xl mx-auto relative group">
                    <input 
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                      placeholder={`Escribe un comando para ${selectedAgent.name}...`}
                      className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white focus:bg-slate-950' : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white'} border-2 rounded-4xl pl-8 pr-16 py-6 text-sm font-medium outline-none focus:border-indigo-400 transition-all shadow-inner`}
                    />
                    <button 
                      onClick={() => handleSendMessage()}
                      disabled={!input || isThinking}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 p-4 ${selectedAgent.colorClass} text-white rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-30`}
                    >
                       <Send size={20} />
                    </button>
                 </div>
              </div>
           </main>

           {/* Quick Sidebar */}
           <aside className={`w-80 ${darkMode ? 'bg-[#0b0e11] border-l-slate-700' : 'bg-slate-50 border-l-slate-200'} border-l p-8 flex flex-col gap-6 shrink-0`}>
              <div className="space-y-6">
                 <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Misiones Activas</h4>
                    <div className="flex flex-col gap-2">
                       <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700 flex items-center gap-3">
                          <Target size={16} className="text-indigo-400" />
                          <span className="text-[10px] font-black uppercase tracking-tight text-slate-300">Sprint de Q1</span>
                       </div>
                    </div>
                 </div>

                 <div>
                    <h4 className={`text-[10px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-[0.2em] mb-4`}>Consola de Comando</h4>
                    <div className={`${darkMode ? 'bg-[#0a0f18]' : 'bg-slate-900'} rounded-2xl p-4 font-mono text-[9px] text-indigo-400 space-y-1`}>
                       <p className="opacity-50"># nexus-terminal-v4</p>
                       <p className="text-white">&gt; agent_status: operational</p>
                       <p className="text-emerald-400">&gt; model: gemini-3-flash</p>
                       <p className="animate-pulse">_</p>
                    </div>
                 </div>
              </div>

              <div className="mt-auto p-6 bg-indigo-900/20 rounded-3xl border border-indigo-900/30">
                 <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck size={16} className="text-indigo-600" />
                    <span className="text-[9px] font-black uppercase text-indigo-700">Sandbox Secure</span>
                 </div>
                 <p className="text-[8px] font-bold text-indigo-600/60 uppercase leading-tight">Cifrado de extremo a extremo en cada iteración.</p>
              </div>
           </aside>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col gap-8 animate-in fade-in duration-700 ${darkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'} rounded-[3rem] border p-10 shadow-sm overflow-hidden`}>
      <div className="flex-1 overflow-y-auto pr-4 scrollbar-hide">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-10">
          {filteredAgents.map((agent, i) => (
            <div 
              key={i} 
              onClick={() => setSelectedAgent(agent)}
              className={`group relative p-4 rounded-3xl border ${darkMode ? 'bg-slate-800 border-slate-700 hover:border-indigo-500 shadow-lg shadow-black/20' : 'bg-white border-slate-100 hover:border-indigo-400 hover:shadow-2xl hover:shadow-indigo-100'} hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between h-full`}
            >
              <div>
                <div className={`p-3 rounded-2xl w-fit mb-3 ${agent.colorClass} bg-opacity-10 transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                  <agent.icon size={20} className={agent.colorClass.replace('bg-', 'text-')} />
                </div>
                <h3 className={`text-sm font-black ${darkMode ? 'text-white' : 'text-slate-900'} mb-1 tracking-tight uppercase`}>{agent.name}</h3>
                <p className={`text-[8px] font-black uppercase tracking-widest mb-2 ${agent.colorClass.replace('bg-', 'text-')}`}>{agent.role}</p>
                <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'} font-medium leading-relaxed line-clamp-3 group-hover:${darkMode ? 'text-slate-200' : 'text-slate-900'} transition-colors`}>
                  {agent.description}
                </p>
              </div>
              
              <div className={`mt-3 pt-3 border-t ${darkMode ? 'border-slate-700' : 'border-slate-50'} flex justify-between items-center`}>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className={`text-[8px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest`}>Activo</span>
                </div>
                <button className="flex items-center gap-1 text-[8px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 transition-all opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0">
                  DESPLEGAR <ChevronRight size={10} />
                </button>
              </div>
            </div>
          ))}
          
          <div className={`p-4 rounded-3xl border-2 border-dashed ${darkMode ? 'border-slate-700 text-slate-600 hover:text-indigo-400 hover:border-indigo-500 hover:bg-indigo-900/10' : 'border-slate-200 text-slate-300 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50'} flex flex-col items-center justify-center transition-all cursor-pointer group min-h-[180px]`}>
            <div className={`p-3 rounded-full border-2 ${darkMode ? 'border-slate-700 group-hover:border-indigo-500 group-hover:bg-slate-800' : 'border-slate-200 group-hover:border-indigo-400 group-hover:bg-white'} mb-2 transition-all`}>
              <TerminalIcon size={20} />
            </div>
            <p className="text-[9px] font-black uppercase tracking-widest">Reclutar</p>
          </div>
        </div>

        {filteredAgents.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-slate-300">
             <Search size={48} className="opacity-10 mb-4" />
             <p className="text-xs font-black uppercase tracking-widest">No se encontraron agentes en la flota</p>
          </div>
        )}
      </div>
    </div>
  );
};
