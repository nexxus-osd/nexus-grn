
import React, { useState, useRef, useEffect } from 'react';
import { 
  FlaskConical, Atom, Zap, 
  MessageSquare, Users, Play, Plus, 
  Trash2, Settings, ChevronRight, Save, 
  Hexagon, Bot, Link2, Share2, ZoomIn, 
  Terminal, Activity, Sparkles, Database,
  Cpu, Workflow, Network
} from 'lucide-react';
import { Agent } from '../types';
import { aiService } from '../services/aiBackend';

interface LaboratoryModuleProps {
  theme: any;
  workspaceId: string;
  darkMode?: boolean;
}

interface LabAgent extends Agent {
  position?: { x: number; y: number };
  connectedTo?: string[];
  contextData?: string;
  isProcessing?: boolean;
}

interface LabSession {
  id: string;
  name: string;
  description: string;
  agents: LabAgent[];
  logs: { 
    id: string; 
    agentId?: string; 
    timestamp: string; 
    type: 'info' | 'message' | 'error' | 'success'; 
    content: string 
  }[];
  status: 'idle' | 'running' | 'completed';
}

export const LaboratoryModule: React.FC<LaboratoryModuleProps> = ({ theme, workspaceId, darkMode }) => {
  const [sessions, setSessions] = useState<LabSession[]>([]);
  const [activeSession, setActiveSession] = useState<LabSession | null>(null);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [newSessionData, setNewSessionData] = useState({ name: '', description: '' });
  
  // Interaction State
  const [promptInput, setPromptInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<LabAgent | null>(null);

  // Agent Creation
  const [isAddingAgent, setIsAddingAgent] = useState(false);
  const [newAgentData, setNewAgentData] = useState<Partial<LabAgent>>({
    name: '',
    role: '',
    instruction: '',
    model: 'gemini-2.0-flash-exp'
  });

  const handleCreateSession = () => {
    if (!newSessionData.name) return;
    const newSession: LabSession = {
      id: `lab-${Date.now()}`,
      name: newSessionData.name,
      description: newSessionData.description,
      agents: [],
      logs: [],
      status: 'idle'
    };
    setSessions([...sessions, newSession]);
    setActiveSession(newSession);
    setIsCreatingSession(false);
    setNewSessionData({ name: '', description: '' });
  };

  const handleAddAgent = () => {
    if (!activeSession || !newAgentData.name) return;
    const agent: LabAgent = {
      id: `la-${Date.now()}`,
      workspaceId,
      name: newAgentData.name || 'Agente de Prueba',
      role: newAgentData.role || 'General',
      status: 'Idle',
      instruction: newAgentData.instruction || 'Eres un asistente de laboratorio IA.',
      icon: 'Bot',
      model: newAgentData.model || 'gemini-2.0-flash-exp',
      position: { x: Math.random() * 400 + 50, y: Math.random() * 400 + 50 },
      connectedTo: []
    };
    
    const updatedSession = {
      ...activeSession,
      agents: [...activeSession.agents, agent],
      logs: [...activeSession.logs, {
        id: `l-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'info' as const,
        content: `Agente inicilizado: ${agent.name} (${agent.role})`
      }]
    };
    
    setSessions(prev => prev.map(s => s.id === activeSession.id ? updatedSession : s));
    setActiveSession(updatedSession);
    setIsAddingAgent(false);
    setNewAgentData({ name: '', role: '', instruction: '', model: 'gemini-2.0-flash-exp' });
  };

  const executeExperiment = async () => {
    if (!activeSession || !promptInput || activeSession.agents.length === 0) return;
    setIsProcessing(true);
    
    // Add User Prompt Log
    let updatedSession = {
      ...activeSession,
      status: 'running' as const,
      logs: [...activeSession.logs, {
        id: `l-${Date.now()}-u`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'info' as const,
        content: `USER INSTRUCTION: ${promptInput}`
      }]
    };
    setActiveSession(updatedSession);
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));


    try {
      // Sequential Execution for now (Basic Chain)
      // TODO: Implement complex graph execution based on 'connectedTo'
      
      let context = `Objetivo del Experimento: ${promptInput}\n\n`;
      let currentLog = [...updatedSession.logs];

      for (const agent of updatedSession.agents) {
        // Agent Thinking Log
        currentLog.push({
            id: `l-${Date.now()}-${agent.id}-think`,
            agentId: agent.id,
            timestamp: new Date().toLocaleTimeString(),
            type: 'info',
            content: `${agent.name} is thinking...`
        });
        // Update logs to show thinking
        setSessions(prev => prev.map(s => s.id === updatedSession.id ? { ...s, logs: [...currentLog] } : s));

        // API Call
        try {
          const responseText = await aiService.chat(
             [], // We could pass conversation history if we tracked it per agent or global context
             `${context} \n Instructions: ${agent.instruction}`,
             'gemini',
             agent.model || 'gemini-2.0-flash-exp'
          );

          context += `\nOutput from ${agent.name} (${agent.role}):\n${responseText}\n`;
          
          currentLog.push({
            id: `l-${Date.now()}-${agent.id}-resp`,
            agentId: agent.id,
            timestamp: new Date().toLocaleTimeString(),
            type: 'success',
            content: `${agent.name}: ${responseText}`
          });
        } catch (err: any) {
           currentLog.push({
            id: `l-${Date.now()}-${agent.id}-err`,
            agentId: agent.id,
            timestamp: new Date().toLocaleTimeString(),
            type: 'error',
            content: `Error from ${agent.name}: ${err.message}`
          });
        }
        
        updatedSession = { ...updatedSession, logs: currentLog };
        setActiveSession(updatedSession);
        // Small delay for visual effect
        await new Promise(r => setTimeout(r, 800));
      }

    } catch (e) {
        console.error("Experiment Failed", e);
    } finally {
        setIsProcessing(false);
        const finalSession = { 
            ...updatedSession, 
            status: 'completed' as const,
            logs: [...updatedSession.logs, {
                id: `l-${Date.now()}-end`,
                timestamp: new Date().toLocaleTimeString(),
                type: 'info' as const,
                content: 'Experimento finalizado.'
            }]
        };
        setActiveSession(finalSession);
        setSessions(prev => prev.map(s => s.id === finalSession.id ? finalSession : s));
    }
  };

  return (
    <div className={`h-full flex flex-col gap-6 animate-in fade-in duration-700 ${darkMode ? 'bg-slate-950/20' : 'bg-slate-50/20'}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
         <div>
            <h2 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tighter flex items-center gap-3`}>
               <FlaskConical className="text-indigo-400" /> Nexus Laboratory
            </h2>
            <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold uppercase tracking-widest pl-1`}>Entorno de Pruebas y Simulación Multi-Agente</p>
         </div>
         <div className="flex gap-3">
             <button 
               onClick={() => setIsCreatingSession(true)}
               className={`flex items-center gap-2 px-6 py-2 ${darkMode ? 'bg-slate-700 text-white border-slate-600 hover:bg-slate-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'} rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg border`}
             >
                <Plus size={14} /> Nueva Sesión
             </button>
         </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex gap-6 overflow-hidden">
         
         {/* Sidebar: Session List */}
         <aside className="w-64 flex flex-col gap-4 shrink-0">
            <div className={`flex-1 overflow-hidden flex flex-col ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-3xl border p-4 shadow-sm`}>
               <h3 className={`text-[10px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-4 flex items-center gap-2`}>
                 <Activity size={14} /> Historial de Pruebas
               </h3>
               <div className="flex-1 overflow-y-auto scrollbar-hide space-y-2">
                  {sessions.map(s => (
                    <div 
                  key={s.id} 
                  onClick={() => setActiveSession(s)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all group ${
                    activeSession?.id === s.id 
                      ? 'bg-indigo-600 text-white border-transparent shadow-md' 
                      : (darkMode ? 'bg-slate-900/50 border-slate-700 hover:bg-slate-800/80 shadow-black/20' : 'bg-slate-50 border-slate-100 hover:bg-white shadow-slate-100') + ' border hover:border-indigo-500/50'
                  }`}
                >
                   <div className="flex justify-between items-start mb-1">
                      <h4 className={`text-xs font-black uppercase tracking-tight line-clamp-1 ${activeSession?.id === s.id ? 'text-white' : (darkMode ? 'text-slate-200' : 'text-slate-900')}`}>{s.name}</h4>
                      <span className={`w-2 h-2 rounded-full ${s.status === 'running' ? 'bg-amber-400 animate-pulse' : s.status === 'completed' ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                   </div>
                   <p className={`text-[9px] font-medium opacity-70 line-clamp-2 ${activeSession?.id === s.id ? 'text-indigo-100' : (darkMode ? 'text-slate-500' : 'text-slate-400')}`}>{s.description || 'Sin descripción'}</p>
                   <div className="mt-2 flex items-center gap-3 opacity-60 text-[8px] font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1"><Bot size={10}/> {s.agents.length}</span>
                      <span className="flex items-center gap-1"><Database size={10}/> {s.logs.length} Logs</span>
                   </div>
                </div>
                  ))}
                  {sessions.length === 0 && (
                    <div className="py-10 text-center opacity-40">
                       <Atom size={40} className="mx-auto mb-2" />
                       <p className="text-[9px] font-black uppercase tracking-widest">Sin Experimentos</p>
                    </div>
                  )}
               </div>
            </div>
         </aside>

         {/* Middle: Canvas / Config */}
         <main className={`flex-1 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-[3rem] border shadow-sm overflow-hidden flex flex-col relative`}>
            {activeSession ? (
                <>
                   {/* Top Bar */}
                   <div className={`px-8 py-6 border-b ${darkMode ? 'border-slate-700 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'} flex items-center justify-between`}>
                      <div>
                         <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tight`}>{activeSession.name}</h3>
                         <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold uppercase tracking-widest`}>{activeSession.description}</p>
                      </div>
                      <div className="flex gap-2">
                         <button 
                           onClick={() => setIsAddingAgent(true)} 
                           className={`flex items-center gap-2 px-4 py-2 ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-300 hover:border-indigo-400 hover:text-indigo-300' : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-500 hover:text-indigo-600'} rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border`}
                         >
                            <Plus size={12} /> Añadir Agente
                         </button>
                         <button className={`p-2.5 ${darkMode ? 'text-slate-500 hover:text-indigo-400 hover:bg-slate-700' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'} rounded-xl transition-all`}><Settings size={18}/></button>
                      </div>
                   </div>

                   {/* Agents Visualization (Graph Placeholder) */}
                   <div className={`flex-1 relative ${darkMode ? 'bg-slate-950/40' : 'bg-slate-100/40'} overflow-hidden group`}>
                      <div className="absolute inset-0 opacity-[0.03] pattern-grid-lg pointer-events-none" />
                      
                      {/* Connection Lines (Placeholder) */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                         {/* TODO: Draw lines between connected agents */}
                      </svg>

                      <div className="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10">
                         {activeSession.agents.map((agent, i) => (
                           <div key={agent.id} className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} p-5 rounded-4xl border hover:border-indigo-500 transition-all cursor-move animate-in zoom-in-50 duration-500`}>
                               <div className="flex items-center justify-between mb-4">
                                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
                                     <Bot size={20} />
                                  </div>
                                  <div className="flex gap-1">
                                     <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-300 hover:text-indigo-500"><Link2 size={14} /></button>
                                     <button className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-300 hover:text-rose-500"><Trash2 size={14} /></button>
                                  </div>
                               </div>
                               <h4 className={`font-black text-sm ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tight mb-1`}>{agent.name}</h4>
                               <p className={`text-[9px] font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-3`}>{agent.role}</p>
                               <div className={`${darkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'} p-3 rounded-xl border`}>
                                  <p className={`text-[9px] ${darkMode ? 'text-slate-400' : 'text-slate-600'} font-medium line-clamp-3 leading-relaxed`}>{agent.instruction}</p>
                               </div>
                           </div>
                         ))}
                         
                         {/* Empty State / Dropzone */}
                         {activeSession.agents.length === 0 && (
                            <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-600 border-4 border-dashed border-slate-700 rounded-[3rem]">
                               <Network size={64} className="opacity-10 mb-4" />
                               <p className="text-xs font-black uppercase tracking-widest">Espacio Cuántico Vacío</p>
                               <p className="text-[9px] font-medium mt-2 text-slate-500">Añade nodos de inteligencia para comenzar</p>
                            </div>
                         )}
                      </div>
                   </div>

                   {/* Footer Prompt */}
                   <div className={`p-6 border-t ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.05)]'} shrink-0`}>
                      <div className="relative flex gap-4 max-w-4xl mx-auto items-end">
                          <div className="flex-1 space-y-2">
                             <label className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest ml-1`}>Prompt de Experimento / Instrucción Inicial</label>
                             <textarea 
                               value={promptInput}
                               onChange={e => setPromptInput(e.target.value)}
                               placeholder="Ej: Debatan sobre las implicaciones éticas de la IA sintiente..."
                               className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white focus:bg-slate-950' : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white'} border-2 rounded-2xl p-4 text-sm font-medium outline-none focus:border-indigo-400 resize-none h-20 transition-all placeholder:text-slate-400`}
                             />
                          </div>
                         <button 
                           onClick={executeExperiment}
                           disabled={isProcessing || activeSession.agents.length === 0 || !promptInput}
                           className="h-20 px-8 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-2"
                         >
                            {isProcessing ? <Zap className="animate-pulse" size={24} /> : <Play size={24} fill="currentColor" />}
                            {isProcessing ? 'Procesando...' : 'Ejecutar'}
                         </button>
                      </div>
                   </div>
                </>
            ) : (
                 <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-20 text-center">
                    <FlaskConical size={100} className={`mb-6 ${darkMode ? 'opacity-10' : 'opacity-5 text-slate-900'}`} />
                    <h3 className={`text-2xl font-black uppercase tracking-tighter ${darkMode ? 'text-slate-400' : 'text-slate-700'}`}>Selecciona o Crea un Experimento</h3>
                    <p className={`text-xs font-bold uppercase tracking-widest max-w-md mt-2 leading-relaxed ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Configura entornos aislados para probar interacciones complejas entre múltiples entidades de IA.</p>
                 </div>
             )}
          </main>
         
         {/* Right: Console/Logs */}
         {activeSession && (
             <aside className={`w-80 ${darkMode ? 'bg-slate-900' : 'bg-slate-800'} rounded-3xl p-6 text-white shrink-0 flex flex-col overflow-hidden shadow-2xl border ${darkMode ? 'border-slate-800' : 'border-slate-700'}`}>
                <div className="flex items-center gap-3 mb-6 shrink-0">
                   <Terminal size={18} className="text-emerald-400" />
                   <h3 className="text-[10px] font-black uppercase tracking-widest">Consola de Salida</h3>
                </div>
                <div className="flex-1 overflow-y-auto space-y-4 font-mono text-[10px] scrollbar-hide">
                   {activeSession.logs.map(log => (
                     <div key={log.id} className="animate-in slide-in-from-right-2 duration-300">
                        <div className="flex items-center gap-2 opacity-40 mb-1">
                           <span>[{log.timestamp}]</span>
                           {log.agentId && <span className="text-indigo-400 font-bold uppercase">{activeSession.agents.find(a => a.id === log.agentId)?.name}</span>}
                        </div>
                        <div className={`p-3 rounded-xl border leading-relaxed ${
                            log.type === 'error' ? 'bg-rose-900/20 border-rose-800 text-rose-200' : 
                            log.type === 'success' ? 'bg-emerald-900/20 border-emerald-800 text-emerald-200' :
                            log.type === 'message' ? 'bg-indigo-900/20 border-indigo-800 text-indigo-200' :
                            'bg-slate-800/50 border-slate-800 text-slate-300'
                        }`}>
                           {log.content}
                        </div>
                     </div>
                   ))}
                    {activeSession.logs.length === 0 && <span className="opacity-30 italic">Esperando ejecución...</span>}
                 </div>
              </aside>
          )}

      </div>

      {/* MODAL: ADD SESSION */}
      {isCreatingSession && (
         <div className={`fixed inset-0 z-100 ${darkMode ? 'bg-slate-950/80' : 'bg-slate-900/40'} backdrop-blur-sm flex items-center justify-center p-4`}>
            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border rounded-4xl w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95`}>
               <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tight mb-6 flex items-center gap-2`}>
                  <FlaskConical size={24} className="text-indigo-400" /> Nueva Sesión de Laboratorio
               </h3>
               <div className="space-y-4">
                  <div>
                     <label className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest ml-1`}>Nombre del Experimento</label>
                     <input 
                       autoFocus
                       value={newSessionData.name}
                       onChange={e => setNewSessionData({...newSessionData, name: e.target.value})}
                       className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'} border-2 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-indigo-400 placeholder:text-slate-400`}
                       placeholder="Ej: Debate Filosófico Multi-Agente"
                     />
                  </div>
                  <div>
                     <label className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest ml-1`}>Descripción</label>
                     <textarea 
                       value={newSessionData.description}
                       onChange={e => setNewSessionData({...newSessionData, description: e.target.value})}
                       className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'} border-2 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-indigo-400 resize-none h-24 placeholder:text-slate-400`}
                       placeholder="Objetivos de la prueba..."
                     />
                  </div>
                  <div className="flex gap-3 pt-2">
                     <button onClick={() => setIsCreatingSession(false)} className={`flex-1 py-3 ${darkMode ? 'bg-slate-700 text-slate-400 hover:bg-slate-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'} rounded-xl text-[10px] font-black uppercase tracking-widest transition-all`}>Cancelar</button>
                     <button onClick={handleCreateSession} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg transition-all">Crear Sesión</button>
                  </div>
               </div>
            </div>
         </div>
      )}

      {/* MODAL: ADD AGENT TO LAB */}
      {isAddingAgent && (
         <div className={`fixed inset-0 z-100 ${darkMode ? 'bg-slate-950/80' : 'bg-slate-900/40'} backdrop-blur-sm flex items-center justify-center p-4`}>
            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border rounded-4xl w-full max-w-lg p-8 shadow-2xl animate-in zoom-in-95`}>
               <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tight mb-6 flex items-center gap-2`}>
                  <Bot size={24} className="text-indigo-400" /> Configurar Agente de Prueba
               </h3>
               <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest ml-1`}>Nombre</label>
                        <input 
                          value={newAgentData.name}
                          onChange={e => setNewAgentData({...newAgentData, name: e.target.value})}
                          className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'} border-2 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-indigo-400 placeholder:text-slate-400`}
                          placeholder="Ej: Logic Unit Alpha"
                        />
                     </div>
                     <div>
                        <label className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest ml-1`}>Rol</label>
                        <input 
                          value={newAgentData.role}
                          onChange={e => setNewAgentData({...newAgentData, role: e.target.value})}
                          className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'} border-2 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-indigo-400 placeholder:text-slate-400`}
                          placeholder="Ej: Validador Lógico"
                        />
                     </div>
                  </div>
                  <div>
                     <label className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest ml-1`}>Modelo</label>
                     <select 
                       value={newAgentData.model} 
                       onChange={e => setNewAgentData({...newAgentData, model: e.target.value})}
                       className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'} border-2 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-indigo-400 appearance-none`}
                     >
                        <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash (Fast)</option>
                        <option value="gemini-1.5-pro">Gemini 1.5 Pro (Reasoning)</option>
                     </select>
                  </div>
                  <div>
                     <label className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest ml-1`}>Instrucción del Sistema (System Prompt)</label>
                     <textarea 
                       value={newAgentData.instruction}
                       onChange={e => setNewAgentData({...newAgentData, instruction: e.target.value})}
                       className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'} border-2 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-indigo-400 resize-none h-32 placeholder:text-slate-400`}
                       placeholder="Define cómo debe comportarse este agente..."
                     />
                  </div>
                  <div className="flex gap-3 pt-2">
                     <button onClick={() => setIsAddingAgent(false)} className={`flex-1 py-3 ${darkMode ? 'bg-slate-700 text-slate-400 hover:bg-slate-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'} rounded-xl text-[10px] font-black uppercase tracking-widest transition-all`}>Cancelar</button>
                     <button onClick={handleAddAgent} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg transition-all">Añadir al Lab</button>
                  </div>
               </div>
            </div>
         </div>
      )}

    </div>
  );
};
