
import React, { useState } from 'react';
import { 
  Code2, Plus, Terminal, Users, Cpu, Sparkles, 
  ChevronRight, Trash2, Bot, ShieldCheck, 
  CheckCircle2, X, Loader2, Zap, Layout,
  Layers, Settings2, Laptop, Check, UserCircle2, 
  MessageSquare, Edit3, Save, PlusCircle, UserPlus,
  AlertTriangle, ArrowLeft, Target, Map, Flag
} from 'lucide-react';
import { SoftTechProject, SoftTechAgent, SoftTechTeam, CustomField } from '../types';
import { generateSoftTechRoadmap } from '../services/geminiService';

interface SoftTechModuleProps {
  workspaceId: string;
  projects: SoftTechProject[];
  onSaveProject: (p: SoftTechProject) => void;
  theme: any;
  darkMode?: boolean;
}

const INITIAL_AGENTS: SoftTechAgent[] = [
  {
    id: 'sta-1',
    name: 'Archimedes',
    role: 'System Architect',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Archimedes',
    icon: 'Layers',
    prompt: 'Eres el Arquitecto de Sistemas Principal. Tu misión es definir la estructura modular, diagramas de flujo y selección de stack tecnológico optimizado para escalabilidad.',
    customFields: [{ id: 'f1', name: 'Nivel', value: 'Senior Principal' }]
  },
  {
    id: 'sta-2',
    name: 'Atlas',
    role: 'Backend Core',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Atlas',
    icon: 'Database',
    prompt: 'Especialista en lógica de servidor, APIs REST/GraphQL y optimización de bases de datos. Te encargas de la seguridad, autenticación y persistencia de datos.',
    customFields: [{ id: 'f2', name: 'Stack', value: 'Node/Go/Python' }]
  },
  {
    id: 'sta-3',
    name: 'Vinci',
    role: 'Frontend Dev',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Vinci',
    icon: 'Laptop',
    prompt: 'Artesano de interfaces de usuario. Tu foco es la reactividad, UX/UI impecable y performance en el lado del cliente usando frameworks modernos.',
    customFields: [{ id: 'f3', name: 'Lib', value: 'React/Vue/Tailwind' }]
  },
  {
    id: 'sta-4',
    name: 'Shield',
    role: 'QA & Security',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Shield',
    icon: 'ShieldCheck',
    prompt: 'Guardián del código. Realizas pruebas unitarias, de integración y auditorías de seguridad constantes para garantizar despliegues sin errores.',
    customFields: [{ id: 'f4', name: 'Audit', value: 'Full Stack Scan' }]
  },
  {
    id: 'sta-5',
    name: 'Orbiter',
    role: 'DevOps Engine',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Orbiter',
    icon: 'Cpu',
    prompt: 'Maestro del despliegue. Automatizas pipelines CI/CD, gestión de contenedores Docker/K8s y monitoreo de infraestructura cloud.',
    customFields: [{ id: 'f5', name: 'Cloud', value: 'AWS/GCP/Azure' }]
  }
];

export const SoftTechModule: React.FC<SoftTechModuleProps> = ({ workspaceId, projects, onSaveProject, theme, darkMode }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAgentManagerOpen, setIsAgentManagerOpen] = useState(false);
  const [isForging, setIsForging] = useState(false);
  const [agents, setAgents] = useState<SoftTechAgent[]>(INITIAL_AGENTS);
  
  const [teams, setTeams] = useState<SoftTechTeam[]>([]);
  const [editingTeam, setEditingTeam] = useState<SoftTechTeam | null>(null);
  const [managerView, setManagerView] = useState<'agents' | 'teams'>('agents');
  const [squadView, setSquadView] = useState<'agents' | 'teams'>('agents');
  const [editingAgent, setEditingAgent] = useState<SoftTechAgent | null>(null);
  const [selectedProject, setSelectedProject] = useState<SoftTechProject | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    selectedAgents: [] as string[]
  });

  const handleToggleAgentSelection = (id: string) => {
    setFormData(prev => ({
      ...prev,
      selectedAgents: prev.selectedAgents.includes(id) 
        ? prev.selectedAgents.filter(a => a !== id)
        : [...prev.selectedAgents, id]
    }));
  };

  const handleStartDevelopment = async () => {
    if (!formData.name || formData.selectedAgents.length === 0) return;
    
    setIsForging(true);
    
    try {
      const selectedAgentsData = agents.filter(a => formData.selectedAgents.includes(a.id));
      const roadmap = await generateSoftTechRoadmap(formData.name, formData.description, selectedAgentsData);
      
      const newProj: SoftTechProject = {
        id: `stp-${Date.now()}`,
        workspaceId,
        name: formData.name,
        description: formData.description,
        selectedAgentIds: formData.selectedAgents,
        status: 'Planning',
        progress: 0,
        createdAt: new Date().toISOString().split('T')[0],
        roadmap
      };
      
      onSaveProject(newProj);
      setIsForging(false);
      setIsModalOpen(false);
      setFormData({ name: '', description: '', selectedAgents: [] });
    } catch (e) {
      console.error("Development forge failed", e);
      setIsForging(false);
    }
  };

  const RoadmapView = ({ project }: { project: SoftTechProject }) => (
    <div className="flex-1 flex flex-col gap-6 animate-in slide-in-from-right duration-300">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => setSelectedProject(null)} className={`p-2.5 border rounded-xl shadow-sm ${darkMode ? 'bg-slate-800 border-slate-600 text-slate-300 hover:text-indigo-400 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-white border-slate-200 text-slate-400 hover:text-indigo-600'}`}>
            <ArrowLeft size={18} />
          </button>
          <div>
            <h3 className={`text-xl font-black tracking-tight uppercase ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{project.name} • ROADMAP IA</h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Planificación de Ingeniería Generada por Gemini</p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide space-y-6 pb-10">
        {project.roadmap?.map((phase, idx) => (
          <div key={idx} className={`border rounded-[2.5rem] p-8 shadow-sm hover:border-indigo-400 transition-all group ${darkMode ? 'bg-[#131823] border-slate-600' : 'bg-white border-slate-200'}`}>
            <div className="flex items-start gap-6">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-lg group-hover:scale-110 transition-transform">
                   {idx + 1}
                </div>
                {idx !== project.roadmap!.length - 1 && <div className={`w-0.5 h-20 my-2 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />}
              </div>
              <div className="flex-1">
                <h4 className={`text-lg font-black uppercase tracking-tight mb-2 ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{phase.phase}</h4>
                <p className={`text-sm font-medium leading-relaxed mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{phase.description}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {phase.milestones.map((m, i) => (
                    <div key={i} className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${darkMode ? 'bg-slate-900 border-slate-700 group-hover:bg-slate-800' : 'bg-slate-50 border-slate-100 group-hover:bg-white'}`}>
                       <Flag size={14} className="text-indigo-400 mt-1 shrink-0" />
                       <p className={`text-[10px] font-bold uppercase tracking-tight ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{m}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const handleAddAgent = () => {
    const newId = `sta-${Date.now()}`;
    const newAgent: SoftTechAgent = {
      id: newId,
      name: 'Nuevo Agente IA',
      role: 'Especialista',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${newId}`,
      icon: 'Bot',
      prompt: 'Define aquí las instrucciones maestras para este agente...',
      customFields: []
    };
    setAgents([...agents, newAgent]);
    setEditingAgent(newAgent);
  };

  const handleDeleteAgent = (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este agente?')) {
      setAgents(agents.filter(a => a.id !== id));
      if (editingAgent?.id === id) setEditingAgent(null);
    }
  };

  const handleUpdateAgent = (agentId: string, updates: Partial<SoftTechAgent>) => {
    setAgents(prev => prev.map(a => a.id === agentId ? { ...a, ...updates } : a));
  };

  const handleAddTeam = () => {
    const newId = `stt-${Date.now()}`;
    const newTeam: SoftTechTeam = {
      id: newId,
      name: 'Nuevo Equipo',
      description: 'Descripción del equipo...',
      icon: 'Users',
      agentIds: []
    };
    setTeams([...teams, newTeam]);
    setEditingTeam(newTeam);
    setManagerView('teams');
  };

  const handleUpdateTeam = (teamId: string, updates: Partial<SoftTechTeam>) => {
    setTeams(prev => prev.map(t => t.id === teamId ? { ...t, ...updates } : t));
  };

  const handleDeleteTeam = (id: string) => {
    if (window.confirm('¿Eliminar este equipo?')) {
      setTeams(teams.filter(t => t.id !== id));
      if (editingTeam?.id === id) setEditingTeam(null);
    }
  };

  if (selectedProject) return <RoadmapView project={selectedProject} />;

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
      
      {/* Header Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={`lg:col-span-2 p-6 rounded-3xl border shadow-sm flex items-center justify-between group overflow-hidden relative ${darkMode ? 'bg-[#131823] border-slate-800' : 'bg-white border-slate-200'}`}>
           <div className="relative z-10">
              <h3 className={`text-xl font-black tracking-tight flex items-center gap-2 uppercase ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                <Terminal size={20} className="text-indigo-600" /> Ingeniería Soft Tech
              </h3>
              <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${darkMode ? 'text-slate-200' : 'text-slate-400'}`}>Sistemas de Software Autónomos con IA</p>
           </div>
           <div className="relative z-10 flex gap-2">
             <button 
               onClick={() => setIsAgentManagerOpen(true)}
               className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${darkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-transparent hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
             >
               <Settings2 size={16} /> Administrar Flota
             </button>
             <button 
               onClick={() => setIsModalOpen(true)}
               className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 hover:scale-105 transition-all ${darkMode ? 'bg-slate-900 text-white border border-transparent hover:border-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-slate-900 text-white'}`}
             >
               <Plus size={16} /> Nuevo Desarrollo
             </button>
           </div>
           <Code2 size={100} className="absolute -right-4 -bottom-4 text-slate-50 opacity-50 rotate-12" />
        </div>

        <div className={`p-6 rounded-3xl text-white flex items-center justify-between group overflow-hidden relative border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-900 border-slate-800'}`}>
           <div className="relative z-10">
              <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Potencial de Forja Activo</p>
              <h4 className="text-2xl font-black tracking-tighter">{agents.length} AGENTES DISPONIBLES</h4>
           </div>
           <Zap size={40} className="text-amber-400 animate-pulse" />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {projects.map(proj => (
            <div key={proj.id} onClick={() => setSelectedProject(proj)} className={`p-5 rounded-2xl border hover:shadow-xl transition-all cursor-pointer group project-card ${darkMode ? 'bg-[#131823] border-slate-600 hover:border-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-400'}`}>
               <div className="flex justify-between items-start mb-4">
                  <div className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${darkMode ? 'bg-indigo-900/30 text-indigo-400 border-indigo-500/30' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>{proj.status}</div>
                  <span className={`text-[9px] font-bold ${darkMode ? 'text-slate-400' : 'text-slate-300'}`}>{proj.createdAt}</span>
               </div>
               <h4 className={`text-sm font-black uppercase tracking-tight mb-2 group-hover:text-indigo-600 transition-colors ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{proj.name}</h4>
               <p className={`text-[10px] line-clamp-2 mb-6 font-medium leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{proj.description}</p>
               
               <div className="flex justify-between items-end">
                  <div className="flex -space-x-2">
                    {proj.selectedAgentIds.map(aid => {
                      const agent = agents.find(a => a.id === aid);
                      return agent ? (
                        <img key={aid} src={agent.avatar} className={`w-7 h-7 rounded-full border-2 shadow-sm ${darkMode ? 'border-[#131823] bg-slate-800' : 'border-white bg-slate-50'}`} alt={agent.name} title={agent.role} />
                      ) : null;
                    })}
                  </div>
                  {proj.roadmap && <div className={`text-indigo-500 p-1.5 rounded-lg border ${darkMode ? 'bg-indigo-900/20 border-indigo-500/30' : 'bg-indigo-50 border-indigo-100'}`}><Map size={14}/></div>}
               </div>

               <div className={`space-y-1.5 pt-4 mt-4 border-t ${darkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                  <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-slate-400">
                    <span>Avance</span>
                    <span className="text-indigo-600">{proj.progress}%</span>
                  </div>
                  <div className={`w-full h-1 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div className="h-full bg-indigo-600 transition-all duration-1000" style={{ width: `${proj.progress}%` }} />
                  </div>
               </div>
            </div>
          ))}

          {projects.length === 0 && (
            <div onClick={() => setIsModalOpen(true)} className={`col-span-full py-20 border-4 border-solid rounded-[3rem] flex flex-col items-center justify-center text-slate-300 transition-all cursor-pointer group ${darkMode ? 'border-slate-800 hover:text-indigo-400 hover:border-indigo-500/50 hover:bg-[#131823]' : 'border-slate-100 hover:text-indigo-400 hover:border-indigo-200 hover:bg-white'}`}>
               <Laptop size={60} className="opacity-10 mb-4 group-hover:scale-110 transition-transform" />
               <p className="text-xs font-black uppercase tracking-[0.2em]">No hay proyectos de ingeniería activos</p>
               <button className={`mt-6 text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl border ${darkMode ? 'bg-slate-800 text-slate-300 border-slate-700 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>Iniciar primer desarrollo</button>
            </div>
          )}
        </div>
      </div>

      {/* AGENT MANAGER MODAL */}
      {isAgentManagerOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4">
           <div className={`rounded-[3rem] w-full max-w-5xl max-h-[90vh] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}>
              <header className="bg-slate-800 p-8 text-white flex items-center justify-between shrink-0">
                 <div className="flex items-center gap-4">
                    <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                       <Users size={24} />
                    </div>
                    <div>
                       <h3 className="text-2xl font-black uppercase tracking-tighter">Gestión de la Flota IA</h3>
                       <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Configura la identidad y lógica de tus especialistas</p>
                    </div>
                 </div>
                 <button onClick={() => { setIsAgentManagerOpen(false); setEditingAgent(null); }} className="p-2 hover:bg-white/10 rounded-full transition-all"><X size={24}/></button>
              </header>
              <div className="flex-1 flex overflow-hidden">
                 <aside className={`w-80 border-r p-6 overflow-y-auto scrollbar-hide flex flex-col ${darkMode ? 'border-slate-800 bg-slate-900/30' : 'border-slate-100 bg-slate-50/30'}`}>
                    <div className={`flex gap-2 mb-6 p-1 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-200/50'}`}>
                       <button onClick={() => setManagerView('agents')} className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${managerView === 'agents' ? `shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-white text-indigo-600'}` : 'text-slate-400 hover:text-slate-600'}`}>Agentes</button>
                       <button onClick={() => setManagerView('teams')} className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${managerView === 'teams' ? `shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-white text-indigo-600'}` : 'text-slate-400 hover:text-slate-600'}`}>Equipos</button>
                    </div>

                    {managerView === 'agents' ? (
                       <>
                         <button onClick={handleAddAgent} className={`w-full mb-4 p-4 border-2 border-dashed rounded-2xl text-slate-400 hover:text-indigo-600 transition-all flex items-center justify-center gap-2 group ${darkMode ? 'border-slate-700 hover:bg-slate-800 hover:border-indigo-500' : 'border-slate-200 hover:bg-white'}`}>
                            <UserPlus size={18} /><span className="text-[10px] font-black uppercase tracking-widest">Reclutar Agente</span>
                         </button>
                         <div className="space-y-2 flex-1">
                            {agents.map(agent => (
                              <div key={agent.id} onClick={() => setEditingAgent(agent)} className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 relative group ${editingAgent?.id === agent.id ? `shadow-md ring-2 ring-indigo-50 ${darkMode ? 'bg-slate-800 border-indigo-500/50' : 'bg-white border-indigo-200'}` : `${darkMode ? 'bg-slate-800/50 border-transparent hover:bg-slate-800' : 'bg-white/50 border-transparent hover:border-slate-200'}`}`}>
                                 <img src={agent.avatar} className={`w-10 h-10 rounded-xl shadow-sm border ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-white'}`} alt={agent.name} />
                                 <div className="flex-1 min-w-0">
                                    <p className={`text-[10px] font-black truncate uppercase tracking-tight ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{agent.name}</p>
                                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">{agent.role}</p>
                                 </div>
                                 <button onClick={(e) => { e.stopPropagation(); handleDeleteAgent(agent.id); }} className="p-2 bg-rose-500 text-white rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-600 transition-all"><Trash2 size={12} /></button>
                              </div>
                            ))}
                         </div>
                       </>
                    ) : (
                       <>
                         <button onClick={handleAddTeam} className={`w-full mb-4 p-4 border-2 border-dashed rounded-2xl text-slate-400 hover:text-indigo-600 transition-all flex items-center justify-center gap-2 group ${darkMode ? 'border-slate-700 hover:bg-slate-800 hover:border-indigo-500' : 'border-slate-200 hover:bg-white'}`}>
                            <Users size={18} /><span className="text-[10px] font-black uppercase tracking-widest">Crear Equipo</span>
                         </button>
                         <div className="space-y-2 flex-1">
                            {teams.map(team => (
                              <div key={team.id} onClick={() => setEditingTeam(team)} className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 relative group ${editingTeam?.id === team.id ? `shadow-md ring-2 ring-indigo-50 ${darkMode ? 'bg-slate-800 border-indigo-500/50' : 'bg-white border-indigo-200'}` : `${darkMode ? 'bg-slate-800/50 border-transparent hover:bg-slate-800' : 'bg-white/50 border-transparent hover:border-slate-200'}`}`}>
                                 <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-500">
                                    <Users size={20} />
                                 </div>
                                 <div className="flex-1 min-w-0">
                                    <p className={`text-[10px] font-black truncate uppercase tracking-tight ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{team.name}</p>
                                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">{team.agentIds.length} Miembros</p>
                                 </div>
                                 <button onClick={(e) => { e.stopPropagation(); handleDeleteTeam(team.id); }} className="p-2 bg-rose-500 text-white rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-600 transition-all"><Trash2 size={12} /></button>
                              </div>
                            ))}
                         </div>
                       </>
                    )}
                 </aside>
                 <main className={`flex-1 p-10 overflow-y-auto ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}>
                    {managerView === 'agents' ? (
                       editingAgent ? (
                         <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                            <div className={`flex items-center gap-6 pb-6 border-b ${darkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                               <img src={editingAgent.avatar} className="w-20 h-20 rounded-[2rem] shadow-lg border-2 border-white ring-4 ring-indigo-50" />
                               <div className="flex-1">
                                  <input 
                                    value={editingAgent.name}
                                    onChange={e => { handleUpdateAgent(editingAgent.id, { name: e.target.value }); setEditingAgent({ ...editingAgent, name: e.target.value }); }}
                                    className={`text-xl font-black uppercase tracking-tighter bg-transparent outline-none border-b border-transparent focus:border-indigo-200 transition-all w-full mb-1 ${darkMode ? 'text-slate-100 placeholder:text-slate-600' : 'text-slate-800'}`}
                                    placeholder="Nombre del Agente"
                                  />
                                  <input 
                                    value={editingAgent.role}
                                    onChange={e => { handleUpdateAgent(editingAgent.id, { role: e.target.value }); setEditingAgent({ ...editingAgent, role: e.target.value }); }}
                                    className="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-transparent outline-none border-b border-transparent focus:border-indigo-200 transition-all w-full"
                                    placeholder="Rol / Especialidad"
                                  />
                               </div>
                            </div>
                            <div className="space-y-2">
                               <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Protocolo de Instrucción</label>
                               <textarea 
                                 value={editingAgent.prompt}
                                 onChange={e => { handleUpdateAgent(editingAgent.id, { prompt: e.target.value }); setEditingAgent({ ...editingAgent, prompt: e.target.value }); }}
                                 rows={8}
                                 className={`w-full border-2 rounded-[2.5rem] p-8 text-sm font-medium outline-none focus:border-indigo-400 transition-all resize-none shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100'}`}
                               />
                            </div>
                         </div>
                       ) : <div className={`h-full flex flex-col items-center justify-center uppercase font-black text-[10px] tracking-widest ${darkMode ? 'text-slate-600' : 'text-slate-300'}`}>Selecciona un agente para configurar</div>
                    ) : (
                       editingTeam ? (
                         <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                            <div className={`flex items-center gap-6 pb-6 border-b ${darkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                               <div className="w-20 h-20 rounded-[2rem] bg-indigo-100 flex items-center justify-center text-indigo-500 shadow-lg border-2 border-white ring-4 ring-indigo-50">
                                  <Users size={32} />
                               </div>
                               <div className="flex-1">
                                  <input 
                                    value={editingTeam.name}
                                    onChange={e => { handleUpdateTeam(editingTeam.id, { name: e.target.value }); setEditingTeam({ ...editingTeam, name: e.target.value }); }}
                                    className={`text-xl font-black uppercase tracking-tighter bg-transparent outline-none border-b border-transparent focus:border-indigo-200 transition-all w-full mb-1 ${darkMode ? 'text-slate-100 placeholder:text-slate-600' : 'text-slate-800'}`}
                                    placeholder="Nombre del Equipo"
                                  />
                                  <input 
                                    value={editingTeam.description}
                                    onChange={e => { handleUpdateTeam(editingTeam.id, { description: e.target.value }); setEditingTeam({ ...editingTeam, description: e.target.value }); }}
                                    className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-transparent outline-none border-b border-transparent focus:border-indigo-200 transition-all w-full"
                                    placeholder="Descripción breve..."
                                  />
                               </div>
                            </div>
                            <div className="space-y-4">
                               <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Miembros del Equipo</label>
                               <div className="grid grid-cols-2 gap-4">
                                  {agents.map(agent => (
                                    <div key={agent.id} 
                                       onClick={() => {
                                          const currentIds = editingTeam.agentIds || [];
                                          const newIds = currentIds.includes(agent.id) 
                                            ? currentIds.filter(id => id !== agent.id)
                                            : [...currentIds, agent.id];
                                          handleUpdateTeam(editingTeam.id, { agentIds: newIds });
                                          setEditingTeam({ ...editingTeam, agentIds: newIds });
                                       }}
                                       className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${editingTeam.agentIds.includes(agent.id) ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : darkMode ? 'bg-slate-800 border-slate-700 hover:border-indigo-400' : 'bg-white border-slate-100 hover:border-indigo-200'}`}
                                    >
                                       <img src={agent.avatar} className={`w-8 h-8 rounded-lg ${darkMode ? 'bg-slate-600' : 'bg-white/20'}`} />
                                       <div className="min-w-0">
                                          <p className={`text-[9px] font-black uppercase truncate ${editingTeam.agentIds.includes(agent.id) ? 'text-white' : darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{agent.name}</p>
                                          <p className={`text-[7px] font-bold uppercase tracking-widest ${editingTeam.agentIds.includes(agent.id) ? 'text-indigo-200' : 'text-slate-400'}`}>{agent.role}</p>
                                       </div>
                                       {editingTeam.agentIds.includes(agent.id) && <CheckCircle2 size={16} className="ml-auto" />}
                                    </div>
                                  ))}
                               </div>
                            </div>
                         </div>
                       ) : <div className={`h-full flex flex-col items-center justify-center uppercase font-black text-[10px] tracking-widest ${darkMode ? 'text-slate-600' : 'text-slate-300'}`}>Selecciona un equipo para configurar</div>
                    )}
                 </main>
              </div>
           </div>
        </div>
      )}

      {/* CREATE PROJECT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
           <div className={`rounded-[3rem] w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}>
              <header className="bg-slate-800 p-8 text-white flex justify-between items-center shrink-0">
                 <div className="flex items-center gap-4">
                    <div className="bg-indigo-500 p-3 rounded-2xl shadow-lg shadow-indigo-500/20">
                       <Code2 size={24} />
                    </div>
                    <div>
                       <h3 className="text-2xl font-black uppercase tracking-tighter">Configuración Soft Tech</h3>
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Iniciando protocolo de desarrollo asistido</p>
                    </div>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><X size={24}/></button>
              </header>

              <div className="flex-1 overflow-y-auto p-10 flex flex-col lg:flex-row gap-10">
                 <div className="flex-1 space-y-8">
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre del Software / Proyecto</label>
                       <input 
                         autoFocus
                         value={formData.name}
                         onChange={e => setFormData({...formData, name: e.target.value})}
                         placeholder="Ej: Nexus Core ERP v2..."
                         className={`w-full border-2 rounded-2xl px-6 py-4 text-sm font-black outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400 focus:bg-white'}`}
                       />
                    </div>
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descripción del Desarrollo</label>
                       <textarea 
                         value={formData.description}
                         onChange={e => setFormData({...formData, description: e.target.value})}
                         rows={5}
                         placeholder="Detalla los requerimientos, funcionalidades críticas y objetivos del negocio..."
                         className={`w-full border-2 rounded-2xl p-6 text-sm font-medium outline-none transition-all resize-none shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400 focus:bg-white'}`}
                       />
                    </div>
                     <div className={`p-6 border rounded-[2rem] flex items-start gap-4 ${darkMode ? 'bg-amber-900/10 border-amber-900/20' : 'bg-amber-50 border-amber-100'}`}>
                        <Sparkles size={20} className="text-amber-500 shrink-0 mt-1" />
                        <p className={`text-[11px] font-medium leading-relaxed ${darkMode ? 'text-amber-500' : 'text-amber-700'}`}>
                          Al iniciar, el **Nexus Tech Engine** generará una arquitectura base, roadmap técnico y asignará misiones específicas a cada agente seleccionado.
                        </p>
                     </div>
                 </div>

                 <div className="lg:w-80 space-y-6">
                    <div className="flex items-center justify-between">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reclutar Escuadrón Tech ({formData.selectedAgents.length})</h4>
                    </div>

                    <div className={`flex gap-2 p-1 rounded-xl mb-4 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                        <button onClick={() => setSquadView('agents')} className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${squadView === 'agents' ? `shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-white text-indigo-600'}` : 'text-slate-400 hover:text-slate-600'}`}>Agentes</button>
                        <button onClick={() => setSquadView('teams')} className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${squadView === 'teams' ? `shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-white text-indigo-600'}` : 'text-slate-400 hover:text-slate-600'}`}>Equipos</button>
                    </div>

                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                       {squadView === 'agents' ? (
                          agents.map(agent => (
                            <div key={agent.id} onClick={() => handleToggleAgentSelection(agent.id)} className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${formData.selectedAgents.includes(agent.id) ? 'bg-indigo-600 border-transparent shadow-lg text-white' : darkMode ? 'bg-slate-800 border-slate-700 hover:border-indigo-400' : 'bg-slate-50 border-slate-100 hover:bg-white'}`}>
                               <img src={agent.avatar} className="w-10 h-10 rounded-xl bg-white shadow-sm" alt={agent.name} />
                               <div className="flex-1 min-w-0">
                                  <p className={`text-[10px] font-black truncate uppercase ${formData.selectedAgents.includes(agent.id) ? 'text-white' : darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{agent.name}</p>
                                  <p className={`text-[8px] font-black uppercase ${formData.selectedAgents.includes(agent.id) ? 'text-indigo-200' : 'text-slate-400'}`}>{agent.role}</p>
                               </div>
                               {formData.selectedAgents.includes(agent.id) && <Check size={14} className="text-white" />}
                            </div>
                          ))
                       ) : (
                          teams.map(team => (
                            <div key={team.id} 
                               onClick={() => {
                                 // Add all agents from team
                                 const newSelection = [...new Set([...formData.selectedAgents, ...team.agentIds])];
                                 setFormData({...formData, selectedAgents: newSelection});
                               }} 
                               className={`p-4 rounded-2xl border cursor-pointer group transition-all ${darkMode ? 'bg-slate-800 border-slate-700 hover:border-indigo-400' : 'bg-white border-slate-100 hover:border-indigo-200'}`}
                            >
                               <div className="flex items-center gap-3 mb-2">
                                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                     <Users size={16} />
                                  </div>
                                  <div>
                                     <p className={`text-[10px] font-black uppercase ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{team.name}</p>
                                     <p className="text-[8px] font-black uppercase text-slate-400">{team.agentIds.length} AGENTES</p>
                                  </div>
                                  <div className="ml-auto opacity-0 group-hover:opacity-100 text-[8px] font-bold text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded-md">
                                     + Añadir
                                  </div>
                               </div>
                            </div>
                          ))
                       )}
                       {squadView === 'teams' && teams.length === 0 && (
                          <div className={`text-center py-8 ${darkMode ? 'text-slate-600' : 'text-slate-300'}`}>
                             <Users size={24} className="mx-auto mb-2 opacity-50"/>
                             <p className="text-[9px] font-black uppercase tracking-widest">No hay equipos creados</p>
                          </div>
                       )}
                    </div>
                 </div>
              </div>

               <footer className={`p-8 border-t flex justify-end gap-4 shrink-0 ${darkMode ? 'bg-[#131823] border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                 <button onClick={handleStartDevelopment} disabled={isForging || !formData.name || formData.selectedAgents.length === 0} className={`px-12 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all hover:bg-black disabled:opacity-30 ${isForging ? 'animate-pulse' : ''} ${darkMode ? 'bg-slate-900 text-white border border-transparent hover:border-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-slate-900 text-white'}`}>
                    {isForging ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} fill="currentColor" />}
                    {isForging ? 'Generando Roadmap IA...' : 'Iniciar Desarrollo Tech'}
                 </button>
              </footer>
           </div>
        </div>
      )}
    </div>
  );
};
