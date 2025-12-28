
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Cpu, Plus, Search, Filter, Rocket, Code2, Settings2, ExternalLink, Zap, 
  Sparkles, Activity, Box, Monitor, Database, ShieldCheck, Globe, Trash2, 
  X, ArrowRight, Loader2, Terminal, CheckCircle2, ChevronRight, Edit3,
  GitBranch, BoxSelect, Check, Layout, Server, Layers, Shield, 
  Smartphone, Puzzle, Globe2, Languages, Bug
} from 'lucide-react';
import { AppRecord, CustomField } from '../types';
import { forgeAppArchitecture } from '../services/geminiService';

interface AppsModuleProps {
  apps: AppRecord[];
  onSaveApp: (app: Omit<AppRecord, 'id' | 'workspaceId' | 'createdAt' | 'author' | 'status'>) => void;
  onDeleteApp: (id: string) => void;
  onEditApp: (app: AppRecord) => void;
  searchTerm: string;
  showAddModal: boolean;
  onSetShowAddModal: (show: boolean) => void;
  editingApp: AppRecord | null;
  theme: any;
  darkMode?: boolean;
}

const CATEGORIES = ['Productivity', 'Finance', 'Utilities', 'AI Tools', 'Marketing'];

const APP_TYPES = [
  { id: 'react_vite', label: 'React + Vite', icon: Layout },
  { id: 'nextjs', label: 'Next.js 14', icon: Globe2 },
  { id: 'nodejs', label: 'Node.js Backend', icon: Server },
  { id: 'mobile', label: 'Mobile (RN/Flutter)', icon: Smartphone },
  { id: 'electron', label: 'Desktop (Electron)', icon: Monitor },
  { id: 'extension', label: 'Chrome Extension', icon: Puzzle },
  { id: 'fastapi', label: 'Python FastAPI', icon: Activity }
];

const STACK_OPTIONS = [
  { id: 'typescript', label: 'TypeScript', icon: Code2, group: 'Core' },
  { id: 'tailwind', label: 'Tailwind CSS', icon: Layout, group: 'Core' },
  { id: 'eslint_prettier', label: 'ESLint + Prettier', icon: ShieldCheck, group: 'Core' },
  { id: 'git', label: 'Git Automático', icon: GitBranch, group: 'DevOps' },
  { id: 'docker', label: 'Docker Compose', icon: Box, group: 'DevOps' },
  { id: 'unit_tests', label: 'Unit Testing', icon: CheckCircle2, group: 'DevOps' },
  { id: 'ci_cd', label: 'CI/CD Pipeline', icon: Rocket, group: 'DevOps' },
  { id: 'auth', label: 'Auth (Supabase)', icon: Shield, group: 'Integrations' },
  { id: 'db', label: 'DB (Prisma/Postgres)', icon: Database, group: 'Integrations' },
  { id: 'i18n', label: 'Multilenguaje (i18n)', icon: Languages, group: 'Integrations' },
  { id: 'sentry', label: 'Error Tracking', icon: Bug, group: 'Integrations' }
];

export const AppsModule: React.FC<AppsModuleProps> = ({ 
  apps, onSaveApp, onDeleteApp, onEditApp, searchTerm, showAddModal, onSetShowAddModal, editingApp, theme, darkMode
}) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [forgePhase, setForgePhase] = useState<1 | 2 | 3>(1);
  const [isForging, setIsForging] = useState(false);
  
  // Advanced Forge State
  const [config, setConfig] = useState({
    name: '',
    description: '',
    selectedTypes: [] as string[],
    stack: [] as string[],
    category: CATEGORIES[0],
    customFields: [] as CustomField[]
  });

  const [creationMode, setCreationMode] = useState<'ai' | 'manual'>('ai');
  const [manualStep, setManualStep] = useState(1);

  // State for Running App Simulation
  const [runningApp, setRunningApp] = useState<AppRecord | null>(null);

  useEffect(() => {
    if (editingApp) {
      // Deconstruct capabilities into types and stack
      const incomingCaps = editingApp.capabilities || [];
      const types = APP_TYPES.map(t => t.id).filter(id => incomingCaps.includes(id));
      const stack = incomingCaps.filter(c => !types.includes(c)); 

      setConfig({
        name: editingApp.name,
        description: editingApp.description,
        selectedTypes: types, 
        stack: stack, // Keep remaining as stack
        category: editingApp.category,
        customFields: [] 
      });
      setCreationMode('manual');
      setManualStep(1);
    } else {
      setForgePhase(1);
    }
  }, [editingApp, showAddModal]);

  const toggleType = (id: string) => {
    setConfig(prev => ({
      ...prev,
      selectedTypes: prev.selectedTypes.includes(id) 
        ? prev.selectedTypes.filter(t => t !== id)
        : [...prev.selectedTypes, id]
    }));
  };

  const toggleStack = (id: string) => {
    setConfig(prev => ({
      ...prev,
      stack: prev.stack.includes(id) 
        ? prev.stack.filter(s => s !== id)
        : [...prev.stack, id]
    }));
  };

  const addCustomField = () => {
    setConfig(prev => ({
      ...prev,
      customFields: [...prev.customFields, { id: Date.now().toString(), name: '', value: '' }]
    }));
  };

  const updateCustomField = (id: string, field: 'name' | 'value', value: string) => {
    setConfig(prev => ({
      ...prev,
      customFields: prev.customFields.map(cf => cf.id === id ? { ...cf, [field]: value } : cf)
    }));
  };

  const removeCustomField = (id: string) => {
    setConfig(prev => ({
      ...prev,
      customFields: prev.customFields.filter(cf => cf.id !== id)
    }));
  };

  const handleStartForge = async () => {
    if (!config.name || (creationMode === 'manual' && config.selectedTypes.length === 0)) return;
    setIsForging(true);
    setForgePhase(2);
    
    try {
      const descriptionForAI = `APP: ${config.name}. TYPES: ${config.selectedTypes.join(', ')}. STACK: ${config.stack.join(', ')}. CUSTOM: ${config.customFields.map(f => f.name + ':' + f.value).join(', ')}. DESC: ${config.description}`;
      const result = await forgeAppArchitecture(descriptionForAI);
      
      setConfig(prev => ({
        ...prev,
        name: result.suggestedName || prev.name,
        category: result.category,
        stack: [...new Set([...prev.stack, ...result.capabilities])] 
      }));

      setTimeout(() => {
        setIsForging(false);
        setForgePhase(3);
      }, 2500);
    } catch (e) {
      setIsForging(false);
      setForgePhase(1);
    }
  };

  const handleFinalDeploy = () => {
    onSaveApp({
      name: config.name,
      description: config.description,
      category: config.category,
      capabilities: [...config.selectedTypes, ...config.stack], // Combine types and stack
      version: '1.0.0',
      icon: 'Zap'
    });
    onSetShowAddModal(false);
    // Reset state
    setForgePhase(1);
    setConfig({ name: '', description: '', selectedTypes: [], stack: [], category: CATEGORIES[0], customFields: [] });
  };

  const handleRunApp = (app: AppRecord) => {
    setRunningApp(app);
    // Simulate boot time
    setTimeout(() => {
        // Ideally open a modal or new tab. For now, we simulate a "Running" state.
    }, 1500);
  };


  const filteredApps = useMemo(() => {
    return apps.filter(app => {
      const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           app.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || app.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [apps, searchTerm, activeCategory]);

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
      
      <div className="flex flex-wrap gap-2 mb-2">
        {['All', ...CATEGORIES].map(cat => (
          <button 
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                activeCategory === cat 
                  ? `${darkMode ? 'bg-slate-800 text-white' : 'bg-slate-900 text-white'} shadow-lg scale-105` 
                  : `${darkMode ? 'bg-slate-700 text-slate-300 border-slate-600 hover:text-slate-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'} border hover:border-blue-500`
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-8">
          {/* AI Generation Tool Button */}
          <div 
            onClick={() => {
                setCreationMode('ai');
                setForgePhase(1);
                onSetShowAddModal(true);
                setConfig({ name: '', description: '', selectedTypes: [], stack: [], category: CATEGORIES[0], customFields: [] });
            }}
            className={`${darkMode ? 'bg-slate-900 border-indigo-500/30' : 'bg-slate-900 border-slate-800'} rounded-xl p-3 text-white relative overflow-hidden flex flex-row items-center gap-3 shadow-xl group cursor-pointer hover:scale-[1.02] transition-all border hover:border-blue-500 h-[80px] col-span-1 md:col-span-2 lg:col-span-1`}
          >
            <div className={`bg-white/10 w-8 h-8 flex items-center justify-center rounded-lg backdrop-blur-md shrink-0`}>
              <Sparkles className="text-amber-400" size={16} />
            </div>
            <div className="z-10">
              <h3 className="text-xs font-black uppercase tracking-tight mb-0.5">Nexus App Forge</h3>
              <p className="text-indigo-200 text-[8px] font-bold uppercase tracking-widest opacity-60">
                Protocolo IA Asistido
              </p>
            </div>
            <div className="ml-auto bg-white text-slate-900 p-1.5 rounded-lg group-hover:bg-amber-400 transition-colors">
                 <Plus size={12} />
            </div>
            <Zap className="absolute -right-2 -top-2 text-white opacity-5 rotate-12" size={60} />
          </div>

          {/* Manual Dev Tool Button */}
          <div 
            onClick={() => {
                setCreationMode('manual');
                onSetShowAddModal(true);
                setManualStep(1);
                setConfig({ name: '', description: '', selectedTypes: [], stack: [], category: CATEGORIES[0], customFields: [] });
            }}
            className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-xl p-3 ${darkMode ? 'text-white' : 'text-slate-800'} relative overflow-hidden flex flex-row items-center gap-3 shadow-lg group cursor-pointer hover:scale-[1.02] hover:border-indigo-500 transition-all h-[80px] border-2 col-span-1 md:col-span-2 lg:col-span-1`}
          >
            <div className={`bg-slate-600 w-8 h-8 flex items-center justify-center rounded-lg shrink-0`}>
              <Code2 className={`${darkMode ? 'text-indigo-200' : 'text-indigo-400'}`} size={16} />
            </div>
            <div className="z-10">
              <h3 className={`text-xs font-black uppercase tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'} mb-0.5`}>Estudio Manual</h3>
               <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'} text-[8px] font-bold uppercase tracking-widest opacity-80`}>
                Arquitectura Propia
              </p>
            </div>
            <div className={`${darkMode ? 'bg-slate-700 text-slate-300 group-hover:bg-slate-600' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'} ml-auto p-1.5 rounded-lg group-hover:text-indigo-600 transition-colors`}>
                 <ArrowRight size={12} />
            </div>
          </div>

          {filteredApps.map(app => (
            <div key={app.id} className={`group ${darkMode ? 'bg-slate-800 border-slate-600' : 'bg-white border-slate-200'} rounded-2xl border p-5 hover:border-blue-500 hover:shadow-xl transition-all cursor-pointer relative flex flex-col justify-between h-full min-h-[180px]`}>
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 ${darkMode ? 'bg-slate-700 text-indigo-400' : 'bg-slate-50 text-indigo-600'} rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all transform group-hover:scale-105 shadow-sm`}>
                    <Cpu size={14} />
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${darkMode ? 'bg-emerald-900/20 text-emerald-400 border-emerald-800/50' : 'bg-emerald-50 text-emerald-600 border-emerald-100'} border`}>{app.status}</span>
                </div>

                <h3 className={`text-sm font-black ${darkMode ? 'text-white' : 'text-slate-800'} mb-1 group-hover:text-indigo-300 transition-colors uppercase tracking-tight truncate`}>{app.name}</h3>
                <p className={`text-[10px] ${darkMode ? 'text-slate-300' : 'text-slate-500'} font-medium leading-relaxed line-clamp-2 mb-4 h-[30px]`}>{app.description}</p>

                <div className="flex flex-wrap gap-1">
                  {app.capabilities.slice(0, 3).map((cap, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-slate-50 text-slate-400 text-[7px] font-bold rounded uppercase tracking-wider border border-slate-100">{cap}</span>
                  ))}
                  {app.capabilities.length > 3 && <span className="px-1.5 py-0.5 bg-slate-50 text-slate-400 text-[7px] font-bold rounded uppercase tracking-wider border border-slate-100">+{app.capabilities.length - 3}</span>}
                </div>
              </div>

              <div className={`pt-3 mt-4 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'} flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">v{app.version}</span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button 
                    title="Ejecutar App"
                    onClick={(e) => { e.stopPropagation(); handleRunApp(app); }} 
                    className="p-1.5 text-emerald-400 hover:text-emerald-600 transition-all"
                  >
                    <div className="w-0 h-0 border-t-4 border-t-transparent border-l-[7px] border-l-current border-b-4 border-b-transparent ml-0.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); onEditApp(app); }} className="p-1.5 text-slate-300 hover:text-indigo-600 transition-all"><Edit3 size={12}/></button>
                  <button onClick={(e) => { e.stopPropagation(); onDeleteApp(app.id); }} className="p-1.5 text-slate-300 hover:text-rose-500 transition-all"><Trash2 size={12}/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Advanced Forge/Manual Modal */}
      {showAddModal && (
        <div className={`fixed inset-0 ${darkMode ? 'bg-slate-950/60' : 'bg-slate-900/40'} backdrop-blur-md z-100 flex items-center justify-center p-4`}>
          <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-4xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh] border`}>
            <header className={`${creationMode === 'ai' ? (darkMode ? 'bg-slate-900' : 'bg-slate-900') : 'bg-indigo-900'} p-5 text-white flex justify-between items-center shrink-0 transition-colors duration-300`}>
               <div className="flex items-center gap-3 flex-1">
                  <div className={`${creationMode === 'ai' ? 'bg-indigo-600' : 'bg-slate-700 text-indigo-100'} p-2 rounded-xl shadow-lg`}>
                     {creationMode === 'ai' ? <Zap size={18} /> : <Code2 size={18} />}
                  </div>
                  <div className="flex-1">
                     {creationMode === 'ai' ? (
                       <div className="flex items-center gap-4">
                          <input 
                            value={config.name}
                            onChange={e => setConfig({...config, name: e.target.value})}
                            placeholder="Nombre del Proyecto..."
                            className="bg-transparent text-lg font-black uppercase tracking-tighter placeholder:text-white/30 text-white outline-none w-full"
                          /> 
                       </div>
                     ) : (
                        <h3 className="text-lg font-black uppercase tracking-tighter">Estudio de Desarrollo Manual</h3>
                     )}
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-70">
                        {creationMode === 'ai' ? 
                            `Fase ${forgePhase}: ${forgePhase === 1 ? 'Arquitectura' : forgePhase === 2 ? 'Procesamiento' : 'Revisión'}` :
                            `Fase ${manualStep}/3: ${manualStep === 1 ? 'Concepto' : manualStep === 2 ? 'Stack Tecnológico' : 'Detalles'}`
                        }
                    </p>
                  </div>
               </div>
               <button onClick={() => onSetShowAddModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-all text-white/70 hover:text-white"><X size={20}/></button>
            </header>

            <div className={`flex-1 overflow-y-auto scrollbar-hide p-5 ${darkMode ? 'bg-slate-900/50' : 'bg-slate-50/50'}`}>
                {/* AI MODE CONTENT */}
                {creationMode === 'ai' && (
                    <>
                      {forgePhase === 1 && (
                        <div className="space-y-6 animate-in slide-in-from-bottom duration-300 flex flex-col items-center justify-center h-full">
                          <div className="w-full max-w-xl space-y-4 text-center">
                             <div className="space-y-1">
                                <h4 className="text-2xl font-black text-white uppercase tracking-tighter">Describe tu Visión</h4>
                                <p className="text-xs font-medium text-slate-400">
                                   La IA determinará la mejor arquitectura, tecnologías y estructura para tu aplicación.
                                </p>
                             </div>

                             <div className="space-y-2 text-left">
                                 <label className={`text-[9px] font-black ${darkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest ml-1`}>Prompt del Proyecto</label>
                                <textarea 
                                  autoFocus
                                  value={config.description}
                                  onChange={e => setConfig({...config, description: e.target.value, name: config.name || 'Nueva App IA' })}
                                  placeholder="Ej: Una plataforma SaaS para gestión de inventarios con dashboard en tiempo real y alertas por email..."
                                  rows={5}
                                  className={`w-full ${darkMode ? 'bg-slate-800 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-200'} border-2 rounded-2xl p-5 text-sm font-medium outline-none focus:border-blue-500 transition-all shadow-sm resize-none`}
                                />
                             </div>

                             <button 
                               onClick={handleStartForge}
                               disabled={!config.description}
                               className="w-full py-4 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-30 active:scale-95 mt-2"
                             >
                               <Sparkles size={14} className="text-amber-400" /> Forjar Arquitectura
                             </button>
                          </div>
                        </div>
                      )}

                      {forgePhase === 2 && (
                        <div className="flex flex-col items-center justify-center py-20 gap-8 animate-in fade-in duration-500">
                          <div className="relative">
                            <Loader2 size={100} className="text-indigo-600 animate-spin opacity-20" />
                            <Sparkles size={40} className="text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                          </div>
                          <div className="text-center space-y-4">
                            <p className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-800'} uppercase tracking-tighter`}>Esculpiendo Arquitectura...</p>
                            <div className="flex flex-col items-center gap-3">
                               <div className={`${darkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-100 border-indigo-100'} flex items-center gap-3 text-indigo-400 px-6 py-3 rounded-2xl border shadow-2xl font-mono text-[10px]`}>
                                 <Terminal size={14} />
                                 <span>ESTABLISHING_VIRTUAL_REPO_V4...</span>
                               </div>
                               <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'} font-bold uppercase tracking-widest max-w-sm leading-relaxed`}>
                                 Configurando {config.selectedTypes.length} entornos con {config.stack.length} módulos tecnológicos.
                               </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {forgePhase === 3 && (
                        <div className="space-y-8 animate-in slide-in-from-bottom duration-300 max-w-3xl mx-auto">
                          <div className={`${darkMode ? 'bg-indigo-900/20 border-indigo-500/30' : 'bg-indigo-50 border-indigo-100'} border-2 rounded-[2.5rem] p-10 flex flex-col items-center text-center gap-6`}>
                             <div className={`p-6 ${darkMode ? 'bg-indigo-600' : 'bg-white'} rounded-3xl shadow-xl shadow-indigo-100 ring-4 ring-indigo-50`}>
                                <CheckCircle2 size={48} className={darkMode ? 'text-white' : 'text-indigo-600'} />
                             </div>
                             <div>
                                <h4 className={`text-3xl font-black ${darkMode ? 'text-white' : 'text-slate-800'} uppercase tracking-tighter`}>¡Arquitectura Lista para Despliegue!</h4>
                                <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'} max-w-md mt-2`}>
                                  Se ha generado satisfactoriamente el entorno para <strong>{config.name}</strong>.
                                </p>
                             </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl border shadow-sm`}>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Categoría de Proyecto</p>
                               <p className="text-sm font-black text-indigo-600 uppercase">{config.category}</p>
                            </div>
                            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl border shadow-sm`}>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Módulos de Ingeniería</p>
                               <p className={`text-sm font-black ${darkMode ? 'text-slate-300' : 'text-slate-800'} uppercase`}>{config.stack.length} Activos</p>
                            </div>
                          </div>

                          <div className="flex gap-4">
                            <button 
                              onClick={() => setForgePhase(1)}
                              className={`flex-1 py-5 ${darkMode ? 'bg-slate-700 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-700'} rounded-4xl font-black text-[10px] uppercase tracking-widest transition-all`}
                            >
                              Ajustar Parámetros
                            </button>
                            <button 
                              onClick={handleFinalDeploy}
                              className={`flex-2 py-5 bg-indigo-600 text-white rounded-4xl font-black text-[10px] uppercase tracking-widest shadow-2xl hover:brightness-110 transition-all flex items-center justify-center gap-3`}
                            >
                              <Rocket size={18} /> Lanzar a Producción
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                )}

                {/* MANUAL MODE CONTENT */}
                {creationMode === 'manual' && (
                    <div className="max-w-3xl mx-auto animate-in fade-in duration-300">
                        {/* PHASE INDICATOR */}
                        <div className="flex items-center justify-between mb-6 px-4">
                            {[1, 2, 3].map(step => (
                                <div key={step} className={`flex items-center gap-2 ${manualStep >= step ? 'text-indigo-600' : (darkMode ? 'text-slate-600' : 'text-slate-300')}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs border-2 ${manualStep >= step ? 'border-indigo-500 bg-indigo-900/30' : (darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50')}`}>
                                        {step}
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase hidden md:inline ${manualStep === step ? 'text-indigo-500' : (darkMode ? 'text-slate-500' : 'text-slate-400')}`}>{step === 1 ? 'Concepto' : step === 2 ? 'Arquitectura' : 'Detalles'}</span>
                                    {step < 3 && <div className={`h-1 w-12 rounded-full mx-2 ${manualStep > step ? 'bg-indigo-500' : (darkMode ? 'bg-slate-800/50' : 'bg-slate-200/50')}`} />}
                                </div>
                            ))}
                        </div>

                        {manualStep === 1 && (
                            <div className="space-y-3 animate-in slide-in-from-right duration-300">
                                <div className="space-y-3">
                                    <label className={`text-[10px] font-black ${darkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest ml-1`}>Nombre de la Aplicación</label>
                                    <input 
                                        autoFocus
                                        value={config.name}
                                        onChange={e => setConfig({...config, name: e.target.value})}
                                        className={`w-full ${darkMode ? 'bg-slate-800 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-200'} border-2 rounded-2xl px-4 py-3 text-lg font-black outline-none focus:border-blue-500 transition-all shadow-sm`}
                                        placeholder="Ej: Financial Analytics..."
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <label className={`text-[10px] font-black ${darkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest ml-1`}>Categoría</label>
                                        <select 
                                            value={config.category}
                                            onChange={e => setConfig({...config, category: e.target.value})}
                                            className={`w-full ${darkMode ? 'bg-slate-800 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-200'} border-2 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:border-blue-500 appearance-none`}
                                        >
                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className={`text-[10px] font-black ${darkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest ml-1`}>Descripción</label>
                                    <textarea 
                                        value={config.description}
                                        onChange={e => setConfig({...config, description: e.target.value})}
                                        rows={5}
                                        className={`w-full ${darkMode ? 'bg-slate-800 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-200'} border-2 rounded-3xl px-4 py-3 text-sm font-medium outline-none focus:border-blue-500 transition-all resize-none shadow-inner`}
                                        placeholder="Objetivo y alcance de la aplicación..."
                                    />
                                </div>
                            </div>
                        )}

                        {manualStep === 2 && (
                            <div className="space-y-6 animate-in slide-in-from-right duration-300">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Plataforma & Framework</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {APP_TYPES.map(type => (
                                            <button
                                                key={type.id}
                                                onClick={() => toggleType(type.id)}
                                                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                                                    config.selectedTypes.includes(type.id) 
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' 
                                                    : `${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-slate-200 text-slate-500'} hover:border-indigo-500`
                                                }`}
                                            >
                                                <type.icon size={16} />
                                                <span className="text-[10px] font-bold uppercase">{type.label}</span>
                                                {config.selectedTypes.includes(type.id) && <Check size={12} className="ml-auto" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stack Tecnológico</label>
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                                        {STACK_OPTIONS.map(opt => (
                                            <button
                                                key={opt.id}
                                                onClick={() => toggleStack(opt.id)}
                                                className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                                                    config.stack.includes(opt.id) 
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                                                    : `${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-slate-200 text-slate-500'} hover:border-slate-300`
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <opt.icon size={14} className={config.stack.includes(opt.id) ? 'text-white' : (darkMode ? 'text-slate-400' : 'text-slate-300')} />
                                                    <span className="text-[9px] font-black uppercase tracking-widest">{opt.label}</span>
                                                </div>
                                                {config.stack.includes(opt.id) && <Check size={10} className="text-white" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {manualStep === 3 && (
                            <div className="space-y-8 animate-in slide-in-from-right duration-300">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Configuración Avanzada / Metadatos</label>
                                      <button onClick={addCustomField} className="text-[9px] font-black text-indigo-400 hover:text-indigo-300 uppercase flex items-center gap-1 bg-slate-700 px-3 py-1.5 rounded-lg transition-colors border border-slate-600">
                                        <Plus size={12} /> Agregar Campo
                                      </button>
                                    </div>
                                    <div className="space-y-3">
                                      {config.customFields.map(cf => (
                                         <div key={cf.id} className="flex gap-3">
                                            <input 
                                              placeholder="Clave (ej: Version DB)"
                                              value={cf.name}
                                              onChange={e => updateCustomField(cf.id, 'name', e.target.value)}
                                              className={`flex-1 ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'} border-2 rounded-xl px-4 py-3 text-[10px] font-bold outline-none focus:border-indigo-500 shadow-inner`}
                                            />
                                            <input 
                                              placeholder="Valor"
                                              value={cf.value}
                                              onChange={e => updateCustomField(cf.id, 'value', e.target.value)}
                                              className={`flex-1 ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'} border-2 rounded-xl px-4 py-3 text-[10px] font-bold outline-none focus:border-indigo-500 shadow-inner`}
                                            />
                                            <button onClick={() => removeCustomField(cf.id)} className={`p-3 ${darkMode ? 'text-rose-400 bg-rose-900/20' : 'text-rose-500 bg-rose-50'} rounded-xl transition-all hover:brightness-110`}><Trash2 size={16}/></button>
                                         </div>
                                       ))}
                                       {config.customFields.length === 0 && <div className={`text-center py-8 border-2 border-dashed ${darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-slate-200 bg-slate-50/50'} rounded-2xl text-slate-500 text-[10px] uppercase font-bold`}>No hay configuraciones extra</div>}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* MANUAL NAVIGATION */}
                        <div className={`flex gap-4 mt-8 pt-6 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'}`}>
                             {manualStep > 1 && (
                                 <button 
                                     onClick={() => setManualStep(prev => prev - 1)}
                                     className={`px-8 py-4 ${darkMode ? 'bg-slate-700 text-slate-400 border-slate-600 hover:bg-slate-600' : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'} rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border`}
                                 >
                                     Atrás
                                 </button>
                             )}
                             {manualStep < 3 ? (
                                 <button 
                                     onClick={() => setManualStep(prev => prev + 1)}
                                     disabled={!config.name && manualStep === 1}
                                     className="flex-1 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all shadow-xl disabled:opacity-50"
                                 >
                                     Siguiente Fase
                                 </button>
                             ) : (
                                 <button 
                                     onClick={handleFinalDeploy}
                                     className="flex-1 px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all shadow-xl flex items-center justify-center gap-2"
                                 >
                                     <Rocket size={16} /> Crear Applicación
                                 </button>
                             )}
                        </div>
                    </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
