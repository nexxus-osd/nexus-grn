
import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Cpu, Zap, Activity, MessageSquare, 
  Settings2, Trash2, Plus, ArrowRight,
  ShieldCheck, Brain, Terminal, Send,
  User, CheckCircle2, Globe, Sparkles,
  Loader2, X, Save
} from 'lucide-react';
import { Agent } from '../types';
import { aiService } from '../services/aiBackend';

interface IAAgentsModuleProps {
  agents: Agent[];
  theme: any;
  darkMode?: boolean;
}

export const IAAgentsModule: React.FC<IAAgentsModuleProps> = ({ agents: initialAgents, theme, darkMode }) => {
  const [activeAgents, setActiveAgents] = useState<Agent[]>(initialAgents);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  
  // Chat State
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Management State
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newAgent, setNewAgent] = useState<Partial<Agent>>({ name: '', role: '', model: 'gemini-2.0-flash-exp', instruction: '', status: 'Idle' });

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isThinking]);

  const handleSendMessage = async () => {
    if (!input || !selectedAgent) return;
    
    const userMsg = input;
    setInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsThinking(true);

    try {
      const responseText = await aiService.chat(
        chatHistory,
        userMsg,
        'gemini',
        selectedAgent.model,
        selectedAgent.instruction
      );
      
      setChatHistory(prev => [...prev, { role: 'model', text: responseText }]);

      setChatHistory(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (e) {
      console.error(e);
      setChatHistory(prev => [...prev, { role: 'model', text: 'Error de conexión o cuota excedida.' }]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleCreateAgent = () => {
    if (!newAgent.name || !newAgent.role) return;
    const agent: Agent = {
        id: Date.now().toString(),
        workspaceId: 'default', // Temporary default
        name: newAgent.name,
        role: newAgent.role,
        model: newAgent.model || 'gemini-2.0-flash-exp',
        instruction: newAgent.instruction || 'Eres un asistente útil.',
        status: 'Idle',
        icon: 'Bot', // Default icon string
        capabilities: ['Reasoning', 'Chat']
    };
    setActiveAgents([...activeAgents, agent]);
    setIsCreating(false);
    setNewAgent({ name: '', role: '', model: 'gemini-2.0-flash-exp', instruction: '', status: 'Idle' });
    setSelectedAgent(agent);
    setChatHistory([]);
  };

  const handleUpdateAgent = () => {
      if (!selectedAgent || !newAgent.name) return;
      
      const updatedAgents = activeAgents.map(a => 
         a.id === selectedAgent.id ? { ...a, ...newAgent, id: a.id } as Agent : a
      );
      
      setActiveAgents(updatedAgents);
      setSelectedAgent({ ...selectedAgent, ...newAgent } as Agent);
      setIsEditing(false);
      setNewAgent({ name: '', role: '', model: 'gemini-2.0-flash-exp', instruction: '', status: 'Idle' });
  };

  const handleDeleteAgent = () => {
      if (!selectedAgent) return;
      if (confirm(`¿Estás seguro de eliminar al agente ${selectedAgent.name}?`)) {
          const filtered = activeAgents.filter(a => a.id !== selectedAgent.id);
          setActiveAgents(filtered);
          setSelectedAgent(null);
          setChatHistory([]);
      }
  };

  const startEdit = () => {
      if (!selectedAgent) return;
      setNewAgent(selectedAgent);
      setIsEditing(true);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 animate-in fade-in duration-700 overflow-hidden relative">
      
      {/* Creation/Editing Modal */}
      {(isCreating || isEditing) && (
          <div className={`absolute inset-0 z-50 ${darkMode ? 'bg-slate-950/80' : 'bg-slate-900/40'} backdrop-blur-sm flex items-center justify-center p-4`}>
              <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-2xl'} rounded-4xl p-8 w-full max-w-md border animate-in zoom-in-95 duration-200`}>
                  <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} mb-6 flex items-center gap-2`}>
                      <Bot size={24} className="text-indigo-400" />
                      {isEditing ? 'Reconfigurar Agente' : 'Reclutar Nuevo Agente'}
                  </h3>
                  <div className="space-y-4">
                      <div>
                          <label className={`text-xs font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase ml-1`}>Nombre</label>
                          <input 
                              value={newAgent.name}
                              onChange={e => setNewAgent({...newAgent, name: e.target.value})}
                              className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800 shadow-inner'} border rounded-xl p-3 text-sm font-bold outline-none focus:border-indigo-500`}
                              placeholder="Ej: Architect Prime"
                          />
                      </div>
                      <div>
                          <label className={`text-xs font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase ml-1`}>Rol / Especialidad</label>
                          <input 
                              value={newAgent.role}
                              onChange={e => setNewAgent({...newAgent, role: e.target.value})}
                              className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700 shadow-inner'} border rounded-xl p-3 text-sm font-medium outline-none focus:border-indigo-500`}
                              placeholder="Ej: Experto en Backend NestJS"
                          />
                      </div>
                      <div>
                          <label className={`text-xs font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase ml-1`}>Modelo Neural</label>
                          <select 
                              value={newAgent.model}
                              onChange={e => setNewAgent({...newAgent, model: e.target.value})}
                              className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700 shadow-inner'} border rounded-xl p-3 text-sm font-medium outline-none focus:border-indigo-500 appearance-none`}
                          >
                              <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash Exp (Velocidad)</option>
                              <option value="gemini-1.5-pro">Gemini 1.5 Pro (Razonamiento)</option>
                          </select>
                      </div>
                      <div>
                          <label className={`text-xs font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase ml-1`}>Instrucción del Sistema</label>
                          <textarea 
                              value={newAgent.instruction}
                              onChange={e => setNewAgent({...newAgent, instruction: e.target.value})}
                              className={`w-full h-32 ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700 shadow-inner'} border rounded-xl p-3 text-sm font-medium outline-none focus:border-indigo-500 resize-none`}
                              placeholder="Define la personalidad y reglas del agente..."
                          />
                      </div>
                       <div className="flex gap-3 pt-4">
                           <button onClick={() => { setIsCreating(false); setIsEditing(false); }} className={`flex-1 py-3 ${darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'} rounded-xl font-bold text-xs uppercase tracking-widest transition-all`}>Cancelar</button>
                          <button onClick={isEditing ? handleUpdateAgent : handleCreateAgent} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg">
                              {isEditing ? 'Guardar Cambios' : 'Reclutar Agente'}
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Fleet Sidebar */}
      <aside className="w-full lg:w-80 flex flex-col gap-4 overflow-hidden shrink-0">
        <div className={`${darkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-200 shadow-md shadow-slate-200/50'} p-6 rounded-[2.5rem] border shadow-sm flex-1 flex flex-col overflow-hidden`}>
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Globe size={14} /> Flota de Agentes
              </h3>
              <span className="text-[9px] font-black text-indigo-400 bg-indigo-900/30 px-2 py-0.5 rounded-lg border border-indigo-500/30">
                {activeAgents.length} Activos
              </span>
           </div>
           <div className="space-y-3 overflow-y-auto scrollbar-hide flex-1">
              {activeAgents.map(agent => (
                <div 
                  key={agent.id}
                   onClick={() => {setSelectedAgent(agent); setChatHistory([]);}}
                   className={`p-4 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden ${
                     selectedAgent?.id === agent.id 
                       ? 'bg-indigo-600 text-white border-transparent shadow-xl ring-2 ring-indigo-900/50 ring-offset-2 ' + (darkMode ? 'ring-offset-slate-800' : 'ring-offset-white')
                       : (darkMode ? 'bg-slate-900/50 border-slate-700 hover:bg-slate-900' : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md shadow-sm') + ' text-slate-500 hover:border-indigo-500'
                   }`}
                 >
                   <div className="flex items-center gap-3 relative z-10">
                       <div className={`p-2 rounded-xl transition-all ${selectedAgent?.id === agent.id ? 'bg-white/20 animate-glow' : (darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm') + ' text-indigo-400 border'}`}>
                          <Bot size={18} />
                       </div>
                       <div className="flex-1 min-w-0">
                          <h4 className={`text-xs font-black truncate ${selectedAgent?.id === agent.id ? 'text-white' : (darkMode ? 'text-slate-200' : 'text-slate-800')}`}>{agent.name}</h4>
                          <h4 className={`text-[9px] font-bold uppercase tracking-tight truncate ${selectedAgent?.id === agent.id ? 'text-white/70' : (darkMode ? 'text-slate-500' : 'text-slate-400')}`}>{agent.role}</h4>
                       </div>
                      <div className={`w-2 h-2 rounded-full ${agent.status === 'Idle' ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                   </div>
                   <Zap className={`absolute -right-2 -bottom-2 opacity-5 ${selectedAgent?.id === agent.id ? 'text-white' : 'text-indigo-900'}`} size={60} />
                </div>
              ))}
           </div>
            <button 
              onClick={() => { setIsCreating(true); setNewAgent({ name: '', role: '', model: 'gemini-2.0-flash-exp', instruction: '', status: 'Idle' }); }}
              className={`mt-6 w-full py-3 ${darkMode ? 'bg-slate-900 hover:bg-black' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'} text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl`}
            >
              <Plus size={14} /> Reclutar Agente
            </button>
        </div>

        <div className={`p-6 rounded-[2.5rem] border ${darkMode ? 'bg-indigo-900/20 border-indigo-900/30 text-indigo-400' : 'bg-indigo-50 border-indigo-100 text-indigo-700'}`}>
           <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={16} />
              <h4 className="text-[10px] font-black uppercase tracking-widest">Protocolo de Seguridad</h4>
           </div>
           <p className="text-[9px] font-bold leading-relaxed opacity-70 uppercase tracking-tight">
             Todos los agentes operan bajo sandbox nivel 4. Encriptación Nexus de punto a punto.
           </p>
        </div>
      </aside>

      {/* Control Console */}
      <div className={`flex-1 ${darkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-[3rem] border shadow-sm overflow-hidden flex flex-col`}>
        {selectedAgent ? (
          <>
            <header className={`px-8 py-6 border-b ${darkMode ? 'border-slate-700' : 'border-slate-100 bg-slate-50/50'} flex items-center justify-between`}>
               <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl bg-indigo-600 text-white shadow-lg ${isThinking ? 'animate-glow' : ''}`}>
                     <Terminal size={24} />
                  </div>
                  <div>
                    <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tight flex items-center gap-2`}>
                      Console: {selectedAgent.name} <Sparkles size={16} className="text-amber-500" />
                    </h3>
                    <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-black uppercase tracking-widest flex items-center gap-2`}>
                      <Cpu size={12} /> {selectedAgent.model} • Status: {isThinking ? 'Thinking...' : selectedAgent.status}
                    </p>
                  </div>
               </div>
                <div className="flex gap-2">
                   <button onClick={startEdit} className={`p-2.5 rounded-xl transition-all border border-transparent ${darkMode ? 'text-slate-500 hover:text-indigo-400 hover:bg-slate-700 hover:border-slate-600' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100 hover:border-slate-200'}`}><Settings2 size={18}/></button>
                   <button onClick={handleDeleteAgent} className={`p-2.5 rounded-xl transition-all border border-transparent ${darkMode ? 'text-slate-500 hover:text-rose-500 hover:bg-slate-700 hover:border-slate-600' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100'}`}><Trash2 size={18}/></button>
                </div>
            </header>

            <div className={`flex-1 overflow-y-auto p-8 space-y-6 ${darkMode ? '' : 'bg-slate-50/20'} scrollbar-hide`}>
                {chatHistory.length === 0 && !isThinking && (
                  <div className={`h-full flex flex-col items-center justify-center ${darkMode ? 'text-slate-300' : 'text-slate-400'} space-y-4`}>
                     <Brain size={64} className="opacity-10" />
                     <p className="text-[10px] font-black uppercase tracking-[0.2em]">Agente Inicializado. Esperando comandos.</p>
                  </div>
                )}
               {chatHistory.map((chat, idx) => (
                  <div key={idx} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                     <div className={`max-w-[80%] p-5 rounded-4xl text-sm shadow-sm ${
                       chat.role === 'user' 
                         ? 'bg-indigo-600 text-white rounded-tr-none' 
                         : (darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-100 text-slate-700') + ' border rounded-tl-none font-medium leading-relaxed whitespace-pre-wrap'
                     }`}>
                        {chat.text}
                     </div>
                  </div>
               ))}
                {isThinking && (
                  <div className="flex justify-start animate-in fade-in slide-in-from-left-2 duration-300">
                     <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} p-6 rounded-4xl rounded-tl-none flex flex-col gap-3 min-w-[300px]`}>
                       <div className="flex items-center gap-3 mb-2">
                          <Loader2 className="animate-spin text-indigo-600" size={16} />
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sincronizando Red Neuronal...</span>
                       </div>
                       <div className="space-y-2">
                          <div className="h-3 w-full animate-shimmer rounded-full" />
                          <div className="h-3 w-[85%] animate-shimmer rounded-full" />
                          <div className="h-3 w-[90%] animate-shimmer rounded-full" />
                       </div>
                    </div>
                 </div>
               )}
               <div ref={chatBottomRef} />
            </div>

            <div className={`p-6 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100 bg-slate-50/50'}`}>
                <div className="relative group">
                   <input 
                     value={input}
                     onChange={e => setInput(e.target.value)}
                     onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                     autoFocus
                     placeholder={`Asigna una misión a ${selectedAgent.name}...`}
                     className={`w-full ${darkMode ? 'bg-slate-800 border-2 border-slate-700 text-white focus:bg-slate-950' : 'bg-white border-2 border-slate-200 text-slate-800 focus:bg-slate-50'} rounded-4xl pl-8 pr-16 py-5 text-sm font-medium outline-none focus:border-indigo-500 transition-all shadow-inner placeholder:text-slate-400 ${isThinking ? 'opacity-50 cursor-not-allowed' : ''}`}
                     disabled={isThinking}
                   />
                  <button 
                    onClick={handleSendMessage}
                    disabled={!input || isThinking}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl disabled:opacity-30 active:scale-95 ${isThinking ? 'animate-glow' : ''}`}
                  >
                    <Send size={20} />
                  </button>
               </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-20 text-center space-y-6">
             <div className={`w-32 h-32 rounded-full ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-600' : 'bg-slate-100 border-slate-200 text-slate-300'} border flex items-center justify-center`}>
                <Bot size={64} />
             </div>
             <div className="space-y-2">
                <h3 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-800'} tracking-tighter uppercase`}>Selecciona un Agente</h3>
                <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold uppercase tracking-widest max-w-sm`}>
                  Despliega una consciencia artificial de la flota para comenzar operaciones autónomas.
                </p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
