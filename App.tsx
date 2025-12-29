
import React, { useState, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, FolderKanban, Wallet, Package, Cpu, Palette, 
  Calendar as CalendarIcon, FileText, BarChart3, Plus, Menu, X, 
  ChevronDown, ChevronUp, CheckSquare, Trash2, Edit3, Folder as FolderIcon, 
  ArrowLeft, LayoutGrid, Rows as RowsIcon, Bot, Settings, Layers, 
  Sparkles, ArrowRight, Briefcase, Check, Wand2, TrendingUp, Users, 
  Type, Eye, Edit, Save, PlusCircle, Paperclip, Activity, ChevronRight,
  Landmark, User, ShoppingBag, Tag, Boxes, Layout, List, Table as TableIcon, Zap,
  CornerDownRight, Search, Settings2, MessageSquare, Info, FlaskConical, Cpu as AgentIcon,
  Mic, Image as ImageIcon, BrainCircuit, Monitor, ShieldCheck, Globe, Users as UsersGroup,
  CheckCircle2, Monitor as WebIcon, Loader2, Book, BookOpen, Gamepad2, Calendar as CalendarBtn,
  Code2, Terminal, Receipt, Box, Clock, AlertCircle, ListTodo, Paperclip as ClipIcon,
  MessageSquare as MsgIcon, Send, PlusSquare, MinusSquare, ArrowUpRight, ArrowDownLeft,
  PanelLeftClose, PanelLeft, Moon, Sun
} from 'lucide-react';
import { TaskStatus, Priority, ProjectType, Project, Task, FinanceRecord, Workspace, ModuleType, DocItem, DocItemType, SubTask, AccountRecord, PaymentEntry, CustomField, Attachment, InventoryItem, AppRecord, Agent, WebsiteRecord, SoftTechProject, IADirectoryItem } from './types';
import { FinanceModule } from './components/FinanceModule';
import { InventoryModule } from './components/InventoryModule';
import { CreativeModule } from './components/CreativeModule';
import { CalendarModule } from './components/CalendarModule';
import { DocsModule } from './components/DocsModule';
import { AppsModule } from './components/AppsModule';
import { AnalyticsModule } from './components/AnalyticsModule';
import { ProjectModule } from './components/ProjectModule';
import { IACreativeModule } from './components/IACreativeModule';
import { AgentsSquadModule } from './components/AgentsSquadModule';
import { WebStudioModule } from './components/WebStudioModule';
import { SoftTechModule } from './components/SoftTechModule';
import { SettingsModule } from './components/SettingsModule';
import { Login } from './components/Login';
import { LaboratoryModule } from './components/LaboratoryModule';
import { IADirectoryModule } from './components/IADirectoryModule';

import { WorkspaceWizard } from './components/WorkspaceWizard';
import { NotificationContainer, NotificationItem, NotificationType } from './components/Notification';
import { generateProjectStructure, forgeAppArchitecture } from './services/geminiService';
import { calculateWeightedProgress } from './utils/projectHelpers';
import { useAuth } from './contexts/AuthContext';

const formatDate = (date: Date) => date.toISOString().split('T')[0];

const ALL_MODULES: { id: ModuleType; label: string; icon: any; desc: string }[] = [
  { id: 'projects', label: 'Proyectos', icon: FolderKanban, desc: 'Gestión de tareas y roadmaps' },
  { id: 'finance', label: 'Finanzas', icon: Wallet, desc: 'Flujo de caja y cuentas' },
  { id: 'inventory', label: 'Inventario', icon: Package, desc: 'Control de activos físicos/digitales' },
  { id: 'soft_tech', label: 'Soft Tech', icon: Code2, desc: 'Ingeniería de software IA' },
  { id: 'apps', label: 'Apps', icon: Cpu, desc: 'Micro-servicios generados por IA' },
  { id: 'creative', label: 'Creativo', icon: Palette, desc: 'Estudio de diseño y contenido' },
  { id: 'agents_squad', label: 'Agents Squad', icon: UsersGroup, desc: 'Flota de agentes especializados' },
  { id: 'websites', label: 'Websites', icon: WebIcon, desc: 'Forja de sitios web inteligentes' },
  { id: 'ia_creative', label: 'IA Creative', icon: BrainCircuit, desc: 'Labs y Agentes Autónomos' },
  { id: 'laboratory', label: 'Laboratory', icon: FlaskConical, desc: 'Entorno de pruebas IA' },
  { id: 'ia_directory', label: 'IA Directory', icon: Globe, desc: 'Directorio de IAs' },
  { id: 'calendar', label: 'Calendario', icon: CalendarIcon, desc: 'Planificación temporal' },
  { id: 'docs', label: 'Documentos', icon: FileText, desc: 'Base de conocimiento' },
  { id: 'analytics', label: 'Análisis', icon: BarChart3, desc: 'Métricas y KPIs' },
  { id: 'settings', label: 'Configuración', icon: Settings, desc: 'Preferencias del sistema' },
];

const MODULE_THEMES: Record<string, any> = {
  dashboard: { primary: 'bg-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-600', shadow: 'shadow-indigo-100', hover: 'hover:bg-indigo-700' },
  projects: { primary: 'bg-violet-600', bg: 'bg-violet-50', border: 'border-violet-200', text: 'text-violet-600', shadow: 'shadow-violet-100', hover: 'hover:bg-violet-700' },
  finance: { primary: 'bg-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-600', shadow: 'shadow-emerald-100', hover: 'hover:bg-emerald-700' },
  inventory: { primary: 'bg-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600', shadow: 'shadow-amber-100', hover: 'hover:bg-amber-700' },
  apps: { primary: 'bg-sky-600', bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-600', shadow: 'shadow-sky-100', hover: 'hover:bg-sky-700' },
  creative: { primary: 'bg-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-600', shadow: 'shadow-rose-100', hover: 'hover:bg-rose-700' },
  agents_squad: { primary: 'bg-slate-900', bg: 'bg-slate-800', border: 'border-slate-700', text: 'text-white', shadow: 'shadow-slate-900/50', hover: 'hover:bg-black' },
  soft_tech: { primary: 'bg-slate-800', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-800', shadow: 'shadow-slate-100', hover: 'hover:bg-slate-900' },
  websites: { primary: 'bg-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-600', shadow: 'shadow-cyan-100', hover: 'hover:bg-cyan-700' },
  calendar: { primary: 'bg-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-600', shadow: 'shadow-cyan-100', hover: 'hover:bg-cyan-700' },
  docs: { primary: 'bg-slate-700', bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-700', shadow: 'shadow-slate-200', hover: 'hover:bg-slate-800' },
  ia_creative: { primary: 'bg-fuchsia-600', bg: 'bg-fuchsia-50', border: 'border-fuchsia-200', text: 'text-fuchsia-600', shadow: 'shadow-fuchsia-100', hover: 'hover:bg-fuchsia-700' },
  laboratory: { primary: 'bg-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-600', shadow: 'shadow-indigo-100', hover: 'hover:bg-indigo-700' },
  ia_directory: { primary: 'bg-teal-600', bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-600', shadow: 'shadow-teal-100', hover: 'hover:bg-teal-700' },
  analytics: { primary: 'bg-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', shadow: 'shadow-blue-100', hover: 'hover:bg-blue-700' },
  settings: { primary: 'bg-slate-600', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-600', shadow: 'shadow-slate-100', hover: 'hover:bg-slate-700' },
};

const MODULE_THEMES_DARK: Record<string, any> = {
  dashboard: { primary: 'bg-indigo-500', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', text: 'text-indigo-400', shadow: 'shadow-indigo-900/20', hover: 'hover:bg-indigo-600' },
  projects: { primary: 'bg-violet-500', bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-400', shadow: 'shadow-violet-900/20', hover: 'hover:bg-violet-600' },
  finance: { primary: 'bg-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', shadow: 'shadow-emerald-900/20', hover: 'hover:bg-emerald-600' },
  inventory: { primary: 'bg-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', shadow: 'shadow-amber-900/20', hover: 'hover:bg-amber-600' },
  apps: { primary: 'bg-sky-500', bg: 'bg-sky-500/10', border: 'border-sky-500/20', text: 'text-sky-400', shadow: 'shadow-sky-900/20', hover: 'hover:bg-sky-600' },
  creative: { primary: 'bg-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400', shadow: 'shadow-rose-900/20', hover: 'hover:bg-rose-600' },
  agents_squad: { primary: 'bg-slate-700', bg: 'bg-slate-800', border: 'border-slate-700', text: 'text-slate-100', shadow: 'shadow-slate-900/50', hover: 'hover:bg-slate-600' },
  soft_tech: { primary: 'bg-indigo-500', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', text: 'text-indigo-400', shadow: 'shadow-indigo-900/20', hover: 'hover:bg-indigo-600' },
  websites: { primary: 'bg-cyan-500', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', shadow: 'shadow-cyan-900/20', hover: 'hover:bg-cyan-600' },
  calendar: { primary: 'bg-cyan-500', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', shadow: 'shadow-cyan-900/20', hover: 'hover:bg-cyan-600' },
  docs: { primary: 'bg-slate-600', bg: 'bg-slate-700', border: 'border-slate-600', text: 'text-slate-300', shadow: 'shadow-slate-900/20', hover: 'hover:bg-slate-500' },
  ia_creative: { primary: 'bg-fuchsia-500', bg: 'bg-fuchsia-500/10', border: 'border-fuchsia-500/20', text: 'text-fuchsia-400', shadow: 'shadow-fuchsia-900/20', hover: 'hover:bg-fuchsia-600' },
  laboratory: { primary: 'bg-indigo-500', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', text: 'text-indigo-400', shadow: 'shadow-indigo-900/20', hover: 'hover:bg-indigo-600' },
  analytics: { primary: 'bg-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', shadow: 'shadow-blue-900/20', hover: 'hover:bg-blue-600' },
  settings: { primary: 'bg-slate-600', bg: 'bg-slate-700', border: 'border-slate-600', text: 'text-slate-300', shadow: 'shadow-slate-900/20', hover: 'hover:bg-slate-500' },
};


const SidebarItem = ({ icon: Icon, label, active, onClick, theme, collapsed, darkMode }: any) => (
  <button 
    onClick={onClick}
    title={collapsed ? label : ""}
    className={`w-full flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-2 rounded-xl transition-all duration-200 group ${
      active 
        ? `${theme.primary} text-white shadow-lg ${theme.shadow}` 
        : `${darkMode ? 'text-slate-400 hover:bg-slate-800' : `text-slate-500 hover:${theme.bg}`} hover:${theme.text} hover:shadow-sm`
    }`}
  >
    <Icon size={16} className={active ? 'text-white' : `${darkMode ? 'text-slate-500' : 'text-slate-400'} group-hover:${theme.text}`} />
    {!collapsed && <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-white' : ''}`}>{label}</span>}
  </button>
);

const DashboardView = ({ projects, theme, isEditMode, mainTitle, onTitleChange, darkMode }: any) => {
  const stats = {
    total: projects.length,
    active: projects.filter((p: any) => p.status === 'Active').length,
    completed: projects.reduce((acc: number, p: any) => acc + p.tasks.filter((t: any) => t.status === TaskStatus.DONE).length, 0),
    avgProgress: projects.length > 0 ? Math.round(projects.reduce((acc: number, p: any) => acc + p.progress, 0) / projects.length) : 0
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex flex-col gap-1">
        {isEditMode ? (
          <input 
            value={mainTitle} 
            onChange={(e) => onTitleChange(e.target.value)}
            className={`text-3xl font-black border-2 rounded-xl px-3 py-1.5 outline-none w-fit tracking-tighter ${darkMode ? 'bg-[#0b0e11] border-indigo-500 text-white' : 'bg-white border-indigo-200 text-slate-800'}`}
          />
        ) : (
          <h2 className={`text-3xl font-black tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-800'}`}>{mainTitle}</h2>
        )}
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Panel de Control Inteligente • {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Layers, label: 'Proyectos', value: stats.total, color: 'indigo' },
          { icon: CheckCircle2, label: 'Completadas', value: stats.completed, color: 'emerald' },
          { icon: TrendingUp, label: 'Progreso', value: `${stats.avgProgress}%`, color: 'amber' },
          { icon: Zap, label: 'Activos', value: stats.active, color: 'rose' }
        ].map((s, i) => (
          <div key={i} className={`p-4 rounded-2xl border shadow-sm group transition-all ${darkMode ? 'bg-[#131823] border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-blue-400'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-xl bg-${s.color}-50 text-${s.color}-600 group-hover:scale-110 transition-transform ${darkMode ? `bg-${s.color}-500/10 text-${s.color}-400` : ''}`}><s.icon size={16} /></div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
            </div>
            <p className={`text-2xl font-black ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 rounded-3xl border p-6 shadow-sm ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2"><Activity size={14}/> Actividad de Proyectos</h3>
           </div>
           <div className="space-y-4">
              {projects.filter((p: any) => p.status === 'Active').slice(0, 5).map((p: any) => (
                <div key={p.id} className="space-y-1.5">
                   <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                      <span className={`truncate max-w-[80%] ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{p.title}</span>
                      <span className="text-slate-400">{p.progress}%</span>
                   </div>
                   <div className={`w-full h-1 rounded-full overflow-hidden ${darkMode ? 'bg-slate-700' : 'bg-slate-100'}`}>
                      <div className={`h-full ${MODULE_THEMES[p.type]?.primary || 'bg-indigo-600'} transition-all`} style={{ width: `${p.progress}%` }} />
                   </div>
                </div>
              ))}

              {projects.filter((p: any) => p.status === 'Active').length === 0 && <p className="text-[10px] text-slate-300 italic text-center py-6">Sin proyectos activos recientes.</p>}
           </div>
        </div>
        
        <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden group flex flex-col justify-between">
           <div className="relative z-10">
              <Sparkles className="text-amber-400 mb-4" size={24} />
              <h3 className="text-lg font-black uppercase tracking-tight mb-2">Nexus IA Forger</h3>
              <p className="text-slate-400 text-[10px] font-medium leading-relaxed mb-4">Genera arquitecturas de proyectos en segundos.</p>
           </div>
           <button className="relative z-10 w-full py-3 bg-white text-slate-900 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95">Iniciar Consulta</button>
           <Bot size={120} className="absolute -right-12 -bottom-12 text-white/5 rotate-12" />
        </div>
      </div>
    </div>
  );
};

const ProjectList = ({ projects, onSelect, onEdit, onDelete, theme, darkMode }: any) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 animate-in slide-in-from-bottom duration-500">
    {projects.map((p: any) => (
      <div 
        key={p.id} 
        onClick={() => onSelect(p)}
        className={`rounded-2xl border hover:shadow-xl hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 ease-out group cursor-pointer relative overflow-hidden flex flex-col h-full project-card ${darkMode ? 'bg-[#131823] border-slate-600 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-white border-slate-200 hover:border-blue-600'}`}
      >
        <div className={`absolute top-0 left-0 w-full transition-all duration-300 ${MODULE_THEMES[p.type]?.primary || 'bg-indigo-600'} h-0 group-hover:h-1.5`} />
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-3">
            <div className={`px-2 py-0.5 rounded-lg text-[7px] font-black uppercase tracking-widest ${darkMode ? 'bg-slate-800 text-slate-300 border-slate-700' : `${MODULE_THEMES[p.type]?.bg || 'bg-indigo-50'} ${MODULE_THEMES[p.type]?.text || 'text-indigo-600'} border`}`}>{p.type}</div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
              <button onClick={(e) => { e.stopPropagation(); onEdit(p); }} className={`p-1 rounded-lg border hover:shadow-md ${darkMode ? 'bg-slate-800 text-slate-400 border-slate-700 hover:text-indigo-400' : 'bg-white text-slate-400 border-slate-100 hover:text-indigo-600'}`}><Edit3 size={10}/></button>
              <button onClick={(e) => { e.stopPropagation(); onDelete(p.id); }} className={`p-1 rounded-lg border hover:shadow-md ${darkMode ? 'bg-slate-800 text-slate-400 border-slate-700 hover:text-rose-400' : 'bg-white text-slate-400 border-slate-100 hover:text-rose-500'}`}><Trash2 size={10}/></button>
            </div>
          </div>
          <h3 className={`text-sm font-black leading-tight mb-1.5 transition-colors line-clamp-2 uppercase tracking-tight ${darkMode ? 'text-slate-100 group-hover:text-indigo-400' : 'text-slate-800 group-hover:text-indigo-600'}`}>{p.title}</h3>
          <p className={`text-[10px] line-clamp-2 mb-4 font-medium leading-relaxed flex-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{p.description}</p>
          
          <div className={`space-y-1 pt-3 border-t ${darkMode ? 'border-slate-700' : 'border-slate-50'}`}>
             <div className="flex justify-between text-[7px] font-black uppercase tracking-widest text-slate-400">
               <span>Progreso</span>
               <span className={theme.text}>{p.progress}%</span>
             </div>
             <div className={`w-full h-1 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
               <div className={`h-full ${MODULE_THEMES[p.type]?.primary || 'bg-indigo-600'} transition-all duration-700`} style={{ width: `${p.progress}%` }} />
             </div>
          </div>
        </div>
      </div>
    ))}
    <button 
      onClick={() => onEdit(null)}
      className={`border rounded-2xl flex flex-col items-center justify-center p-4 transition-all duration-300 group min-h-[180px] ${darkMode ? 'bg-[#131823]/50 border-slate-700 text-slate-500 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)] hover:text-indigo-400 hover:bg-[#131823]' : 'bg-white/50 border-slate-200 text-slate-300 hover:border-blue-600 hover:text-blue-600 hover:bg-white'}`}
    >
      <div className={`p-2.5 rounded-full border-2 mb-2 transition-all ${darkMode ? 'border-slate-700 group-hover:border-indigo-500' : 'border-slate-100 group-hover:border-blue-200'}`}>
        <Plus size={20} />
      </div>
      <p className="text-[8px] font-black uppercase tracking-widest">Nuevo Proyecto</p>
    </button>
  </div>
);

// RECURSIVE RENDERER FOR SUBTASKS
interface RenderSubTaskProps { 
  subtask: SubTask;
  depth?: number;
  toggleSubTask: (id: string) => void;
  updateSubTaskTitle: (id: string, val: string) => void;
  addSubTask: (id?: string | null) => void;
  deleteSubTask: (id: string) => void;
  darkMode?: boolean;
}

const RenderSubTask: React.FC<RenderSubTaskProps> = ({ 
  subtask, 
  depth = 0, 
  toggleSubTask, 
  updateSubTaskTitle, 
  addSubTask, 
  deleteSubTask,
  darkMode
}) => (
  <div className="space-y-3">
    <div className="flex items-center gap-3 group">
      <button 
        onClick={() => toggleSubTask(subtask.id)} 
        className={`p-1 rounded-md border-2 transition-all ${subtask.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 text-transparent'}`}
      >
        <Check size={depth === 0 ? 10 : 8} />
      </button>
      <input
        value={subtask.title} 
        onChange={e => updateSubTaskTitle(subtask.id, e.target.value)} 
        placeholder="Tarea..."
        className={`bg-transparent outline-none w-full text-xs font-black uppercase tracking-tight border-b-2 py-1 transition-all ${subtask.completed ? 'line-through text-slate-500 border-transparent' : `${darkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-800 placeholder:text-slate-400'} border-slate-200 focus:border-indigo-400`}`}
      />
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
        <button 
          onClick={() => addSubTask(subtask.id)} 
          title="Añadir nivel inferior"
          className="p-1.5 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
        >
          <PlusCircle size={14} />
        </button>
        <button 
          onClick={() => deleteSubTask(subtask.id)} 
          className="p-1.5 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
    {subtask.subtasks && subtask.subtasks.length > 0 && (
      <div className="ml-8 space-y-3 border-l-2 border-slate-50 pl-6 transition-all">
        {subtask.subtasks.map(child => (
          <RenderSubTask 
             key={child.id} 
             subtask={child} 
             depth={depth + 1} 
             toggleSubTask={toggleSubTask}
             updateSubTaskTitle={updateSubTaskTitle}
             addSubTask={addSubTask}
             deleteSubTask={deleteSubTask}
             darkMode={darkMode}
          />
        ))}
      </div>
    )}
  </div>
);

export default function App() {
  const { user, loading } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [softTechProjects, setSoftTechProjects] = useState<SoftTechProject[]>([]);
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>([]);
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [docItems, setDocItems] = useState<DocItem[]>([]);
  const [iaDirectoryItems, setIaDirectoryItems] = useState<IADirectoryItem[]>([]);
  
  // States for Documents Module Navigation
  const [currentDocFolderId, setCurrentDocFolderId] = useState<string | null>(null);
  const [docSearchTerm, setDocSearchTerm] = useState('');

  const [apps, setApps] = useState<AppRecord[]>([]);
  const [websites, setWebsites] = useState<WebsiteRecord[]>([]);
  const [agents, setAgents] = useState<Agent[]>([
    { id: 'a-1', name: 'Nexus Prime', role: 'Arquitecto de Sistemas', status: 'Idle', instruction: 'Eres un arquitecto experto...', icon: 'Bot', model: 'gemini-2.0-flash-exp' },
    { id: 'a-2', name: 'Visionary', role: 'Diseñador Visual', status: 'Idle', instruction: 'Eres un experto en Imagen...', icon: 'ImageIcon', model: 'gemini-2.5-flash-image' }
  ]);
  
  const [incomeCategories, setIncomeCategories] = useState<string[]>(['Ventas', 'Servicios', 'Consultoría', 'Inversiones']);
  const [expenseCategories, setExpenseCategories] = useState<string[]>(['Servidores', 'Suscripciones', 'Marketing', 'Hardware', 'Oficina']);
  const [inventoryCategories, setInventoryCategories] = useState<string[]>(['Electrónica', 'Mobiliario', 'Vehículos', 'Otros']);

  const [isUIEditMode, setIsUIEditMode] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mainAppTitle, setMainAppTitle] = useState('Nexus GRN');
  const [inventoryViewMode, setInventoryViewMode] = useState<'grid' | 'list' | 'table' | 'categories'>('grid');
  
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // States for Modules
  const [isForgingCreative, setIsForgingCreative] = useState(false);
  
  // Modals
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isFinanceTransModalOpen, setIsFinanceTransModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [accountTypeToCreate, setAccountTypeToCreate] = useState<'CxC' | 'CxP'>('CxC');
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [isAppsModalOpen, setIsAppsModalOpen] = useState(false);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [isWorkspaceSelectOpen, setIsWorkspaceSelectOpen] = useState(false);

  // Advanced Task State
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskFormState, setTaskFormState] = useState<Partial<Task>>({});
  const [activeTaskModalTab, setActiveTaskModalTab] = useState<'info' | 'subtasks' | 'comments' | 'custom' | 'files'>('info');

  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingApp, setEditingApp] = useState<AppRecord | null>(null);
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
  const [editingInventoryItem, setEditingInventoryItem] = useState<InventoryItem | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const notify = (message: string, type: NotificationType = 'info') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId) || workspaces[0];
  const activeTheme = isDarkMode 
    ? (MODULE_THEMES_DARK[activeTab] || MODULE_THEMES_DARK.dashboard)
    : (MODULE_THEMES[activeTab] || MODULE_THEMES.dashboard);

  // --- DATA LOADING ---
  
  // 1. Fetch Workspaces on Auth
  React.useEffect(() => {
    if (user) {
      import('./services/dataService').then(({ fetchWorkspaces }) => {
        fetchWorkspaces().then(data => {
          setWorkspaces(data);
          if (data.length > 0 && !activeWorkspaceId) {
            setActiveWorkspaceId(data[0].id);
          }
        }).catch(err => console.error("Error fetching workspaces:", err));
      });
    }
  }, [user]);

  // 2. Fetch Workspace Data when activeWorkspace changes
  React.useEffect(() => {
    if (activeWorkspaceId) {
      import('./services/dataService').then(service => {
        service.fetchProjects(activeWorkspaceId).then(setProjects).catch(console.error);
        service.fetchFinanceRecords(activeWorkspaceId).then(setFinanceRecords).catch(console.error);
        service.fetchAccounts(activeWorkspaceId).then(setAccounts).catch(console.error);
        service.fetchDocItems(activeWorkspaceId).then(setDocItems).catch(console.error);
        service.fetchInventoryItems(activeWorkspaceId).then(setInventoryItems).catch(console.error);
        service.fetchApps(activeWorkspaceId).then(setApps).catch(console.error);
        service.fetchAgents(activeWorkspaceId).then(setAgents).catch(console.error);
        service.fetchWebsites(activeWorkspaceId).then(setWebsites).catch(console.error);
        service.fetchSoftTechProjects(activeWorkspaceId).then(setSoftTechProjects).catch(console.error);
        service.fetchIADirectoryItems(activeWorkspaceId).then(setIaDirectoryItems).catch(console.error);
      });
    }
  }, [activeWorkspaceId]);

  // Logic Handlers
  const handleUpdateProject = (updated: Project) => {
    const progress = calculateWeightedProgress(updated.tasks);
    const finalProject = { ...updated, progress };
    setProjects(prev => prev.map(p => p.id === updated.id ? finalProject : p));
    if (selectedProject?.id === updated.id) setSelectedProject(finalProject);
  };

  const handleSaveProject = async (proj: Partial<Project>) => {
    const { createProject, updateProject } = await import('./services/dataService');
    
    // Check for ID in the project object itself (for CreativeModule updates) or the editingProject state
    const projectId = proj.id || editingProject?.id;

    if (projectId) {
      try {
        const updated = await updateProject(projectId, proj);
        handleUpdateProject(updated);
      } catch (e) {
        notify('Error al actualizar proyecto', 'error');
        console.error(e);
      }
    } else {
      try {
        const newProj = await createProject({
          ...proj,
          workspaceId: activeWorkspaceId || workspaces[0]?.id,
          title: proj.title || 'Nuevo Proyecto',
          description: proj.description || '',
          type: proj.type || ProjectType.GENERIC,
          status: 'Active',
          progress: 0,
          budget: 0
        } as any);
        setProjects(prev => [newProj, ...prev]);
      } catch (e) {
        notify('Error al crear proyecto', 'error');
        console.error(e);
      }
    }
    setIsProjectModalOpen(false);
    setEditingProject(null);
  };

  const handleStartCreativeAI = async (type: ProjectType) => {
    const idea = window.prompt(`Describe tu idea para el ${type}:`, "Un libro sobre aventuras en el espacio...");
    if (!idea) return;
    
    setIsForgingCreative(true);
    try {
      const structure = await generateProjectStructure(idea, type);
      const newProj: Project = {
        id: `p-${Date.now()}`,
        workspaceId: activeWorkspaceId || workspaces[0]?.id,
        title: structure.projectTitle || `Nuevo ${type}`,
        description: structure.description || idea,
        type: type,
        status: 'Active',
        progress: 0,
        tasks: structure.tasks.map((t: any, i: number) => ({
          id: `t-${Date.now()}-${i}`,
          title: t.title,
          status: TaskStatus.TODO,
          priority: t.priority as Priority || Priority.MEDIUM,
          subtasks: t.subtasks.map((st: string, si: number) => ({
            id: `st-${Date.now()}-${i}-${si}`,
            title: st,
            completed: false
          })),
          comments: [],
          customFields: [],
          attachments: []
        })),
        metadata: {
          ...structure,
          type: type
        }
      };
      setProjects(prev => [...prev, newProj]);
      setSelectedProject(newProj);
    } catch (err) {
      console.error(err);
      notify("Nexus Forge Error: No se pudo generar la estructura. Verifica tu conexión.", 'error');
    } finally {
      setIsForgingCreative(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (window.confirm('¿Eliminar proyecto y todas sus tareas permanentemente?')) {
      try {
        const { deleteProject } = await import('./services/dataService');
        await deleteProject(id);
        setProjects(prev => prev.filter(p => p.id !== id));
        if (selectedProject?.id === id) setSelectedProject(null);
        notify('Proyecto eliminado correctamente', 'success');
      } catch (e) {
        console.error(e);
        notify('Error al eliminar proyecto', 'error');
      }
    }
  };

  const openTaskModal = (task: Task | null) => {
    setEditingTask(task);
    if (task) {
      setTaskFormState({ ...task });
    } else {
      setTaskFormState({
        title: '',
        status: TaskStatus.TODO,
        priority: Priority.MEDIUM,
        dueDate: formatDate(new Date()),
        description: '',
        subtasks: [],
        comments: [],
        customFields: [],
        attachments: [],
        sprint: ''
      });
    }
    setActiveTaskModalTab('info');
    setIsTaskModalOpen(true);
  };

  const handleAddTaskAtDate = (date: string) => {
    let targetProject = selectedProject;
    
    if (!targetProject) {
      const workspaceProjects = projects.filter(p => p.workspaceId === activeWorkspaceId);
      if (workspaceProjects.length === 0) {
        // Create a default project for events if none exists
        const defaultProj: Project = {
          id: `p-events-${Date.now()}`,
          workspaceId: activeWorkspaceId || workspaces[0]?.id,
          title: 'Calendario de Eventos',
          description: 'Proyecto automático para eventos programados desde el calendario.',
          type: ProjectType.GENERIC,
          status: 'Active',
          progress: 0,
          tasks: []
        };
        setProjects(prev => [...prev, defaultProj]);
        targetProject = defaultProj;
      } else {
        targetProject = workspaceProjects[0];
      }
    }
    
    setSelectedProject(targetProject);

    setTaskFormState({
      title: '',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      dueDate: date,
      description: '',
      subtasks: [],
      comments: [],
      customFields: [],
      attachments: [],
      sprint: ''
    });
    setEditingTask(null);
    setActiveTaskModalTab('info');
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async () => {
    if (!selectedProject) {
        console.error("No selected project to save task to");
        return;
    }
    const { createTask, updateTask } = await import('./services/dataService');

    // Clean and prepare task data
    const taskData: any = {
      title: taskFormState.title || 'Nueva Tarea', 
      status: taskFormState.status || TaskStatus.TODO,
      priority: taskFormState.priority || Priority.MEDIUM,
      dueDate: taskFormState.dueDate,
      description: taskFormState.description || '',
      subtasks: taskFormState.subtasks?.map((st: any) => ({ ...st, id: st.id || `st-${Date.now()}-${Math.random()}` })) || [],
      comments: taskFormState.comments || [],
      customFields: taskFormState.customFields || [],
      attachments: taskFormState.attachments || [],
      sprint: taskFormState.sprint || null, 
      type: taskFormState.type || 'task', 
      assignee: taskFormState.assignee || null 
    };

    console.log("Saving task payload:", taskData, "Project ID:", selectedProject.id);

    try {
      if (editingTask) {
        const updatedTask = await updateTask(editingTask.id, taskData);
        // fetch fresh tasks or just update local
        const updatedTasks = selectedProject.tasks.map(t => t.id === updatedTask.id ? updatedTask : t);
        handleUpdateProject({ ...selectedProject, tasks: updatedTasks });
      } else {
        const newTask = await createTask(taskData, selectedProject.id);
        const updatedTasks = [...selectedProject.tasks, newTask];
        handleUpdateProject({ ...selectedProject, tasks: updatedTasks });
      }
      setIsTaskModalOpen(false);
      setEditingTask(null);
      notify('Tarea guardada correctamente', 'success');
    } catch (e: any) {
      console.error("Task Save Error:", e);
      notify(`Error al guardar tarea: ${e.message || 'Error desconocido'}`, 'error');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!selectedProject) return;
    if (window.confirm('¿Eliminar esta tarea?')) {
      try {
        const { deleteTask } = await import('./services/dataService');
        await deleteTask(taskId);
        const updatedTasks = selectedProject.tasks.filter(t => t.id !== taskId);
        handleUpdateProject({ ...selectedProject, tasks: updatedTasks });
        setIsTaskModalOpen(false);
      } catch (e) {
        console.error(e);
        notify('Error al eliminar tarea', 'error');
      }
    }
  };

  const handleCreateFinanceRecord = async (record: Omit<FinanceRecord, 'id'>) => {
      try {
        const { createFinanceRecord } = await import('./services/dataService');
        const newRec = await createFinanceRecord(record);
        setFinanceRecords(prev => [...prev, { ...newRec, workspaceId: activeWorkspaceId }]);
      } catch(e) { console.error(e); }
  };

  const handleDeleteFinanceRecord = async (id: string) => {
      try {
        const { deleteFinanceRecord } = await import('./services/dataService');
        await deleteFinanceRecord(id);
        setFinanceRecords(prev => prev.filter(f => f.id !== id));
      } catch(e) { console.error(e); }
  };

  const handleCreateAccount = async (account: Omit<AccountRecord, 'id'>) => {
      try {
        const { createAccount } = await import('./services/dataService');
        const newAcc = await createAccount(account);
        setAccounts(prev => [...prev, { ...newAcc, workspaceId: activeWorkspaceId, status: 'Pending', history: [], paidAmount: 0 }]);
      } catch(e) { console.error(e); }
  };

  const handleUpdateAccount = async (account: AccountRecord) => {
      try {
        const { updateAccount } = await import('./services/dataService');
        const updated = await updateAccount(account.id, account);
        setAccounts(prev => prev.map(a => a.id === updated.id ? updated : a));
      } catch(e) { console.error(e); }
  };
    
  const handleDeleteAccount = async (id: string) => {
       try {
         const { deleteAccount } = await import('./services/dataService');
         await deleteAccount(id);
         setAccounts(prev => prev.filter(a => a.id !== id));
       } catch(e) { console.error(e); }
  };

  const handleAddPayment = async (accId: string, pay: PaymentEntry) => {
      try {
        const { updateAccount } = await import('./services/dataService');
        const account = accounts.find(a => a.id === accId);
        if(!account) return;
        
        const newPaidAmount = account.paidAmount + pay.amount;
        const newHistory = [...account.history, { ...pay, id: `p-${Date.now()}` }];
        const newStatus = newPaidAmount >= account.totalAmount ? 'Paid' : 'Partial';

        const updated = await updateAccount(accId, { 
            paidAmount: newPaidAmount, 
            history: newHistory,
            status: newStatus as any
        });
        setAccounts(prev => prev.map(a => a.id === accId ? updated : a));
      } catch(e) { console.error(e); }
  };

  const handleSaveInventoryItem = async (item: Omit<InventoryItem, 'id' | 'status' | 'lastUpdated' | 'workspaceId'>) => {
    try {
      const { createInventoryItem, updateInventoryItem } = await import('./services/dataService');
      const status = item.quantity > item.minQuantity ? 'In Stock' : (item.quantity > 0 ? 'Low Stock' : 'Out of Stock');
      const lastUpdated = formatDate(new Date());

      if (editingInventoryItem) {
        const updated = await updateInventoryItem(editingInventoryItem.id, { ...item, status: status as any, lastUpdated });
        setInventoryItems(prev => prev.map(i => i.id === editingInventoryItem.id ? updated : i)); 
      } else {
        const newItem = await createInventoryItem({ ...item, workspaceId: activeWorkspaceId || '', status: status as any, lastUpdated });
        setInventoryItems(prev => [...prev, newItem]);
      }
      setIsInventoryModalOpen(false);
      setEditingInventoryItem(null);
    } catch (e) { console.error(e); notify('Error al guardar inventario', 'error'); }
  };

  const handleUpdateInventoryQuantity = async (id: string, newQty: number) => {
    try {
      const { updateInventoryItem } = await import('./services/dataService');
      const item = inventoryItems.find(i => i.id === id);
      if(!item) return;
      const status = newQty > item.minQuantity ? 'In Stock' : (newQty > 0 ? 'Low Stock' : 'Out of Stock');
      const lastUpdated = formatDate(new Date());

      // Optimistic update
      setInventoryItems(prev => prev.map(i => i.id === id ? { ...i, quantity: newQty, status: status as any, lastUpdated } : i));
      await updateInventoryItem(id, { quantity: newQty, status: status as any, lastUpdated });
    } catch (e) { console.error(e); }
  };

  const handleDeleteInventoryItem = async (id: string) => {
    if(!window.confirm('¿Eliminar ítem?')) return;
    try {
      const { deleteInventoryItem } = await import('./services/dataService');
      await deleteInventoryItem(id);
      setInventoryItems(prev => prev.filter(i => i.id !== id));
    } catch(e) { console.error(e); }
  };

  const handleSaveApp = async (app: Omit<AppRecord, 'id' | 'workspaceId' | 'createdAt' | 'author' | 'status'>) => {
    try {
      const { createAppRecord, updateAppRecord } = await import('./services/dataService');
      
      if (editingApp) {
        const updated = await updateAppRecord(editingApp.id, app);
        setApps(prev => prev.map(a => a.id === editingApp.id ? updated : a));
      } else {
        const newApp = await createAppRecord({ 
          ...app, 
          workspaceId: activeWorkspaceId || '', 
          status: 'Live', 
          author: user?.email || 'Nexus User',
          createdAt: formatDate(new Date()) 
        });
        setApps(prev => [...prev, newApp]);
      }
      setIsAppsModalOpen(false);
      setEditingApp(null);
    } catch (e) { console.error(e); notify('Error al guardar App', 'error'); }
  };

  const handleDeleteApp = async (id: string) => {
    if(!window.confirm('¿Eliminar App?')) return;
    try {
      const { deleteAppRecord } = await import('./services/dataService');
      await deleteAppRecord(id);
      setApps(prev => prev.filter(a => a.id !== id));
    } catch(e) { console.error(e); }
  };

  const handleSaveWebsite = async (web: Partial<WebsiteRecord>) => {
    try {
       const { createWebsite, updateWebsite } = await import('./services/dataService');
       
       if (web.id) {
         // Update
         const updatedWeb = await updateWebsite(web.id, web);
         setWebsites(prev => prev.map(w => w.id === web.id ? updatedWeb : w));
       } else {
         // Create
         const newWeb = await createWebsite({ ...web, workspaceId: activeWorkspaceId || '', createdAt: formatDate(new Date()) } as any);
         setWebsites(prev => [...prev, newWeb]);
       }
    } catch(e){ console.error(e); notify('Error al guardar sitio web', 'error'); }
  };

  const handleDeleteWebsite = async (id: string) => {
    if(!window.confirm('¿Eliminar sitio web?')) return;
    try {
       const { deleteWebsite } = await import('./services/dataService');
       await deleteWebsite(id);
       setWebsites(prev => prev.filter(w => w.id !== id));
    } catch(e) { console.error(e); notify('Error al eliminar sitio web', 'error'); }
  };

  const handleSaveSoftTech = async (project: Omit<SoftTechProject, 'id' | 'workspaceId' | 'createdAt'>) => {
    try {
      const { createSoftTechProject } = await import('./services/dataService');
      const newProj = await createSoftTechProject({ ...project, workspaceId: activeWorkspaceId || '', createdAt: new Date().toISOString() });
      setSoftTechProjects(prev => [...prev, newProj]);
    } catch(e) { console.error(e); }
  };

  const handleSaveIADirectoryItem = async (item: Omit<IADirectoryItem, 'id'>) => {
    try {
      const { createIADirectoryItem } = await import('./services/dataService');
      const newItem = await createIADirectoryItem({ ...item, workspaceId: activeWorkspaceId || '' });
      setIaDirectoryItems(prev => [...prev, newItem]);
    } catch(e) { console.error(e); notify('Error al guardar IA', 'error'); } 
  };

  const handleUpdateIADirectoryItem = async (id: string, updates: Partial<IADirectoryItem>) => {
    try {
       const { updateIADirectoryItem } = await import('./services/dataService');
       const updated = await updateIADirectoryItem(id, updates);
       setIaDirectoryItems(prev => prev.map(i => i.id === id ? updated : i));
    } catch(e) { console.error(e); notify('Error al actualizar IA', 'error'); }
  };

  const handleDeleteIADirectoryItem = async (id: string) => {
    if(!window.confirm('¿Eliminar IA del directorio?')) return;
    try {
      const { deleteIADirectoryItem } = await import('./services/dataService');
      await deleteIADirectoryItem(id);
      setIaDirectoryItems(prev => prev.filter(i => i.id !== id));
    } catch(e) { console.error(e); notify('Error al eliminar IA', 'error'); }
  };

  const handleSaveWorkspace = async (ws: Partial<Workspace>) => {
    try {
      const { createWorkspace, updateWorkspace } = await import('./services/dataService');
      
      // Ensure 'laboratory' is in the modules list if it was selected or if we are just ensuring it's an option
      // The modal will handle the selection.
      
      if (ws.id) {
         // Update
         await updateWorkspace(ws.id, ws);
         setWorkspaces(prev => prev.map(w => w.id === ws.id ? { ...w, ...ws } as Workspace : w));
      } else {
         // Create
         const newWs = await createWorkspace({
            name: ws.name || 'Nuevo Espacio',
            modules: ws.modules || ['projects', 'laboratory'],
            color: ws.color || 'bg-indigo-600',
            ownerId: user?.id
         } as any);
         setWorkspaces(prev => [...prev, newWs]);
         setActiveWorkspaceId(newWs.id);
      }
      setIsWorkspaceModalOpen(false);
      setEditingWorkspace(null);
    } catch (e) {
      console.error(e);
      notify("Error al guardar espacio de trabajo", "error");
    }
  };

  const handleDeleteCategory = (cat: string, type: 'Ingreso' | 'Gasto') => {
    if (type === 'Ingreso') setIncomeCategories(prev => prev.filter(c => c !== cat));
    else setExpenseCategories(prev => prev.filter(c => c !== cat));
  };
  
  const handleUpdateFinanceCategory = (oldCat: string, newCat: string, type: 'Ingreso' | 'Gasto') => {
    if (type === 'Ingreso') setIncomeCategories(prev => prev.map(c => c === oldCat ? newCat : c));
    else setExpenseCategories(prev => prev.map(c => c === oldCat ? newCat : c));
  };

  const handleAddInventoryCategory = (cat: string) => {
    if (!inventoryCategories.includes(cat)) {
      setInventoryCategories(prev => [...prev, cat]);
    }
  };

  const handleUpdateInventoryCategory = (oldCat: string, newCat: string) => {
    setInventoryCategories(prev => prev.map(c => c === oldCat ? newCat : c));
  };

  const handleDeleteInventoryCategory = (cat: string) => {
    setInventoryCategories(prev => prev.filter(c => c !== cat));
  };

  // RECURSIVE SUBTASK HELPERS
  const addSubTask = (parentId: string | null = null) => {
    const newSt: SubTask = { id: `st-${Date.now()}`, title: '', completed: false, subtasks: [] };
    if (!parentId) {
      setTaskFormState(prev => ({ ...prev, subtasks: [...(prev.subtasks || []), newSt] }));
    } else {
      const updateSubtasks = (list: SubTask[]): SubTask[] => list.map(st => {
        if (st.id === parentId) return { ...st, subtasks: [...(st.subtasks || []), newSt] };
        if (st.subtasks && st.subtasks.length > 0) return { ...st, subtasks: updateSubtasks(st.subtasks) };
        return st;
      });
      setTaskFormState(prev => ({ ...prev, subtasks: updateSubtasks(prev.subtasks || []) }));
    }
  };

  const toggleSubTask = (id: string) => {
    const updateSubtasks = (list: SubTask[]): SubTask[] => list.map(st => {
      if (st.id === id) return { ...st, completed: !st.completed };
      if (st.subtasks && st.subtasks.length > 0) return { ...st, subtasks: updateSubtasks(st.subtasks) };
      return st;
    });
    setTaskFormState(prev => ({ ...prev, subtasks: updateSubtasks(prev.subtasks || []) }));
  };

  const deleteSubTask = (id: string) => {
    const updateSubtasks = (list: SubTask[]): SubTask[] => list.filter(st => st.id !== id).map(st => ({
      ...st, subtasks: st.subtasks ? updateSubtasks(st.subtasks) : []
    }));
    setTaskFormState(prev => ({ ...prev, subtasks: updateSubtasks(prev.subtasks || []) }));
  };

  const updateSubTaskTitle = (id: string, title: string) => {
    const updateSubtasks = (list: SubTask[]): SubTask[] => list.map(st => {
      if (st.id === id) return { ...st, title };
      if (st.subtasks && st.subtasks.length > 0) return { ...st, subtasks: updateSubtasks(st.subtasks) };
      return st;
    });
    setTaskFormState(prev => ({ ...prev, subtasks: updateSubtasks(prev.subtasks || []) }));
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#0a0c10] text-white">
        <Loader2 className="animate-spin text-indigo-500" size={48} />
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={() => {}} theme={MODULE_THEMES.dashboard} />;
  }

  if (workspaces.length === 0) {
    return <WorkspaceWizard allModules={ALL_MODULES} onComplete={async (ws) => {
      // Save workspace to Supabase
      try {
         const { createWorkspace } = await import('./services/dataService');
         const newWs = await createWorkspace({
            name: ws.name,
            modules: ws.modules,
            color: ws.color,
            ownerId: user?.id // Owner ID from Auth
         } as any);
         setWorkspaces([newWs]);
         setActiveWorkspaceId(newWs.id);
      } catch (e) {
         console.error(e);
         notify("Error creando espacio de trabajo", 'error');
      }
    }} />;
  }

  return (
    <div className={`flex h-screen font-sans overflow-hidden ${isDarkMode ? 'bg-[#0b0e11] text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <aside className={`hidden md:flex flex-col transition-all duration-300 ease-in-out overflow-hidden ${isSidebarCollapsed ? 'w-16' : 'w-44'} ${isDarkMode ? 'bg-[#0b0e11] border-r border-slate-700' : 'bg-white border-r border-slate-200'}`}>
        <div className={`p-3 border-b flex flex-col gap-2 relative ${isDarkMode ? 'border-slate-700' : 'border-slate-100'}`}>
           <div className={`flex items-center gap-2 mb-1 pl-1 ${isSidebarCollapsed ? 'justify-center' : ''}`}>
             <img src="/logo.png" alt="Logo" className="w-8 h-8 object-contain" />
             {!isSidebarCollapsed && <h1 className={`font-black text-sm tracking-tighter uppercase ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Nexus <span className="text-indigo-600">GRN</span></h1>}
           </div>
           <div className="relative">
             <button 
               onClick={() => setIsWorkspaceSelectOpen(!isWorkspaceSelectOpen)}
               className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} p-2 rounded-xl transition-all border group shadow-sm ${isDarkMode ? 'bg-[#131823] border-slate-700 hover:border-indigo-500' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-indigo-300'}`}
             >
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className={`w-6 h-6 rounded shrink-0 ${activeWorkspace?.color || 'bg-indigo-600'} flex items-center justify-center text-white text-[9px] font-black shadow-sm`}>{activeWorkspace?.name[0] || 'N'}</div>
                  {!isSidebarCollapsed && <span className={`text-[10px] font-bold truncate ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{activeWorkspace?.name || 'Nexus Workspace'}</span>}
                </div>
                {!isSidebarCollapsed && <ChevronDown size={12} className={`transition-transform ${isWorkspaceSelectOpen ? 'rotate-180' : ''} ${isDarkMode ? 'text-slate-500 group-hover:text-slate-300' : 'text-slate-400 group-hover:text-slate-600'}`} />}
             </button>

             {isWorkspaceSelectOpen && (
               <div className={`absolute top-full left-0 ${isSidebarCollapsed ? 'w-48' : 'w-full'} mt-1 rounded-xl shadow-2xl z-60 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200 border ${isDarkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-200'}`}>
                 <div className="max-h-52 overflow-y-auto scrollbar-hide">
                    {workspaces.map(ws => (
                        <div key={ws.id} className={`group flex items-center px-3 py-2 transition-all justify-between ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-50'}`}>
                          <button 
                            onClick={() => { setActiveWorkspaceId(ws.id); setIsWorkspaceSelectOpen(false); }}
                            className="flex-1 flex items-center gap-2.5 text-left"
                          >
                            <div className={`w-3 h-3 rounded-sm ${ws.color} shadow-sm`} />
                            <span className={`text-[10px] font-bold ${activeWorkspaceId === ws.id ? 'text-indigo-600' : (isDarkMode ? 'text-slate-400' : 'text-slate-600')}`}>{ws.name}</span>
                          </button>
                          <button 
                            onClick={(e) => { 
                               e.stopPropagation(); 
                               setEditingWorkspace(ws); 
                               setIsWorkspaceModalOpen(true); 
                               setIsWorkspaceSelectOpen(false); 
                            }}
                            className={`p-1 rounded-md transition-all opacity-0 group-hover:opacity-100 ${isDarkMode ? 'text-slate-500 hover:text-indigo-400 hover:bg-slate-600' : 'text-slate-300 hover:text-indigo-500 hover:bg-white'}`}
                          >
                             <Settings size={10} />
                          </button>
                        </div>
                    ))}
                    <button 
                      onClick={() => { setIsWorkspaceModalOpen(true); setIsWorkspaceSelectOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-indigo-600 transition-all border-t ${isDarkMode ? 'hover:bg-slate-700 border-slate-700' : 'hover:bg-indigo-50 border-slate-50'}`}
                    >
                      <Plus size={12} />
                      <span className="text-[9px] font-black uppercase tracking-widest">Añadir Espacio</span>
                    </button>
                 </div>
               </div>
             )}
           </div>
        </div>
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto scrollbar-hide">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} theme={isDarkMode ? MODULE_THEMES_DARK.dashboard : MODULE_THEMES.dashboard} collapsed={isSidebarCollapsed} darkMode={isDarkMode} />
          {!isSidebarCollapsed && <div className="px-3 pt-3 pb-1 text-[7px] font-black uppercase tracking-widest text-slate-400">Módulos</div>}
          {activeWorkspace?.modules.map(m => {
            const mod = ALL_MODULES.find(mod => mod.id === m);
            if (!mod || m === 'settings') return null;
            return (
              <SidebarItem 
                key={m} icon={mod.icon} label={mod.label} 
                active={activeTab === m} onClick={() => setActiveTab(m)} theme={isDarkMode ? (MODULE_THEMES_DARK[m] || MODULE_THEMES_DARK.dashboard) : (MODULE_THEMES[m] || MODULE_THEMES.dashboard)}
                collapsed={isSidebarCollapsed} darkMode={isDarkMode}
              />
            );
          })}
        </nav>
        
        <div className={`p-3 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-100'}`}>
           <button
             onClick={() => setIsDarkMode(!isDarkMode)}
             className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3 px-4'} py-2 mb-2 rounded-xl transition-all duration-200 group ${isDarkMode ? 'text-indigo-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-50'}`}
             title={isDarkMode ? "Modo Claro" : "Modo Oscuro"}
           >
             {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
             {!isSidebarCollapsed && <span className="text-[10px] font-black uppercase tracking-widest">Modo {isDarkMode ? 'Claro' : 'Oscuro'}</span>}
           </button>
           <SidebarItem icon={Settings} label="Ajustes" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} theme={isDarkMode ? MODULE_THEMES_DARK.settings : MODULE_THEMES.settings} collapsed={isSidebarCollapsed} darkMode={isDarkMode} />
           <div className={`mt-3 flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-2.5 px-3'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                 <User size={12} className="text-slate-400" />
              </div>
              {!isSidebarCollapsed && (
                <div className="flex-1 min-w-0">
                   <p className={`text-[9px] font-black truncate uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>Nexus User</p>
                </div>
              )}
           </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out">
        <header className={`h-10 border-b flex items-center justify-between px-5 shadow-sm z-20 shrink-0 ${isDarkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className={`p-1.5 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-500 hover:text-indigo-400' : 'hover:bg-slate-100 text-slate-400 hover:text-indigo-600'}`}
              title={isSidebarCollapsed ? "Maximizar Panel" : "Minimizar Panel"}
            >
              {isSidebarCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
            </button>
           <div className={`h-4 w-px mx-1 hidden md:block ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
            {selectedProject ? (
              <button onClick={() => setSelectedProject(null)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors"><ArrowLeft size={14}/></button>
            ) : null}
            <h1 className={`text-[11px] font-black uppercase tracking-widest flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              {React.createElement(ALL_MODULES.find(m => m.id === (selectedProject ? 'projects' : activeTab))?.icon || FolderKanban, { size: 14, className: activeTheme.text })}
              {selectedProject ? selectedProject.title : activeTab.replace('_', ' ')}
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
               <div className="flex items-center gap-2">
               {activeTab === 'docs' && (
                 <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-lg border border-slate-200">
                   <Search size={12} className="text-slate-400" />
                   <input 
                     placeholder="Buscar en Docs..." 
                     value={docSearchTerm}
                     onChange={e => setDocSearchTerm(e.target.value)}
                     className="bg-transparent border-none outline-none text-[9px] font-black uppercase tracking-widest text-slate-600 w-32" 
                   />
                 </div>
               )}
               {activeTab === 'projects' && !selectedProject && (
                 <button 
                   onClick={() => { setEditingProject(null); setIsProjectModalOpen(true); }}
                   className={`flex items-center gap-2 px-3 py-1.5 ${activeTheme.primary} text-white rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md ${activeTheme.shadow}`}
                 >
                   <Plus size={12} /> Proyecto
                 </button>
               )}
               {activeTab === 'finance' && (
                 <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setIsFinanceTransModalOpen(true)} 
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md transition-all ${isDarkMode ? 'bg-[#131823] border border-slate-700 hover:border-indigo-500 text-white' : 'bg-emerald-600 text-white'}`}
                    >
                      <Receipt size={12} /> Transacción
                    </button>
                    <button 
                      onClick={() => { setAccountTypeToCreate('CxC'); setIsAccountModalOpen(true); }} 
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md transition-all ${isDarkMode ? 'bg-[#131823] border border-slate-700 hover:border-indigo-500 text-white' : 'bg-emerald-500 text-white'}`}
                    >
                      <ArrowUpRight size={12} /> + CxC
                    </button>
                    <button 
                      onClick={() => { setAccountTypeToCreate('CxP'); setIsAccountModalOpen(true); }} 
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md transition-all ${isDarkMode ? 'bg-[#131823] border border-slate-700 hover:border-indigo-500 text-white' : 'bg-rose-600 text-white'}`}
                    >
                      <ArrowDownLeft size={12} /> + CxP
                    </button>
                 </div>
               )}
               {activeTab === 'inventory' && (
                  <div className="flex items-center gap-1">
                   <div className={`p-1 rounded-xl flex gap-1 mr-2 transition-all ${isDarkMode ? 'bg-[#131823] border border-slate-700' : 'bg-slate-100'}`}>
                       <button onClick={() => setInventoryViewMode('grid')} className={`p-1.5 rounded-lg transition-all ${inventoryViewMode === 'grid' ? (isDarkMode ? 'bg-slate-700 text-white shadow-sm' : 'bg-white shadow-sm text-amber-600') : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={14}/></button>
                       <button onClick={() => setInventoryViewMode('list')} className={`p-1.5 rounded-lg transition-all ${inventoryViewMode === 'list' ? (isDarkMode ? 'bg-slate-700 text-white shadow-sm' : 'bg-white shadow-sm text-amber-600') : 'text-slate-400 hover:text-slate-600'}`}><List size={14}/></button>
                       <button onClick={() => setInventoryViewMode('table')} className={`p-1.5 rounded-lg transition-all ${inventoryViewMode === 'table' ? (isDarkMode ? 'bg-slate-700 text-white shadow-sm' : 'bg-white shadow-sm text-amber-600') : 'text-slate-400 hover:text-slate-600'}`}><TableIcon size={14}/></button>
                       <button onClick={() => setInventoryViewMode('categories')} className={`p-1.5 rounded-lg transition-all ${inventoryViewMode === 'categories' ? (isDarkMode ? 'bg-slate-700 text-white shadow-sm' : 'bg-white shadow-sm text-amber-600') : 'text-slate-400 hover:text-slate-600'}`}><Tag size={14}/></button>
                   </div>
                   <button onClick={() => { setEditingInventoryItem(null); setIsInventoryModalOpen(true); }} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md transition-all ${isDarkMode ? 'bg-[#131823] border border-slate-700 hover:border-indigo-500 text-white' : 'bg-amber-600 text-white hover:bg-amber-700'}`}>
                     <Box size={12} /> Nuevo Activo
                   </button>
                  </div>
               )}
               <button onClick={() => setIsUIEditMode(!isUIEditMode)} className={`p-1.5 rounded-lg transition-all ${isUIEditMode ? 'bg-amber-100 text-amber-600' : 'text-slate-400 hover:bg-slate-50'}`}>
                 {isUIEditMode ? <Eye size={16}/> : <Edit size={16}/>}
               </button>
            </div>
          </div>
        </header>

        <div className={`flex-1 overflow-auto p-4 lg:p-6 relative ${isDarkMode ? 'bg-transparent' : 'bg-slate-50/30'}`}>
          {isForgingCreative && (
            <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex flex-col items-center justify-center text-white">
              <div className="p-8 bg-slate-900 rounded-4xl shadow-2xl border border-white/10 flex flex-col items-center gap-6 animate-in zoom-in-95">
                <Loader2 size={64} className="text-indigo-500 animate-spin" />
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-black uppercase tracking-tighter">Nexus Forge Engine v4</h3>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Esculpiendo arquitectura creativa...</p>
                </div>
              </div>
            </div>
          )}
          <div className="max-w-7xl mx-auto h-full">
            {activeTab === 'dashboard' && <DashboardView projects={projects} theme={activeTheme} isEditMode={isUIEditMode} mainTitle={mainAppTitle} onTitleChange={setMainAppTitle} darkMode={isDarkMode} />}
            {activeTab === 'projects' && !selectedProject && <ProjectList projects={projects.filter(p => p.workspaceId === activeWorkspaceId && (p.type === ProjectType.GENERIC || p.type === ProjectType.SOFTWARE))} onSelect={setSelectedProject} onEdit={(p) => { setEditingProject(p); setIsProjectModalOpen(true); }} onDelete={handleDeleteProject} theme={activeTheme} darkMode={isDarkMode} />}
            {activeTab === 'projects' && selectedProject && <ProjectModule project={selectedProject} onUpdateProject={handleUpdateProject} onDeleteProject={handleDeleteProject} onEditTask={(t) => openTaskModal(t)} onDeleteTask={handleDeleteTask} onAddTask={() => openTaskModal(null)} theme={activeTheme} darkMode={isDarkMode} />}
            {activeTab === 'finance' && <FinanceModule 
              darkMode={isDarkMode}
              records={financeRecords.filter(f => f.workspaceId === activeWorkspaceId)} 
              accounts={accounts.filter(a => a.workspaceId === activeWorkspaceId)} 
              onAddTransaction={(r) => handleCreateFinanceRecord({ ...r, workspaceId: activeWorkspaceId || '' })} 
              onUpdateTransaction={async (r) => {
                try {
                  const { updateFinanceRecord } = await import('./services/dataService');
                  const updated = await updateFinanceRecord(r.id, r);
                  setFinanceRecords(prev => prev.map(f => f.id === updated.id ? updated : f));
                } catch(e) { console.error(e); }
              }}
              onDeleteTransaction={handleDeleteFinanceRecord} 
              onAddAccount={(a) => handleCreateAccount({ ...a, workspaceId: activeWorkspaceId || '', status: 'Pending', history: [], paidAmount: 0 })} 
              onUpdateAccount={handleUpdateAccount} 
              onDeleteAccount={handleDeleteAccount} 
              theme={activeTheme} 
              viewMode="overview" 
              incomeCategories={incomeCategories} 
              expenseCategories={expenseCategories} 
              onAddPayment={handleAddPayment} 
              onAddCategory={(cat, type) => type === 'Ingreso' ? setIncomeCategories(prev => [...prev, cat]) : setExpenseCategories(prev => [...prev, cat])} 
              onUpdateCategory={handleUpdateFinanceCategory}
              onDeleteCategory={handleDeleteCategory}
              showAddModal={isFinanceTransModalOpen} 
              onSetShowAddModal={setIsFinanceTransModalOpen} 
              showAccountModal={isAccountModalOpen} 
              onSetShowAccountModal={setIsAccountModalOpen} 
              initialAccountType={accountTypeToCreate} 
            />}
            {activeTab === 'inventory' && <InventoryModule 
              darkMode={isDarkMode}
              items={inventoryItems.filter(i => i.workspaceId === activeWorkspaceId)} 
              onAddItem={handleSaveInventoryItem} 
              onDeleteItem={handleDeleteInventoryItem} 
              onUpdateQuantity={handleUpdateInventoryQuantity} 
              onEditItem={(item) => { setEditingInventoryItem(item); setIsInventoryModalOpen(true); }} 
              theme={activeTheme} 
              categories={inventoryCategories} 
              searchTerm="" 
              categoryFilter="All" 
              showAddModal={isInventoryModalOpen} 
              onSetShowAddModal={setIsInventoryModalOpen} 
              editingItem={editingInventoryItem} 
              onAddCategory={handleAddInventoryCategory}
              onUpdateCategory={handleUpdateInventoryCategory}
              onDeleteCategory={handleDeleteInventoryCategory}
              viewMode={inventoryViewMode} 
              setViewMode={setInventoryViewMode} 
            />}
            {activeTab === 'soft_tech' && <SoftTechModule 
              darkMode={isDarkMode}
              workspaceId={activeWorkspaceId || ''} 
              projects={softTechProjects.filter(p => p.workspaceId === activeWorkspaceId)} 
              onSaveProject={handleSaveSoftTech} 
              theme={activeTheme} 
            />}
            {activeTab === 'apps' && <AppsModule 
              apps={apps.filter(a => a.workspaceId === activeWorkspaceId)} 
              onSaveApp={handleSaveApp} 
              onDeleteApp={handleDeleteApp} 
              onEditApp={(a) => { setEditingApp(a); setIsAppsModalOpen(true); }} 
              searchTerm="" 
              showAddModal={isAppsModalOpen} 
              onSetShowAddModal={setIsAppsModalOpen} 
              editingApp={editingApp} 
              theme={activeTheme}
              darkMode={isDarkMode}
            />}
            {activeTab === 'creative' && <CreativeModule 
              projects={projects} 
              onStartProject={handleStartCreativeAI} 
              onDeleteProject={handleDeleteProject}
              onEditProject={(p: Partial<Project>) => {}} // Placeholder if needed or redirect to main edit
              onSelectProject={setSelectedProject}
              onCreateManualProject={handleSaveProject} 
              onUpdateManualProject={(id, p) => { 
                 setEditingProject(projects.find(proj => proj.id === id) || null); 
                 handleSaveProject({ ...p, id }); 
              }}
              theme={activeTheme} 
              darkMode={isDarkMode}
            />}
            {activeTab === 'agents_squad' && <AgentsSquadModule theme={activeTheme} searchTerm="" darkMode={isDarkMode} />}
            {activeTab === 'websites' && <WebStudioModule 
              theme={activeTheme} 
              websites={websites.filter(w => w.workspaceId === activeWorkspaceId)} 
              onSave={handleSaveWebsite}
              onDelete={handleDeleteWebsite} 
              darkMode={isDarkMode}
            />}
            {activeTab === 'ia_creative' && <IACreativeModule agents={agents} theme={activeTheme} darkMode={isDarkMode} />}
            {activeTab === 'ia_directory' && <IADirectoryModule 
               items={iaDirectoryItems.filter(i => i.workspaceId === activeWorkspaceId)}
               onAddItem={handleSaveIADirectoryItem}
               onUpdateItem={handleUpdateIADirectoryItem}
               onDeleteItem={handleDeleteIADirectoryItem}
               theme={activeTheme}
               darkMode={isDarkMode}
            />}
            {activeTab === 'laboratory' && <LaboratoryModule theme={activeTheme} workspaceId={activeWorkspaceId || ''} darkMode={isDarkMode} />}
            {activeTab === 'calendar' && <CalendarModule projects={projects} onOpenTask={(t) => openTaskModal(t)} onAddTaskAtDate={handleAddTaskAtDate} theme={activeTheme} darkMode={isDarkMode} />}
            {activeTab === 'docs' && <DocsModule 
              items={docItems.filter(d => d.workspaceId === activeWorkspaceId)} 
              onAddItem={async (name, type, parentId, meta) => {
                try {
                  const { createDocItem } = await import('./services/dataService');
                  const newItem = await createDocItem({
                    workspaceId: activeWorkspaceId || '',
                    name,
                    type,
                    parentId,
                    updatedAt: formatDate(new Date()),
                    ...meta
                  } as any);
                  setDocItems(prev => [...prev, newItem]);
                } catch (e) {
                  console.error(e);
                  notify('Error al crear documento', 'error');
                }
              }} 
              onDeleteItem={async (id) => {
                if(window.confirm('¿Eliminar elemento?')) {
                  try {
                    const { deleteDocItem } = await import('./services/dataService');
                    await deleteDocItem(id);
                    setDocItems(prev => prev.filter(d => d.id !== id));
                  } catch(e) { console.error(e); notify('Error al eliminar', 'error'); }
                }
              }} 
              onUpdateContent={async (id, content) => {
                try {
                   const { updateDocItem } = await import('./services/dataService');
                   const updated = await updateDocItem(id, { content, updatedAt: formatDate(new Date()) });
                   setDocItems(prev => prev.map(d => d.id === id ? updated : d));
                } catch(e) { console.error(e); }
              }} 
              onRenameItem={async (id, newName) => {
                 try {
                   const { updateDocItem } = await import('./services/dataService');
                   const updated = await updateDocItem(id, { name: newName, updatedAt: formatDate(new Date()) });
                   setDocItems(prev => prev.map(d => d.id === id ? updated : d));
                 } catch(e) { console.error(e); notify('Error al renombrar', 'error'); }
              }} 
              searchTerm={docSearchTerm} 
              currentFolderId={currentDocFolderId} 
              onSetCurrentFolderId={setCurrentDocFolderId} 
              theme={activeTheme} 
              darkMode={isDarkMode}
            />}
            {activeTab === 'analytics' && <AnalyticsModule projects={projects} finance={financeRecords} theme={activeTheme} darkMode={isDarkMode} />}
            {activeTab === 'settings' && <SettingsModule theme={activeTheme} workspaces={workspaces} onSaveWorkspace={handleSaveWorkspace} onDeleteWorkspace={()=>{}} />}
          </div>
        </div>
      </main>

      {/* PROJECT MODAL */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-110 flex items-center justify-center p-4">
           <div className={`${isDarkMode ? 'bg-[#131823] border border-slate-700' : 'bg-white'} rounded-4xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200`}>
              <header className={`${activeTheme.primary} p-8 text-white flex justify-between items-center`}>
                 <div className="flex items-center gap-4">
                    <FolderIcon size={24} />
                    <h3 className="text-xl font-black uppercase tracking-tighter">{editingProject ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h3>
                 </div>
                 <button onClick={() => setIsProjectModalOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-all"><X size={24}/></button>
              </header>
              <div className="p-8 space-y-6">
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Título del Proyecto</label>
                       <input 
                         autoFocus
                         placeholder="Nombre del entorno de trabajo..."
                         defaultValue={editingProject?.title || ''}
                         id="proj-title"
                         className={`w-full border-2 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-indigo-400 transition-all shadow-inner ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 text-slate-800 placeholder:text-slate-400'}`}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Descripción</label>
                       <textarea 
                         id="proj-desc"
                         defaultValue={editingProject?.description || ''}
                         placeholder="Detalla los objetivos..."
                         className={`w-full border-2 rounded-2xl p-6 text-sm font-medium outline-none focus:border-indigo-400 transition-all resize-none shadow-inner h-32 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 text-slate-800 placeholder:text-slate-400'}`}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoría</label>
                       <select id="proj-type" defaultValue={editingProject?.type || ProjectType.GENERIC} className={`w-full border-2 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-indigo-400 appearance-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-100 text-slate-800'}`}>
                          {Object.values(ProjectType).map(t => <option key={t} value={t} className="text-slate-800">{t}</option>)}
                       </select>
                    </div>
                 </div>
                 <button 
                   onClick={() => {
                     const title = (document.getElementById('proj-title') as HTMLInputElement).value;
                     const description = (document.getElementById('proj-desc') as HTMLTextAreaElement).value;
                     const type = (document.getElementById('proj-type') as HTMLSelectElement).value as ProjectType;
                     handleSaveProject({ title, description, type });
                   }}
                   className={`w-full py-5 rounded-4xl font-black text-xs uppercase tracking-widest shadow-xl transition-all ${isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-slate-900 text-white hover:bg-black'}`}
                 >
                    Confirmar Proyecto
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* ADVANCED TASK MODAL */}
      {isTaskModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-120 flex items-center justify-center p-4">
             <div className={`rounded-4xl w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col ${isDarkMode ? 'bg-[#131823]' : 'bg-white'}`}>
                <header className={`${isDarkMode ? 'bg-[#0b0e11] border-b border-slate-800' : activeTheme.primary} px-6 py-4 text-white flex justify-between items-center shrink-0`}>
                   <div className="flex items-center gap-4">
                      <CheckCircle2 size={24} />
                      <div>
                         <h3 className="text-xl font-black uppercase tracking-tighter">{editingTask ? 'Arquitectura de Tarea' : 'Nueva Misión'}</h3>
                         <p className="text-[8px] font-black uppercase tracking-widest opacity-60">Nexus Task Engine v5.1</p>
                      </div>
                   </div>
                   <div className="flex gap-4">
                      <button onClick={handleSaveTask} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase shadow-xl hover:scale-105 transition-all ${isDarkMode ? 'bg-[#131823] border border-indigo-500/50 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_20px_rgba(99,102,241,0.6)] hover:border-indigo-400' : 'bg-white text-indigo-600 border border-indigo-100 hover:border-indigo-300'}`}>Sincronizar</button>
                      <button onClick={() => setIsTaskModalOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-all"><X size={24}/></button>
                   </div>
                </header>

                <div className="flex-1 flex overflow-hidden">
                  <aside className={`w-44 border-r p-4 flex flex-col gap-2 shrink-0 ${isDarkMode ? 'bg-[#0f1219] border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                  <TaskModalTab active={activeTaskModalTab === 'info'} onClick={() => setActiveTaskModalTab('info')} icon={Info} label="Info Base" />
                  <TaskModalTab active={activeTaskModalTab === 'subtasks'} onClick={() => setActiveTaskModalTab('subtasks')} icon={ListTodo} label="Subtareas" />
                  <TaskModalTab active={activeTaskModalTab === 'comments'} onClick={() => setActiveTaskModalTab('comments')} icon={MsgIcon} label="Comentarios" />
                  <TaskModalTab active={activeTaskModalTab === 'custom'} onClick={() => setActiveTaskModalTab('custom')} icon={Settings2} label="Custom" />
                  <TaskModalTab active={activeTaskModalTab === 'files'} onClick={() => setActiveTaskModalTab('files')} icon={ClipIcon} label="Archivos" />
                  
                  {editingTask && (
                    <button 
                      onClick={() => handleDeleteTask(editingTask.id)}
                      className="mt-auto flex items-center gap-2 px-4 py-3 text-[9px] font-black uppercase text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  )}
                </aside>

                <main className={`flex-1 overflow-y-auto p-6 scrollbar-hide ${isDarkMode ? 'bg-[#131823]' : 'bg-white'}`}>
                  {activeTaskModalTab === 'info' && (
                    <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest ml-1">Título de la Tarea</label>
                        <input 
                          autoFocus
                          value={taskFormState.title}
                          onChange={e => setTaskFormState({...taskFormState, title: e.target.value})}
                          className={`w-full text-2xl font-black rounded-2xl p-4 border-2 outline-none uppercase tracking-tight transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200 focus:border-indigo-500 placeholder:text-slate-700' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-indigo-400 placeholder:text-slate-300'}`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                           <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Estatus</label>
                           <select value={taskFormState.status} onChange={e => setTaskFormState({...taskFormState, status: e.target.value as TaskStatus})} className={`w-full border-2 rounded-2xl px-3 py-2 text-[10px] font-black uppercase outline-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-indigo-400'}`}>
                              {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                           </select>
                        </div>
                        <div className="space-y-1">
                           <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Prioridad</label>
                           <select value={taskFormState.priority} onChange={e => setTaskFormState({...taskFormState, priority: e.target.value as Priority})} className={`w-full border-2 rounded-2xl px-3 py-2 text-[10px] font-black uppercase outline-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-indigo-400'}`}>
                              {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                           </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                           <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Vencimiento</label>
                           <input type="date" value={taskFormState.dueDate} onChange={e => setTaskFormState({...taskFormState, dueDate: e.target.value})} className={`w-full border-2 rounded-2xl px-3 py-2 text-[10px] font-black uppercase outline-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-indigo-400'}`} />
                        </div>
                        <div className="space-y-1">
                           <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Sprint</label>
                           <input value={taskFormState.sprint} onChange={e => setTaskFormState({...taskFormState, sprint: e.target.value})} placeholder="Sprint-0" className={`w-full border-2 rounded-2xl px-3 py-2 text-[10px] font-black uppercase outline-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-indigo-400'}`} />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Descripción</label>
                        <textarea 
                          value={taskFormState.description}
                          onChange={e => setTaskFormState({...taskFormState, description: e.target.value})}
                          rows={6}
                          className={`w-full border-2 rounded-4xl p-4 text-sm font-medium outline-none transition-all resize-none shadow-inner ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300 focus:border-indigo-500 focus:bg-[#0f1219]' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-indigo-400 focus:bg-white'}`}
                        />
                      </div>
                    </div>
                  )}

                  {activeTaskModalTab === 'subtasks' && (
                    <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <div className="flex justify-between items-center">
                         <h4 className={`text-xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Checklist de Ingeniería Anidado</h4>
                         <button onClick={() => addSubTask()} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg transition-all ${isDarkMode ? 'bg-[#131823] border border-indigo-500/50 text-indigo-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-indigo-600 text-white border border-transparent hover:bg-indigo-700'}`}>+ Subtarea Principal</button>
                      </div>
                      <div className="space-y-6">
                         {(taskFormState.subtasks || []).map(st => (
                           <RenderSubTask 
                             key={st.id} 
                             subtask={st} 
                             toggleSubTask={toggleSubTask}
                             updateSubTaskTitle={updateSubTaskTitle}
                             addSubTask={addSubTask}
                             deleteSubTask={deleteSubTask}
                             darkMode={isDarkMode}
                           />
                         ))}
                         {(taskFormState.subtasks || []).length === 0 && (
                           <div className={`flex flex-col items-center justify-center py-20 text-slate-300 border-2 border-dashed rounded-4xl ${isDarkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                             <ListTodo size={40} className="opacity-10 mb-2" />
                             <p className="text-[10px] font-black uppercase tracking-widest">No hay subtareas definidas</p>
                           </div>
                         )}
                      </div>
                    </div>
                  )}

                  {activeTaskModalTab === 'comments' && (
                    <div className="h-full flex flex-col gap-6 animate-in slide-in-from-right-4 duration-300">
                       <h4 className={`text-xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Registro de Comunicaciones</h4>
                       <div className="flex-1 space-y-4 overflow-y-auto pr-2 scrollbar-hide">
                          {(taskFormState.comments || []).map((c, i) => (
                            <div key={i} className="flex gap-4 group">
                               <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 border"><User size={16} className="text-slate-400" /></div>
                               <div className="flex-1 space-y-1">
                                  <div className="flex justify-between items-center">
                                     <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">{c.author}</span>
                                     <span className="text-[8px] font-medium text-slate-400">{c.date}</span>
                                  </div>
                                  <p className={`text-xs font-medium leading-relaxed p-3 rounded-bl-xl rounded-r-xl ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-50 text-slate-600'}`}>{c.content}</p>
                               </div>
                            </div>
                          ))}
                       </div>
                       <div className="mt-4 flex gap-2">
                          <input
                            placeholder="Escribe un comentario..."
                            className={`flex-1 border-2 rounded-xl px-4 py-3 text-xs font-medium outline-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-indigo-400'}`}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const target = e.currentTarget;
                                const val = target.value;
                                if (!val.trim()) return;
                                setTaskFormState(prev => ({
                                  ...prev,
                                  comments: [...(prev.comments || []), { id: `c-${Date.now()}`, author: 'Nexus User', content: val, date: new Date().toISOString() }]
                                }));
                                target.value = '';
                              }
                            }}
                          />
                          <button className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"><Send size={16}/></button>
                       </div>
                    </div>
                  )}

                  {activeTaskModalTab === 'custom' && (
                     <div className="h-full flex flex-col gap-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="flex justify-between items-center">
                           <h4 className={`text-xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Campos Personalizados</h4>
                           <button 
                             onClick={() => {
                               const newField: CustomField = { id: `cf-${Date.now()}`, name: '', value: '' };
                               setTaskFormState(prev => ({ ...prev, customFields: [...(prev.customFields || []), newField] }));
                             }}
                             className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg hover:bg-indigo-700 transition-all"
                           >
                             + Nuevo Campo
                           </button>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
                           {(taskFormState.customFields || []).map((field, idx) => (
                             <div key={field.id} className="flex gap-3 items-center group animate-in slide-in-from-bottom-2 duration-300">
                                <div className={`flex-1 border-2 rounded-xl p-1 transition-colors flex items-center ${isDarkMode ? 'bg-slate-900 border-slate-800 focus-within:border-indigo-500' : 'bg-slate-50 border-slate-100 focus-within:border-indigo-400'}`}>
                                   <div className={`px-3 py-2 rounded-lg shadow-sm border min-w-[120px] ${isDarkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-100'}`}>
                                      <input 
                                        value={field.name}
                                        onChange={e => {
                                           const newFields = [...(taskFormState.customFields || [])];
                                           newFields[idx].name = e.target.value;
                                           setTaskFormState({ ...taskFormState, customFields: newFields });
                                        }}
                                        placeholder="NOMBRE DEL CAMPO"
                                        className={`w-full text-[9px] font-black uppercase tracking-widest bg-transparent outline-none ${isDarkMode ? 'text-slate-200 placeholder:text-slate-600' : 'text-slate-600 placeholder:text-slate-300'}`}
                                      />
                                   </div>
                                   <input 
                                      value={field.value}
                                      onChange={e => {
                                         const newFields = [...(taskFormState.customFields || [])];
                                         newFields[idx].value = e.target.value;
                                         setTaskFormState({ ...taskFormState, customFields: newFields });
                                      }}
                                      placeholder="Valor del campo..."
                                      className={`flex-1 px-4 py-2 text-xs font-medium bg-transparent outline-none ${isDarkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-800 placeholder:text-slate-300'}`}
                                   />
                                </div>
                                <button 
                                  onClick={() => {
                                     const newFields = (taskFormState.customFields || []).filter(f => f.id !== field.id);
                                     setTaskFormState({ ...taskFormState, customFields: newFields });
                                  }}
                                  className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100"
                                >
                                  <Trash2 size={16} />
                                </button>
                             </div>
                           ))}
                           {(taskFormState.customFields || []).length === 0 && (
                             <div className={`flex flex-col items-center justify-center py-20 text-slate-300 border-2 border-dashed rounded-4xl ${isDarkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                                <Settings2 size={40} className="opacity-10 mb-2" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Sin campos personalizados</p>
                             </div>
                           )}
                        </div>
                     </div>
                  )}

                  {activeTaskModalTab === 'files' && (
                     <div className="h-full flex flex-col gap-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="flex justify-between items-center">
                           <h4 className={`text-xl font-black uppercase tracking-tight ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>Archivos Adjuntos</h4>
                           <label className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg transition-all cursor-pointer flex items-center gap-2 ${isDarkMode ? 'bg-[#131823] border border-indigo-500/50 text-indigo-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                              <Plus size={14}/> Subir Archivo
                              <input type="file" className="hidden" onChange={async (e) => {
                                 if (e.target.files && e.target.files[0]) {
                                    const file = e.target.files[0];
                                    const newAttachment: Attachment = {
                                       id: `att-${Date.now()}`,
                                       name: file.name,
                                       url: URL.createObjectURL(file),
                                       type: file.type.startsWith('image/') ? 'image' : 'file'
                                    };
                                    // @ts-ignore
                                    newAttachment.size = file.size; 
                                    setTaskFormState(prev => ({ ...prev, attachments: [...(prev.attachments || []), newAttachment] }));
                                 }
                              }} />
                           </label>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
                           {(taskFormState.attachments || []).map(att => (
                              <div key={att.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all group ${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-indigo-500' : 'bg-slate-50 border-slate-100 hover:border-indigo-200'}`}>
                                 <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-slate-800 text-indigo-400' : 'bg-white text-indigo-500'}`}>
                                    {att.type === 'image' ? <ImageIcon size={20}/> : <FileText size={20}/>}
                                 </div>
                                 <div className="flex-1 min-w-0">
                                    <h5 className={`text-xs font-black uppercase truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>{att.name}</h5>
                                    <p className="text-[9px] font-bold text-slate-400">{(att as any).size ? ((att as any).size / 1024).toFixed(1) + ' KB' : 'Unknown Size'}</p>
                                 </div>
                                 <a href={att.url} target="_blank" rel="noreferrer" className="p-2 text-slate-400 hover:text-indigo-500 transition-colors"><Eye size={16}/></a>
                                 <button 
                                    onClick={() => {
                                       setTaskFormState(prev => ({ ...prev, attachments: (prev.attachments || []).filter(a => a.id !== att.id) }));
                                    }}
                                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                                 >
                                    <Trash2 size={16}/>
                                 </button>
                              </div>
                           ))}
                           
                           {(taskFormState.attachments || []).length === 0 && (
                              <div className={`flex flex-col items-center justify-center py-20 text-slate-300 border-2 border-dashed rounded-4xl ${isDarkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                                 <ClipIcon size={40} className="opacity-10 mb-2" />
                                 <p className="text-[10px] font-black uppercase tracking-widest">No hay archivos adjuntos</p>
                              </div>
                           )}
                        </div>
                     </div>
                  )}
                </main>
              </div>
           </div>
        </div>
      )}

      {/* Task Modal Helper Component Definition - Moved outside App component */}
      
      {/* WORKSPACE MODAL */}
      {isWorkspaceModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-130 flex items-center justify-center p-4">
           <div className="bg-white rounded-4xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <header className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                 <div>
                    <h3 className="text-xl font-black uppercase tracking-tighter text-slate-800">{editingWorkspace ? 'Configurar Espacio' : 'Nuevo Espacio'}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Personaliza tu entorno de trabajo</p>
                 </div>
                 <button onClick={() => { setIsWorkspaceModalOpen(false); setEditingWorkspace(null); }} className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-400"><X size={20}/></button>
              </header>
              <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto scrollbar-hide">
                 
                 <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre del Espacio</label>
                       <input 
                         id="ws-name"
                         defaultValue={editingWorkspace?.name || ''}
                         placeholder="Ej: Startup, Personal, Cliente X..."
                         className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-sm font-black outline-none focus:border-indigo-400 transition-all"
                       />
                    </div>
                    <div className="space-y-4">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Color Identificador</label>
                       <div className="flex flex-wrap gap-3">
                          {['bg-indigo-600', 'bg-emerald-600', 'bg-rose-600', 'bg-amber-600', 'bg-sky-600', 'bg-slate-800'].map(c => (
                             <button 
                                key={c}
                                onClick={() => {
                                   const el = document.getElementById('ws-color-input') as HTMLInputElement;
                                   if(el) el.value = c;
                                   // Force re-render or visual feedback could be added here
                                   // For now we rely on the hidden input or state if we had it bound
                                   document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('ring-2', 'ring-offset-2', 'ring-slate-300'));
                                   document.getElementById(`btn-${c}`)?.classList.add('ring-2', 'ring-offset-2', 'ring-slate-300');
                                }}
                                id={`btn-${c}`}
                                className={`color-btn w-8 h-8 rounded-xl ${c} cursor-pointer transition-transform hover:scale-110 ${editingWorkspace?.color === c ? 'ring-2 ring-offset-2 ring-slate-300' : ''}`}
                             />
                          ))}
                          <input id="ws-color-input" type="hidden" defaultValue={editingWorkspace?.color || 'bg-indigo-600'} />
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Layers size={12}/> Módulos Activos</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                       {ALL_MODULES.filter(m => m.id !== 'settings').map(mod => {
                          const isActive = editingWorkspace ? editingWorkspace.modules.includes(mod.id) : ['projects', 'laboratory'].includes(mod.id);
                          return (
                             <label key={mod.id} className="group relative flex items-start gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer transition-all hover:bg-slate-50 hover:border-indigo-200">
                                <input 
                                  type="checkbox" 
                                  name="ws-modules" 
                                  value={mod.id} 
                                  defaultChecked={isActive}
                                  className="peer sr-only"
                                />
                                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center mt-0.5 transition-all peer-checked:bg-indigo-600 peer-checked:border-indigo-600 border-slate-300`}>
                                   <Check size={10} className="text-white opacity-0 peer-checked:opacity-100" />
                                </div>
                                <div>
                                   <div className="flex items-center gap-2 mb-0.5">
                                      <mod.icon size={14} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                                      <span className="text-[10px] font-black uppercase text-slate-700">{mod.label}</span>
                                   </div>
                                   <p className="text-[8px] font-medium text-slate-400 leading-tight">{mod.desc}</p>
                                </div>
                             </label>
                          );
                       })}
                    </div>
                 </div>

                 <button 
                   onClick={() => {
                     const name = (document.getElementById('ws-name') as HTMLInputElement).value;
                     const color = (document.getElementById('ws-color-input') as HTMLInputElement).value;
                     const checkboxes = document.querySelectorAll('input[name="ws-modules"]:checked');
                     const modules = Array.from(checkboxes).map((cb: any) => cb.value) as ModuleType[];

                     if (!name) { notify('El nombre es obligatorio', 'error'); return; }
                     if (modules.length === 0) { notify('Selecciona al menos un módulo', 'error'); return; }

                     handleSaveWorkspace({ 
                        id: editingWorkspace?.id, 
                        name, 
                        color, 
                        modules 
                     });
                   }}
                   className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-black hover:scale-[1.01] transition-all"
                 >
                    {editingWorkspace ? 'Guardar Cambios' : 'Crear Espacio'}
                 </button>

              </div>
           </div>
        </div>
      )}
      
      {/* COMPONENT DEFINITIONS FOR MODAL TABS */}
      <NotificationContainer notifications={notifications} onClose={removeNotification} />
    </div>
  );
}

const TaskModalTab = ({ active, onClick, icon: Icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
        : 'text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-sm'
    }`}
  >
    <Icon size={16} className={active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'} />
    <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
  </button>
);
