
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart as PieIcon, 
  Target, 
  Zap, 
  Activity, 
  CheckCircle2, 
  Clock, 
  AlertCircle 
} from 'lucide-react';
import { Project, FinanceRecord, TaskStatus } from '../types';

interface AnalyticsModuleProps {
  projects: Project[];
  finance: FinanceRecord[];
  theme: any;
  darkMode?: boolean;
}

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#3b82f6'];

export const AnalyticsModule: React.FC<AnalyticsModuleProps> = ({ projects, finance, theme, darkMode }) => {
  const projectStats = useMemo(() => {
    const data = projects.map(p => ({
      name: p.title.slice(0, 10),
      progress: p.progress,
      tasks: p.tasks.length
    }));
    return data;
  }, [projects]);

  const taskDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    projects.forEach(p => {
      p.tasks.forEach(t => {
        counts[t.status] = (counts[t.status] || 0) + 1;
      });
    });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [projects]);

  const financeTrends = useMemo(() => {
    const sorted = [...finance].sort((a, b) => a.date.localeCompare(b.date));
    const trends: Record<string, { income: number; expense: number }> = {};
    
    sorted.forEach(f => {
      const month = f.date.slice(0, 7);
      if (!trends[month]) trends[month] = { income: 0, expense: 0 };
      if (f.type === 'Ingreso') trends[month].income += f.amount;
      else trends[month].expense += f.amount;
    });

    return Object.keys(trends).map(month => ({
      month,
      income: trends[month].income,
      expense: trends[month].expense
    }));
  }, [finance]);

  const totalTasks = projects.reduce((acc, p) => acc + p.tasks.length, 0);
  const completedTasks = projects.reduce((acc, p) => acc + p.tasks.filter(t => t.status === TaskStatus.DONE).length, 0);
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard label="Tasa de Cierre" value={`${completionRate}%`} icon={CheckCircle2} color="text-emerald-400" bgColor="bg-emerald-900/20" darkMode={darkMode} />
        <KPICard label="Proyectos Activos" value={projects.filter(p => p.status === 'Active').length} icon={Zap} color="text-indigo-400" bgColor="bg-indigo-900/20" darkMode={darkMode} />
        <KPICard label="Carga de Trabajo" value={totalTasks} icon={Activity} color="text-rose-400" bgColor="bg-rose-900/20" darkMode={darkMode} />
        <KPICard label="KPI de Velocidad" value="1.4x" icon={TrendingUp} color="text-sky-400" bgColor="bg-sky-900/20" darkMode={darkMode} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Progress Bar Chart */}
        <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-md shadow-slate-100'} p-6 rounded-2xl border shadow-sm`}>
          <h3 className={`text-xs font-black ${darkMode ? 'text-white' : 'text-slate-800'} mb-6 uppercase tracking-widest flex items-center gap-2`}>
            <BarChart3 size={14} className={theme.text} /> Progreso por Proyecto
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#334155" : "#e2e8f0"} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: darkMode ? '#64748b' : '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: darkMode ? '#64748b' : '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: darkMode ? '#1e293b' : '#f8fafc' }}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    background: darkMode ? '#0f172a' : '#ffffff', 
                    border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, 
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', 
                    fontSize: '11px', 
                    color: darkMode ? '#f1f5f9' : '#1e293b' 
                  }} 
                  itemStyle={{ color: darkMode ? '#f1f5f9' : '#1e293b' }}
                />
                <Bar dataKey="progress" fill={theme.primary.replace('bg-', '') === 'indigo-600' ? '#818cf8' : '#a78bfa'} radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Distribution Pie Chart */}
        <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-md shadow-slate-100'} p-6 rounded-2xl border shadow-sm`}>
          <h3 className={`text-xs font-black ${darkMode ? 'text-white' : 'text-slate-800'} mb-6 uppercase tracking-widest flex items-center gap-2`}>
            <PieIcon size={14} className={theme.text} /> Estatus Global de Tareas
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {taskDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    background: darkMode ? '#0f172a' : '#ffffff', 
                    border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, 
                    fontSize: '11px', 
                    color: darkMode ? '#f1f5f9' : '#1e293b' 
                  }} 
                  itemStyle={{ color: darkMode ? '#f1f5f9' : '#1e293b' }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Financial Trends Area Chart */}
        <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-md shadow-slate-100'} p-6 rounded-2xl border shadow-sm lg:col-span-2`}>
          <h3 className={`text-xs font-black ${darkMode ? 'text-white' : 'text-slate-800'} mb-6 uppercase tracking-widest flex items-center gap-2`}>
            <TrendingUp size={14} className={theme.text} /> Flujo de Caja Mensual
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={financeTrends}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#334155" : "#e2e8f0"} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: darkMode ? '#64748b' : '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: darkMode ? '#64748b' : '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    background: darkMode ? '#0f172a' : '#ffffff', 
                    border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, 
                    fontSize: '11px', 
                    color: darkMode ? '#f1f5f9' : '#1e293b' 
                  }} 
                  itemStyle={{ color: darkMode ? '#f1f5f9' : '#1e293b' }} 
                />
                <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} />
                <Area type="monotone" dataKey="expense" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ label, value, icon: Icon, color, bgColor, darkMode }: any) => {
  const lightBgColor = color.replace('text-', 'bg-').replace('400', '50');
  return (
    <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} p-4 rounded-xl border group hover:border-indigo-500/50 transition-all`}>
      <div className="flex items-center gap-2 mb-1">
        <div className={`p-1.5 rounded-lg ${darkMode ? bgColor : lightBgColor} ${darkMode ? color : color.replace('400', '600')} group-hover:scale-110 transition-transform`}><Icon size={12} /></div>
        <span className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest leading-none`}>{label}</span>
      </div>
      <p className={`text-xl font-black ${darkMode ? color : color.replace('400', '600')}`}>{value}</p>
    </div>
  );
};
