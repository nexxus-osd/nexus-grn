
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  Plus,
  MoreHorizontal,
  LayoutGrid,
  Filter,
  CheckCircle2,
  AlertCircle,
  LayoutList,
  CalendarDays,
  CalendarRange,
  Search,
  ArrowRight
} from 'lucide-react';
import { Project, Task, Priority, TaskStatus } from '../types';

interface CalendarModuleProps {
  projects: Project[];
  onOpenTask: (task: Task) => void;
  onAddTaskAtDate?: (date: string) => void;
  theme: any;
  darkMode?: boolean;
}

type CalendarViewMode = 'month' | 'week' | 'list';

export const CalendarModule: React.FC<CalendarModuleProps> = ({ projects, onOpenTask, onAddTaskAtDate, theme, darkMode }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');

  const monthYear = useMemo(() => {
    return currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  }, [currentDate]);

  const getISODate = (date: Date) => date.toISOString().split('T')[0];
  const todayStr = useMemo(() => getISODate(new Date()), []);

  const tasksByDate = useMemo(() => {
    const map: Record<string, { task: Task; projectTitle: string }[]> = {};
    projects.forEach(project => {
      project.tasks?.forEach(task => { // Safe access
        if (task.dueDate) {
          const dateStr = task.dueDate;
          if (!map[dateStr]) map[dateStr] = [];
          map[dateStr].push({ task, projectTitle: project.title });
        }
      });
    });
    return map;
  }, [projects]);

  const upcomingTasks = useMemo(() => {
    const allTasks: { task: Task; projectTitle: string }[] = [];
    
    projects.forEach(project => {
      project.tasks?.forEach(task => { // Safe access
        if (task.dueDate && task.dueDate >= todayStr && task.status !== TaskStatus.DONE) {
          allTasks.push({ task, projectTitle: project.title });
        }
      });
    });

    return allTasks.sort((a, b) => (a.task.dueDate || '').localeCompare(b.task.dueDate || '')).slice(0, 10);
  }, [projects, todayStr]);

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ 
        day: prevMonthLastDay - i, 
        currentMonth: false, 
        date: new Date(year, month, 1 - (firstDay - i)) 
      });
    }
    for (let i = 1; i <= totalDays; i++) {
      days.push({ 
        day: i, 
        currentMonth: true, 
        date: new Date(year, month, i) 
      });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ 
        day: i, 
        currentMonth: false, 
        date: new Date(year, month + 1, i) 
      });
    }
    return days;
  }, [currentDate]);

  const weekDaysData = useMemo(() => {
    const month = currentDate.getMonth();
    const day = currentDate.getDate();
    const dayOfWeek = currentDate.getDay();
    
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(day - dayOfWeek);
    
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      week.push({
        day: d.getDate(),
        date: d,
        currentMonth: d.getMonth() === month
      });
    }
    return week;
  }, [currentDate]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1);
    setCurrentDate(newDate);
  };

  const changeWeek = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + (offset * 7));
    setCurrentDate(newDate);
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.CRITICAL: return 'bg-rose-500';
      case Priority.HIGH: return 'bg-orange-500';
      case Priority.MEDIUM: return theme.primary.replace('bg-', 'bg-');
      case Priority.LOW: return 'bg-slate-400';
      default: return 'bg-slate-400';
    }
  };

  const weekDaysLabels = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  return (
    <div className={`h-full flex flex-col md:flex-row gap-6 animate-in fade-in duration-700 overflow-hidden ${darkMode ? 'bg-slate-950/20' : 'bg-slate-50/20'}`}>
      {/* Sidebar */}
      <aside className="w-full md:w-72 flex flex-col gap-4 shrink-0 overflow-hidden">
        <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-4xl p-6 text-white shadow-sm border relative overflow-hidden`}>
          <div className="relative z-10">
            <h3 className={`text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <Clock size={16} className={`${darkMode ? theme.text : 'text-indigo-600'}`} /> Próximas Tareas
            </h3>
            <div className="space-y-3 max-h-[400px] overflow-y-auto scrollbar-hide">
              {upcomingTasks.map(({ task, projectTitle }, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onOpenTask(task)}
                  className={`${darkMode ? 'bg-slate-900/50 hover:' + theme.bg + ' border-slate-700' : 'bg-slate-50 hover:' + theme.bg + ' border-slate-100'} p-3 rounded-2xl border transition-all cursor-pointer group shadow-sm`}
                >
                   <div className="flex items-center gap-2 mb-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${getPriorityColor(task.priority)}`}></div>
                    <p className={`text-[10px] font-black ${darkMode ? theme.text : 'text-indigo-600'} uppercase tracking-widest truncate`}>{projectTitle}</p>
                  </div>
                  <p className={`text-xs font-bold ${darkMode ? 'text-slate-200' : 'text-slate-800'} line-clamp-1 group-hover:${theme.text} transition-colors`}>{task.title}</p>
                  <div className={`flex items-center gap-2 mt-2 text-[9px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold`}>
                    <CalendarIcon size={10} />
                    {task.dueDate}
                  </div>
                </div>
              ))}
              {upcomingTasks.length === 0 && (
                <p className="text-xs text-slate-500 italic">No hay tareas pendientes próximas.</p>
              )}
            </div>
          </div>
          <div className={`absolute -right-8 -bottom-8 w-32 h-32 ${theme.primary} opacity-5 rounded-full blur-2xl`}></div>
        </div>

        <div className={`flex-1 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-4xl p-6 border shadow-sm flex flex-col`}>
          <h3 className={`text-[10px] font-black ${darkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest mb-4 flex items-center gap-2`}>
            <Search size={14} /> Filtro Rápido
          </h3>
          <div className="space-y-2">
            {Object.values(Priority).map(p => (
              <button key={p} className={`w-full flex items-center justify-between p-2 ${darkMode ? 'hover:bg-slate-900' : 'hover:bg-slate-50'} rounded-xl transition-all group`}>
                <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${getPriorityColor(p)}`}></div>
                   <span className={`text-xs font-bold ${darkMode ? 'text-slate-400 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-900'}`}>{p}</span>
                </div>
                <ChevronRight size={14} className="text-slate-600 group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Calendar Section */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} p-4 rounded-3xl border shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4`}>
          <div className="flex items-center gap-4">
            <div className={`p-2.5 ${theme.bg} ${darkMode ? theme.text : 'text-white'} rounded-2xl shadow-sm`}>
              <CalendarIcon size={20} />
            </div>
            <div>
              <h2 className={`text-lg font-black ${darkMode ? 'text-white' : 'text-slate-900'} capitalize tracking-tight`}>{monthYear}</h2>
              <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold uppercase tracking-widest`}>
                Vista: {viewMode === 'month' ? 'Mensual' : viewMode === 'week' ? 'Semanal' : 'Lista'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className={`${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'} p-1 rounded-xl flex gap-1 mr-2 border`}>
              <button onClick={() => setViewMode('month')} className={`p-1.5 rounded-lg transition-all ${viewMode === 'month' ? `${darkMode ? 'bg-slate-800' : 'bg-white'} shadow-sm ${theme.text}` : 'text-slate-500 hover:text-slate-300'}`} title="Vista Mes"><CalendarDays size={18}/></button>
              <button onClick={() => setViewMode('week')} className={`p-1.5 rounded-lg transition-all ${viewMode === 'week' ? `${darkMode ? 'bg-slate-800' : 'bg-white'} shadow-sm ${theme.text}` : 'text-slate-500 hover:text-slate-300'}`} title="Vista Semana"><CalendarRange size={18}/></button>
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? `${darkMode ? 'bg-slate-800' : 'bg-white'} shadow-sm ${theme.text}` : 'text-slate-500 hover:text-slate-300'}`} title="Vista Lista"><LayoutList size={18}/></button>
            </div>
            <div className={`${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'} flex p-1 rounded-xl border`}>
              <button onClick={() => viewMode === 'week' ? changeWeek(-1) : changeMonth(-1)} className={`p-1.5 ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-white'} hover:shadow-sm rounded-lg transition-all text-slate-500`}><ChevronLeft size={18}/></button>
              <button onClick={() => setCurrentDate(new Date())} className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:${theme.text}`}>Hoy</button>
              <button onClick={() => viewMode === 'week' ? changeWeek(1) : changeMonth(1)} className={`p-1.5 ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-white'} hover:shadow-sm rounded-lg transition-all text-slate-500`}><ChevronRight size={18}/></button>
            </div>
          </div>
        </div>

        <div className={`flex-1 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-[2.5rem] border shadow-sm overflow-hidden flex flex-col`}>
          {viewMode === 'month' && (
            <>
              <div className={`grid grid-cols-7 border-b ${darkMode ? 'border-slate-700 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'}`}>
                {weekDaysLabels.map(day => (
                  <div key={day} className="py-4 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">{day}</div>
                ))}
              </div>
              <div className="flex-1 grid grid-cols-7 auto-rows-fr overflow-y-auto">
                {daysInMonth.map((dayData, idx) => {
                  const dateStr = getISODate(dayData.date);
                  const tasks = tasksByDate[dateStr] || [];
                  const isToday = new Date().toDateString() === dayData.date.toDateString();

                  return (
                    <div 
                      key={idx} 
                      onClick={() => onAddTaskAtDate?.(dateStr)}
                      className={`group min-h-[120px] p-2 border-r border-b ${darkMode ? 'border-slate-700' : 'border-slate-100'} last:border-r-0 flex flex-col gap-1 transition-all hover:bg-indigo-900/10 cursor-pointer ${!dayData.currentMonth ? (darkMode ? 'bg-slate-900/20' : 'bg-slate-50/20') : ''} relative`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className={`text-xs font-black p-1.5 rounded-lg w-8 h-8 flex items-center justify-center transition-all ${
                          isToday ? `${theme.primary} text-white shadow-lg ${theme.shadow} scale-105` : 
                          dayData.currentMonth ? (darkMode ? 'text-slate-300' : 'text-slate-800') : (darkMode ? 'text-slate-600' : 'text-slate-300')
                        }`}>
                          {dayData.day}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          <button className="opacity-0 group-hover:opacity-100 transition-all p-1 bg-slate-700 rounded-md shadow-sm text-indigo-400 hover:scale-110 border border-slate-600">
                            <Plus size={10} />
                          </button>
                          {tasks.length > 0 && dayData.currentMonth && (
                            <span className={`text-[8px] font-black ${darkMode ? theme.text : 'text-indigo-600'} uppercase tracking-tighter ${darkMode ? theme.bg : 'bg-indigo-50'} px-1.5 py-0.5 rounded-md border ${darkMode ? 'border-slate-700' : 'border-indigo-100'} shadow-inner opacity-80`}>
                              {tasks.length}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex-1 overflow-y-auto space-y-1 scrollbar-hide">
                        {tasks.map(({ task, projectTitle }, tIdx) => {
                          const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;
                          return (
                            <div 
                              key={tIdx}
                              onClick={(e) => { e.stopPropagation(); onOpenTask(task); }}
                              className={`group/task p-1.5 rounded-lg border transition-all overflow-hidden ${
                                isOverdue ? 'border-rose-900 bg-rose-900/20' : `${darkMode ? 'border-transparent hover:border-slate-700 hover:bg-slate-900' : 'border-transparent hover:border-slate-100 hover:bg-slate-50'}`
                              } ${task.status === TaskStatus.DONE ? 'opacity-40' : ''} cursor-pointer shadow-sm mb-1`}
                            >
                              <div className="flex items-center gap-1.5">
                                <div className={`w-1 h-1 rounded-full shrink-0 ${isOverdue ? 'bg-rose-500' : getPriorityColor(task.priority)}`}></div>
                                <p className={`text-[9px] font-bold truncate ${isOverdue ? 'text-rose-400' : task.status === TaskStatus.DONE ? (darkMode ? 'text-slate-600' : 'text-slate-400') + ' line-through' : (darkMode ? 'text-slate-300' : 'text-slate-700')}`}>
                                  {task.title}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {viewMode === 'week' && (
            <div className="flex-1 flex flex-col">
              <div className={`grid grid-cols-7 border-b ${darkMode ? 'border-slate-700 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'}`}>
                {weekDaysLabels.map(day => (
                  <div key={day} className="py-4 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">{day}</div>
                ))}
              </div>
              <div className="flex-1 grid grid-cols-7 auto-rows-fr">
                {weekDaysData.map((dayData, idx) => {
                  const dateStr = getISODate(dayData.date);
                  const tasks = tasksByDate[dateStr] || [];
                  const isToday = new Date().toDateString() === dayData.date.toDateString();

                  return (
                    <div 
                      key={idx} 
                      onClick={() => onAddTaskAtDate?.(dateStr)}
                      className={`group p-4 border-r ${darkMode ? 'border-slate-700' : 'border-slate-100'} last:border-r-0 flex flex-col gap-4 transition-all ${darkMode ? 'hover:bg-slate-900/50' : 'hover:bg-slate-50'} cursor-pointer ${!dayData.currentMonth ? (darkMode ? 'bg-slate-950/30' : 'bg-slate-50/30') : ''} relative`}
                    >
                      <button className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all p-1.5 bg-indigo-600 text-white rounded-lg shadow-lg scale-90 group-hover:scale-100">
                        <Plus size={14} />
                      </button>

                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-sm font-black p-3 rounded-2xl w-12 h-12 flex items-center justify-center transition-all ${
                          isToday ? `${theme.primary} text-white shadow-xl ${theme.shadow} scale-110` : (darkMode ? 'text-slate-300' : 'text-slate-800')
                        }`}>
                          {dayData.day}
                        </span>
                        {isToday && <span className={`text-[8px] font-black ${darkMode ? theme.text : 'text-indigo-600'} uppercase tracking-widest`}>Hoy</span>}
                      </div>
                      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-hide">
                        {tasks.map(({ task, projectTitle }, tIdx) => {
                          const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;
                          return (
                            <div 
                              key={tIdx}
                              onClick={(e) => { e.stopPropagation(); onOpenTask(task); }}
                              className={`group/task p-3 rounded-2xl border ${darkMode ? 'bg-slate-900 hover:border-slate-600' : 'bg-white hover:border-slate-200 shadow-sm'} hover:shadow-md cursor-pointer transition-all ${
                                isOverdue ? 'border-rose-500 shadow-rose-900/20 shadow-sm' : (darkMode ? 'border-slate-700' : 'border-slate-100')
                              } ${task.status === TaskStatus.DONE ? 'opacity-40' : ''}`}
                            >
                              {isOverdue && (
                                <div className="flex items-center gap-1 mb-1">
                                  <AlertCircle size={10} className="text-rose-500" />
                                  <span className="text-[7px] font-black text-rose-600 uppercase tracking-widest">Vencida</span>
                                </div>
                              )}
                              <div className="flex items-center gap-2 mb-1.5">
                                <div className={`w-2 h-2 rounded-full shrink-0 ${isOverdue ? 'bg-rose-500' : getPriorityColor(task.priority)}`}></div>
                                <span className={`text-[8px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest truncate`}>{projectTitle}</span>
                              </div>
                              <p className={`text-[11px] font-bold leading-tight ${isOverdue ? 'text-rose-400' : (darkMode ? 'text-slate-200' : 'text-slate-800')}`}>{task.title}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === 'list' && (
            <div className={`flex-1 overflow-y-auto p-6 space-y-8 ${darkMode ? 'bg-slate-900/50' : 'bg-slate-50/50'}`}>
              {Object.keys(tasksByDate).sort().map(dateStr => (
                <div key={dateStr} className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} px-4 py-2 rounded-2xl border flex items-center gap-3`}>
                       <span className={`text-xs font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-widest`}>{new Date(dateStr).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
                       <button onClick={() => onAddTaskAtDate?.(dateStr)} className="p-1 hover:bg-slate-700 rounded-md text-indigo-400"><Plus size={14} /></button>
                    </div>
                    <div className={`h-px ${darkMode ? 'bg-slate-700' : 'bg-slate-200'} flex-1`}></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {tasksByDate[dateStr].map(({ task, projectTitle }, idx) => {
                      const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;
                      return (
                        <div 
                          key={idx}
                          onClick={() => onOpenTask(task)}
                          className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} p-4 rounded-2xl border hover:shadow-lg transition-all cursor-pointer flex items-center justify-between group ${
                            isOverdue ? 'border-rose-900 bg-rose-900/10 shadow-sm' : ''
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-1 h-8 rounded-full ${isOverdue ? 'bg-rose-500' : getPriorityColor(task.priority)}`}></div>
                            <div>
                              <p className={`text-sm font-black ${isOverdue ? 'text-rose-400' : (darkMode ? 'text-white' : 'text-slate-900')}`}>{task.title}</p>
                              <div className="flex items-center gap-2">
                                <p className={`text-[10px] font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest`}>{projectTitle}</p>
                                {isOverdue && (
                                  <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-0.5">
                                    <AlertCircle size={8} /> Vencida
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                           <div className="flex items-center gap-4">
                             <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                               task.status === TaskStatus.DONE ? 'bg-emerald-900/20 text-emerald-400' : 
                               isOverdue ? 'bg-rose-900/20 text-rose-400' : (darkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500')
                             }`}>{task.status}</span>
                             <ArrowRight size={16} className={`text-slate-600 group-hover:${darkMode ? theme.text : 'text-indigo-600'} group-hover:translate-x-1 transition-all`} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {Object.keys(tasksByDate).length === 0 && (
                 <div className="h-full flex flex-col items-center justify-center text-slate-300 py-20">
                    <LayoutList size={48} className="opacity-20 mb-4" />
                    <p className="font-black uppercase tracking-widest text-xs">No hay tareas programadas</p>
                    <button onClick={() => onAddTaskAtDate?.(todayStr)} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">Programar Primer Evento</button>
                 </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
