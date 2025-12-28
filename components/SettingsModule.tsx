import React, { useState } from 'react';
// Added missing Sparkles, BrainCircuit, and ImageIcon to fix 'Cannot find name' errors on lines 162, 177, and 178
import { 
  User, Shield, Bell, Moon, Globe, Palette, 
  Cpu, Database, LogOut, ChevronRight, Save,
  Plus, Trash2, Edit3, CheckCircle2, Cloud,
  Zap, Key, Info, AppWindow, Sparkles, BrainCircuit, ImageIcon
} from 'lucide-react';
import { Workspace } from '../types';

interface SettingsModuleProps {
  theme: any;
  workspaces: Workspace[];
  onSaveWorkspace: (ws: Partial<Workspace>) => void;
  onDeleteWorkspace: (id: string) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ theme, workspaces, onSaveWorkspace, onDeleteWorkspace }) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'workspaces' | 'ai' | 'system'>('profile');

  const SettingRow = ({ icon: Icon, label, desc, action }: any) => (
    <div className="flex items-center justify-between p-6 bg-slate-50 hover:bg-white border border-slate-100 rounded-[2rem] transition-all group">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-white shadow-sm text-slate-400 group-hover:text-indigo-600 transition-colors">
          <Icon size={20} />
        </div>
        <div>
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">{label}</h4>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{desc}</p>
        </div>
      </div>
      {action}
    </div>
  );

  return (
    <div className="h-full flex flex-col gap-8 animate-in fade-in duration-700 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
        
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 flex flex-col gap-4">
           <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm space-y-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 px-4">Panel de Control</h3>
              <NavButton active={activeSubTab === 'profile'} onClick={() => setActiveSubTab('profile')} icon={User} label="Perfil & Cuenta" />
              <NavButton active={activeSubTab === 'workspaces'} onClick={() => setActiveSubTab('workspaces')} icon={AppWindow} label="Espacios" />
              <NavButton active={activeSubTab === 'ai'} onClick={() => setActiveSubTab('ai')} icon={Cpu} label="Motor Gemini IA" />
              <NavButton active={activeSubTab === 'system'} onClick={() => setActiveSubTab('system')} icon={Globe} label="Sistema" />
           </div>

           <div className="bg-indigo-600 p-8 rounded-[3rem] text-white relative overflow-hidden group shadow-xl shadow-indigo-100">
              <div className="relative z-10">
                 <h4 className="text-lg font-black uppercase tracking-tight mb-2">Nexus Pro</h4>
                 <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-6">Desbloquea todo el poder de la IA avanzada</p>
                 <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105">Actualizar Ahora</button>
              </div>
              <Shield className="absolute -right-6 -bottom-6 text-white/10 rotate-12" size={120} />
           </div>
        </aside>

        {/* Content Area */}
        <main className="lg:col-span-9 bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
           <header className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center gap-4">
                 <div className={`p-4 rounded-2xl ${theme.bg} ${theme.text} shadow-sm`}>
                    {activeSubTab === 'profile' && <User size={24} />}
                    {activeSubTab === 'workspaces' && <AppWindow size={24} />}
                    {activeSubTab === 'ai' && <Cpu size={24} />}
                    {activeSubTab === 'system' && <Globe size={24} />}
                 </div>
                 <div>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">
                       {activeSubTab === 'profile' && 'Perfil de Usuario'}
                       {activeSubTab === 'workspaces' && 'Gestión de Espacios'}
                       {activeSubTab === 'ai' && 'Nexus Intelligence Core'}
                       {activeSubTab === 'system' && 'Ajustes del Sistema'}
                    </h2>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Configura tu experiencia Nexus</p>
                 </div>
              </div>
              <button className={`px-8 py-3 ${theme.primary} text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg ${theme.shadow} transition-all hover:brightness-110 active:scale-95`}>
                 <Save size={16} /> Guardar Cambios
              </button>
           </header>

           <div className="flex-1 overflow-y-auto p-10 space-y-10 scrollbar-hide bg-white/50">
              {activeSubTab === 'profile' && (
                <div className="max-w-2xl space-y-10 animate-in slide-in-from-bottom duration-500">
                   <div className="flex items-center gap-8">
                      <div className="relative group">
                         <div className="w-32 h-32 rounded-[2.5rem] bg-slate-100 flex items-center justify-center border-4 border-white shadow-xl overflow-hidden group-hover:scale-105 transition-all">
                            <User size={64} className="text-slate-300" />
                         </div>
                         <button className="absolute -bottom-2 -right-2 p-3 bg-indigo-600 text-white rounded-2xl shadow-lg border-4 border-white transition-all hover:scale-110">
                            <Edit3 size={16} />
                         </button>
                      </div>
                      <div className="space-y-1">
                         <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Nexus User</h3>
                         <p className="text-xs text-slate-400 font-medium tracking-tight">user.nexus@arch.system</p>
                         <div className="mt-4 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-100 inline-block">
                            Verificado Pro
                         </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-4">Nombre Público</label>
                         <input type="text" defaultValue="Nexus User" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-400 outline-none" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-4">Correo Electrónico</label>
                         <input type="email" defaultValue="user.nexus@arch.system" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-400 outline-none" />
                      </div>
                   </div>

                   <div className="space-y-4 pt-10 border-t border-slate-100">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Seguridad Crítica</h4>
                      <SettingRow icon={Shield} label="Autenticación 2FA" desc="Añade una capa extra de protección a tu cuenta" action={<button className="text-[9px] font-black text-indigo-600 uppercase hover:underline">Habilitar</button>} />
                      <SettingRow icon={Key} label="Gestor de API Keys" desc="Gestiona tus credenciales de Google Gemini" action={<button className="p-2 hover:bg-slate-100 rounded-xl"><ChevronRight size={20}/></button>} />
                   </div>
                </div>
              )}

              {activeSubTab === 'workspaces' && (
                <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
                   <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Espacios Activos</h3>
                        <p className="text-xs text-slate-400 font-medium">Gestiona la visibilidad y módulos de tus entornos de trabajo.</p>
                      </div>
                      <button onClick={() => onSaveWorkspace({})} className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-black transition-all">
                        <Plus size={16}/> Nuevo Espacio
                      </button>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {workspaces.map(ws => (
                        <div key={ws.id} className="p-6 bg-slate-50 border border-slate-100 rounded-[2.5rem] flex items-center justify-between group hover:border-indigo-200 hover:bg-white transition-all">
                           <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-2xl ${ws.color} shadow-lg shadow-indigo-100 flex items-center justify-center text-white text-lg font-black`}>{ws.name[0]}</div>
                              <div>
                                 <h4 className="text-sm font-black text-slate-800 uppercase">{ws.name}</h4>
                                 <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{ws.modules.length} Módulos Activos</p>
                              </div>
                           </div>
                           <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                              <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-slate-50 rounded-xl"><Edit3 size={16}/></button>
                              <button onClick={() => onDeleteWorkspace(ws.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl"><Trash2 size={16}/></button>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
              )}

              {activeSubTab === 'ai' && (
                <div className="max-w-2xl space-y-8 animate-in slide-in-from-bottom duration-500">
                   <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white relative overflow-hidden">
                      <div className="relative z-10 space-y-4">
                         <div className="flex items-center gap-3">
                            <Sparkles className="text-amber-400" size={24} />
                            <h3 className="text-xl font-black uppercase tracking-tighter">Gemini 3 Pro Architecture</h3>
                         </div>
                         <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-md">El motor Nexus está impulsado por la red neural de última generación de Google, optimizado para razonamiento lógico y creatividad visual.</p>
                         <div className="flex gap-4 pt-4">
                            <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest">Model: Gemini 3 Pro Preview</div>
                            <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest">Status: Operational</div>
                         </div>
                      </div>
                      <Cpu className="absolute -right-10 -bottom-10 text-white/5" size={180} />
                   </div>

                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Configuración de IA</h4>
                      <SettingRow icon={Zap} label="Borrador Rápido" desc="Usar Gemini Flash para respuestas instantáneas" action={<Toggle active={true} />} />
                      <SettingRow icon={BrainCircuit} label="Modo Razonamiento Profundo" desc="Habilitar 'Chain of Thought' en tareas críticas" action={<Toggle active={false} />} />
                      <SettingRow icon={ImageIcon} label="Calidad de Imagen" desc="Resolución por defecto para forja visual" action={
                        <select className="bg-white border-2 border-slate-100 rounded-xl px-4 py-2 text-[10px] font-black uppercase outline-none focus:border-indigo-400">
                           <option>Estándar (1K)</option>
                           <option>Alta (2K)</option>
                           <option>Ultra (4K)</option>
                        </select>
                      } />
                   </div>
                </div>
              )}

              {activeSubTab === 'system' && (
                <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
                   <SettingRow icon={Moon} label="Modo Oscuro" desc="Adapta la interfaz para entornos de poca luz" action={<Toggle active={false} />} />
                   <SettingRow icon={Bell} label="Notificaciones Inteligentes" desc="Alertas de vencimiento y actividad de IA" action={<Toggle active={true} />} />
                   <SettingRow icon={Globe} label="Idioma del Sistema" desc="Localización de la plataforma" action={
                     <select className="bg-white border-2 border-slate-100 rounded-xl px-4 py-2 text-[10px] font-black uppercase outline-none focus:border-indigo-400">
                        <option>Español (ES)</option>
                        <option>English (US)</option>
                        <option>Português (BR)</option>
                     </select>
                   } />
                   <SettingRow icon={Database} label="Respaldos en la Nube" desc="Sincronización automática cada 5 minutos" action={<button className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[9px] font-black uppercase border border-indigo-100">Sincronizar Ya</button>} />
                   
                   <div className="pt-10">
                      <button className="flex items-center gap-3 px-8 py-4 bg-rose-50 text-rose-600 rounded-[2rem] border border-rose-100 text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-sm">
                         <LogOut size={16} /> Cerrar Sesión del Sistema
                      </button>
                   </div>
                </div>
              )}
           </div>
        </main>
      </div>
    </div>
  );
};

const NavButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${
      active ? 'bg-slate-900 text-white shadow-xl translate-x-2' : 'hover:bg-slate-50 text-slate-500'
    }`}
  >
    <Icon size={18} className={active ? 'text-indigo-400' : 'group-hover:text-indigo-600'} />
    <span className={`text-[11px] font-black uppercase tracking-tight ${active ? 'text-white' : ''}`}>{label}</span>
    {active && <ChevronRight size={14} className="ml-auto text-indigo-400" />}
  </button>
);

const Toggle = ({ active }: { active: boolean }) => (
  <div className={`w-12 h-6 rounded-full p-1 transition-all ${active ? 'bg-indigo-600' : 'bg-slate-200'}`}>
     <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all ${active ? 'translate-x-6' : ''}`} />
  </div>
);