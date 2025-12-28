
import React, { useState } from 'react';
import { 
  LayoutDashboard, FolderKanban, Wallet, Package, Cpu, Palette, 
  Calendar as CalendarIcon, FileText, BarChart3, Plus, 
  Zap, Rocket, Check, ArrowRight, Shield, Globe, Code2, 
  Users as UsersGroup, Monitor as WebIcon, BrainCircuit, Box
} from 'lucide-react';
import { ModuleType, Workspace } from '../types';

interface WorkspaceWizardProps {
  onComplete: (workspace: Workspace) => void;
  allModules: { id: ModuleType; label: string; icon: any; desc: string }[];
}

export const WorkspaceWizard: React.FC<WorkspaceWizardProps> = ({ onComplete, allModules }) => {
  const [step, setStep] = useState(1);
  const [wsName, setWsName] = useState('');
  const [selectedModules, setSelectedModules] = useState<ModuleType[]>(['projects', 'docs', 'calendar']);
  const [wsColor, setWsColor] = useState('bg-indigo-600');

  const colors = [
    'bg-indigo-600', 'bg-emerald-600', 'bg-rose-600', 
    'bg-amber-600', 'bg-sky-600', 'bg-violet-600', 'bg-cyan-600'
  ];

  const toggleModule = (id: ModuleType) => {
    setSelectedModules(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleFinish = () => {
    if (!wsName.trim()) return;
    const newWs: Workspace = {
      id: `ws-${Date.now()}`,
      name: wsName.trim(),
      modules: selectedModules,
      color: wsColor
    };
    onComplete(newWs);
  };

  return (
    <div className="h-screen w-full bg-[#0a0c10] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background FX */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-indigo-600/5 blur-[120px] rounded-full" />
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03]" 
             style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      </div>

      <div className="w-full max-w-[900px] bg-white rounded-[3rem] shadow-2xl overflow-hidden relative z-10 animate-in fade-in zoom-in-95 duration-500 flex flex-col max-h-[85vh]">
        <header className="bg-slate-900 p-8 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg">
              <Rocket size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-tighter">Nexus Intelligence Deployment</h3>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Paso {step} de 2: {step === 1 ? 'Identidad' : 'Módulos Operativos'}</p>
            </div>
          </div>
          <div className="flex gap-1">
             <div className={`w-8 h-1 rounded-full transition-all ${step === 1 ? 'bg-indigo-500' : 'bg-indigo-900'}`} />
             <div className={`w-8 h-1 rounded-full transition-all ${step === 2 ? 'bg-indigo-500' : 'bg-indigo-900'}`} />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 scrollbar-hide">
          {step === 1 ? (
            <div className="max-w-md mx-auto space-y-10 animate-in slide-in-from-bottom-4 duration-500">
               <div className="text-center space-y-2">
                  <h4 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Define tu Espacio</h4>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-relaxed">Nombra tu entorno de trabajo principal para comenzar el despliegue.</p>
               </div>

               <div className="space-y-6">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre del Workspace</label>
                     <input 
                        autoFocus
                        value={wsName}
                        onChange={e => setWsName(e.target.value)}
                        placeholder="Ej: Nexus Core, Mi Startup, Proyectos Lab..."
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-5 text-lg font-black outline-none focus:border-indigo-400 focus:bg-white transition-all shadow-inner"
                     />
                  </div>

                  <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cromatismo de Identidad</label>
                     <div className="flex gap-3 justify-center">
                        {colors.map(c => (
                          <button 
                            key={c}
                            onClick={() => setWsColor(c)}
                            className={`w-10 h-10 rounded-xl transition-all shadow-sm ${c} ${wsColor === c ? 'ring-4 ring-offset-4 ring-slate-100 scale-110' : 'hover:scale-105'}`}
                          />
                        ))}
                     </div>
                  </div>
               </div>

               <button 
                disabled={!wsName.trim()}
                onClick={() => setStep(2)}
                className="w-full py-5 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-20"
               >
                 Siguiente Fase <ArrowRight size={18} />
               </button>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
               <div className="text-center space-y-2">
                  <h4 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Módulos de Ingeniería</h4>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-relaxed">Selecciona las herramientas que estarán activas en {wsName}.</p>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {allModules.map(m => {
                    const isSelected = selectedModules.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        onClick={() => toggleModule(m.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all group flex flex-col gap-3 h-full ${
                          isSelected ? 'bg-indigo-50 border-indigo-600 shadow-md ring-2 ring-indigo-50' : 'bg-white border-slate-100 hover:border-indigo-200'
                        }`}
                      >
                         <div className={`p-2.5 rounded-xl w-fit ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                            <m.icon size={18} />
                         </div>
                         <div>
                            <p className={`text-[10px] font-black uppercase tracking-tight ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{m.label}</p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase leading-tight line-clamp-2 mt-1">{m.desc}</p>
                         </div>
                         <div className={`mt-auto ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-100'}`}>
                            {isSelected && <Check size={10} className="text-white" />}
                         </div>
                      </button>
                    );
                  })}
               </div>

               <div className="flex gap-4 pt-6">
                  <button onClick={() => setStep(1)} className="px-10 py-5 bg-slate-100 text-slate-500 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Volver</button>
                  <button 
                    onClick={handleFinish}
                    className={`flex-1 py-5 ${wsColor} text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl hover:brightness-110 transition-all flex items-center justify-center gap-3 active:scale-95`}
                  >
                    Inicializar Sistema <Zap size={18} fill="currentColor" />
                  </button>
               </div>
            </div>
          )}
        </div>

        <footer className="p-6 bg-slate-50 border-t border-slate-100 text-center">
           <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.4em]">Nexus Core Deployment Protocol v4.0.2</p>
        </footer>
      </div>
    </div>
  );
};
