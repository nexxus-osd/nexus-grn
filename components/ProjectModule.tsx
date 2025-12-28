
import React, { useState, useMemo } from 'react';
import { 
  LayoutGrid, Rows as RowsIcon, Plus, 
  Trash2, Edit3, ArrowRight,
  ChevronRight, ListTodo, Info, Filter,
  Clock, CheckCircle2, GitMerge,
  Zap, Archive, MoreHorizontal, AlertCircle,
  Calendar, Layers, CheckCircle, Flame,
  Paperclip, MessageSquare, Tags, Search, X,
  Book, Check
} from 'lucide-react';
import { Project, Task, TaskStatus, Priority } from '../types';

interface ProjectModuleProps {
  project: Project;
  onUpdateProject: (p: Project) => void;
  onDeleteProject: (id: string) => void;
  onEditTask: (t: Task) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: () => void;
  theme: any;
  darkMode?: boolean;
}

type ProjectView = 'board' | 'list' | 'timeline' | 'gantt' | 'sprints' | 'collapsible';

export const ProjectModule: React.FC<ProjectModuleProps> = ({ 
  project, onUpdateProject, onDeleteProject, onEditTask, onDeleteTask, onAddTask, theme, darkMode 
}) => {
  const [view, setView] = useState<ProjectView>('board');
  const [isDraggingOver, setIsDraggingOver] = useState<TaskStatus | null>(null);
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [headerForm, setHeaderForm] = useState({ title: project.title, description: project.description });

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const handleSaveHeader = () => {
    onUpdateProject({ ...project, ...headerForm });
    setIsEditingHeader(false);
  };

  const getPriorityInfo = (p: Priority) => {
    switch(p) {
      case Priority.CRITICAL: return { color: 'text-rose-600', bg: 'bg-rose-50', icon: AlertCircle };
      case Priority.HIGH: return { color: 'text-orange-600', bg: 'bg-orange-50', icon: Flame };
      case Priority.MEDIUM: return { color: 'text-blue-600', bg: 'bg-blue-50', icon: Info };
      case Priority.LOW: return { color: 'text-slate-500', bg: 'bg-slate-50', icon: ChevronRight };
      default: return { color: 'text-slate-500', bg: 'bg-slate-50', icon: Info };
    }
  };

  const getPriorityColorValue = (p: Priority) => {
    switch(p) {
      case Priority.CRITICAL: return 'bg-rose-500';
      case Priority.HIGH: return 'bg-orange-500';
      case Priority.MEDIUM: return 'bg-blue-500';
      case Priority.LOW: return 'bg-slate-400';
      default: return 'bg-slate-400';
    }
  };

  // Drag and Drop Logic
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (isDraggingOver !== status) {
      setIsDraggingOver(status);
    }
  };

  const handleDrop = (e: React.DragEvent, newStatus: TaskStatus) => {
    e.preventDefault();
    setIsDraggingOver(null);
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    const task = project.tasks.find(t => t.id === taskId);
    if (task && task.status !== newStatus) {
      const updatedTasks = project.tasks.map(t => 
        t.id === taskId ? { ...t, status: newStatus } : t
      );
      onUpdateProject({ ...project, tasks: updatedTasks });
    }
  };

  const handleMoveToSprint = (taskId: string, sprintName: string | undefined) => {
    const updatedTasks = project.tasks.map(t => 
      t.id === taskId ? { ...t, sprint: sprintName } : t
    );
    onUpdateProject({ ...project, tasks: updatedTasks });
  };

  const BoardView = () => (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide animate-in fade-in duration-500 mt-2">
      {Object.values(TaskStatus).map((status) => {
        const tasks = project.tasks.filter(t => t.status === status);
        const isTarget = isDraggingOver === status;
        
        return (
          <div 
            key={status} 
            className="shrink-0 w-56 flex flex-col gap-3"
            onDragOver={(e) => handleDragOver(e, status)}
            onDragLeave={() => setIsDraggingOver(null)}
            onDrop={(e) => handleDrop(e, status)}
          >
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${status === TaskStatus.DONE ? 'bg-emerald-500' : theme.primary}`} />
                <h3 className={`text-[9px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{status}</h3>
                <span className={`px-1 py-0.5 rounded-md text-[8px] font-black ${darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600'}`}>{tasks.length}</span>
              </div>
            </div>

            <div className={`flex-1 flex flex-col gap-2 min-h-[500px] p-2 rounded-2xl transition-all duration-300 ${isTarget ? 'bg-indigo-50/50 border-indigo-200 ring-2 ring-indigo-100 ring-inset' : darkMode ? 'bg-[#131823]/30 border-slate-700' : 'bg-slate-100/40 border-slate-200/50'} border`}>
              {tasks.map(task => {
                const prio = getPriorityInfo(task.priority);
                const subDone = task.subtasks?.filter(s => s.completed).length || 0;
                const totalSubs = task.subtasks?.length || 0;
                const totalComments = task.comments?.length || 0;
                const totalAttachments = task.attachments?.length || 0;
                const totalCustom = task.customFields?.length || 0;
                const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;

                return (
                  <div 
                    key={task.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onClick={() => onEditTask(task)}
                    className={`rounded-2xl border flex flex-col relative overflow-hidden ${isOverdue ? 'border-rose-400 ring-1 ring-rose-100' : darkMode ? 'border-slate-600' : 'border-slate-200'} shadow-sm hover:shadow-xl ${darkMode ? 'hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'hover:border-indigo-400'} transition-all duration-300 ease-out group cursor-grab active:cursor-grabbing active:scale-95 active:opacity-50 project-card ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}
                  >
                    <div className={`absolute top-0 left-0 w-full transition-all duration-300 ${getPriorityColorValue(task.priority)} h-0 group-hover:h-1.5`} />
                    <div className="p-4 flex-1 flex flex-col gap-2">
                        <div className="flex justify-between items-start mb-0.5">
                          <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md ${darkMode ? 'bg-slate-800 ' + prio.color.replace('text-', 'text-opacity-80 text-') : prio.bg + ' ' + prio.color}`}>
                            <prio.icon size={10} />
                            <span className="text-[9px] font-black uppercase tracking-widest">{task.priority}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {isOverdue && <span className="bg-rose-50 text-rose-500 px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-tighter flex items-center gap-1"><AlertCircle size={10}/> Vencida</span>}
                            {task.sprint && <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-tighter ${darkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>Sprint: {task.sprint}</span>}
                            <button onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }} className={`p-1 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all ${darkMode ? 'text-slate-500' : 'text-slate-300'}`}><Trash2 size={12}/></button>
                          </div>
                        </div>
                        
                        <h4 className={`text-[13px] font-black ${isOverdue ? 'text-rose-900' : darkMode ? 'text-slate-200' : 'text-slate-800'} leading-tight line-clamp-2 uppercase tracking-tight`}>{task.title}</h4>
                        
                        <div className={`flex flex-wrap items-center gap-2.5 pt-3 border-t text-[8px] font-bold mt-auto ${darkMode ? 'border-slate-700 text-slate-500' : 'border-slate-50 text-slate-400'}`}>
                          {task.dueDate && <div className={`flex items-center gap-1 ${isOverdue ? 'bg-rose-50 text-rose-600' : darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-50'} px-1.5 py-0.5 rounded-md`}><Calendar size={10} className={isOverdue ? 'text-rose-400' : darkMode ? 'text-indigo-400' : 'text-indigo-400'} />{task.dueDate.split('T')[0]}</div>}
                          {totalSubs > 0 && <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md ${darkMode ? 'bg-blue-900/20 text-blue-400' : 'bg-blue-50 text-blue-600'}`}><ListTodo size={10} />{subDone}/{totalSubs}</div>}
                          {totalComments > 0 && <div className="flex items-center gap-1"><MessageSquare size={10} className="text-slate-300" />{totalComments}</div>}
                          {totalAttachments > 0 && <div className="flex items-center gap-1"><Paperclip size={10} className="text-slate-300" />{totalAttachments}</div>}
                          {totalCustom > 0 && <div className="flex items-center gap-1"><Tags size={10} className="text-slate-300" />{totalCustom}</div>}
                        </div>
                    </div>
                  </div>
                );
              })}
              <button 
                onClick={onAddTask}
                className={`w-full py-3 rounded-xl border hover:text-indigo-600 text-[9px] font-black uppercase tracking-widest transition-all bg-transparent ${darkMode ? 'border-slate-700 text-slate-500 hover:border-indigo-500 hover:bg-[#131823]' : 'border-slate-200 text-slate-400 hover:border-indigo-400 hover:bg-white'}`}
              >
                + Nueva Tarea
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  const CollapsibleListView = () => {
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const selectedTask = project.tasks.find(t => t.id === selectedTaskId);

    return (
      <div className="flex h-full gap-6 animate-in fade-in duration-500 mt-2 overflow-hidden">
         {/* Left Column: Task List */}
         <div className="w-1/2 flex flex-col gap-2 overflow-y-auto pr-2 scrollbar-hide pb-20">
             {project.tasks.map(task => {
               const isSelected = selectedTaskId === task.id;
               const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;
               const hasSubtasks = (task.subtasks?.length || 0) > 0;
               
               return (
                 <div 
                    key={task.id} 
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`rounded-2xl border flex flex-col relative overflow-hidden cursor-pointer transition-all duration-300 group
                        ${isSelected 
                            ? `border-indigo-400 shadow-lg ring-1 ring-indigo-200 ${darkMode ? 'bg-slate-800' : 'bg-white'}` 
                            : isOverdue 
                                ? `border-rose-200 hover:border-rose-300 ${darkMode ? 'bg-rose-900/10' : 'bg-white'}` 
                                : `${darkMode ? 'hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'hover:border-indigo-300'} ${darkMode ? 'bg-[#131823] border-slate-600 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-50'}`
                        }
                    `}
                 >
                    <div className={`absolute top-0 left-0 w-full transition-all duration-300 ${getPriorityColorValue(task.priority)} h-0 group-hover:h-1.5`} />
                    <div className="p-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-xl transition-all ${isSelected ? 'bg-indigo-600 text-white' : task.status === TaskStatus.DONE ? 'bg-emerald-50 text-emerald-500' : darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                                 {task.status === TaskStatus.DONE ? <CheckCircle2 size={16}/> : <ListTodo size={16}/>}
                              </div>
                              <div>
                                 <h4 className={`text-[14px] font-black uppercase tracking-tight line-clamp-1 ${isSelected ? 'text-indigo-900' : darkMode ? 'text-slate-200' : 'text-slate-800'} ${task.status === TaskStatus.DONE ? 'line-through opacity-50' : ''}`}>
                                    {task.title}
                                 </h4>
                                 <div className="flex items-center gap-2 mt-1">
                                    <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${getPriorityInfo(task.priority).bg} ${getPriorityInfo(task.priority).color}`}>{task.priority}</span>
                                    {hasSubtasks && <span className={`text-[7px] font-bold flex items-center gap-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-400'}`}><Layers size={8}/> {task.subtasks?.length || 0}</span>}
                                    {task.sprint && <span className={`text-[7px] font-bold uppercase tracking-widest px-1 rounded ${darkMode ? 'text-indigo-400 bg-indigo-900/30' : 'text-indigo-400 bg-indigo-50'}`}>{task.sprint}</span>}
                                 </div>
                              </div>
                           </div>
                           
                           <ChevronRight size={16} className={`transition-transform duration-300 ${isSelected ? 'text-indigo-500 translate-x-1' : darkMode ? 'text-slate-600 opacity-0 group-hover:opacity-100' : 'text-slate-300 opacity-0 group-hover:opacity-100'}`} />
                        </div>
                    </div>
                 </div>
               );
             })}
         </div>

          {/* Right Column: Detail View */}
          <div className={`w-1/2 rounded-4xl border shadow-sm overflow-hidden flex flex-col relative ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
              {selectedTask ? (
                  <div className="flex flex-col h-full">
                      {/* Header */}
                      <div className={`p-6 border-b flex justify-between items-start ${darkMode ? 'border-slate-800 bg-[#0b0e11]/50' : 'border-slate-100 bg-slate-50/50'}`}>
                         <div>
                            <div className="flex items-center gap-2 mb-2">
                               <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${getPriorityInfo(selectedTask.priority).bg} ${getPriorityInfo(selectedTask.priority).color}`}>{selectedTask.priority}</span>
                               <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded tracking-widest ${darkMode ? 'text-slate-400 bg-slate-800' : 'text-slate-400 bg-slate-100'}`}>{selectedTask.status}</span>
                            </div>
                            <h3 className={`text-lg font-black uppercase tracking-tight leading-snug ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{selectedTask.title}</h3>
                         </div>
                         <div className="flex gap-1">
                            <button onClick={() => onEditTask(selectedTask)} className={`p-2 border rounded-xl transition-all shadow-sm hover:shadow ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-indigo-400' : 'bg-white border-slate-200 text-slate-400 hover:text-indigo-600'}`}><Edit3 size={16}/></button>
                            <button onClick={() => onDeleteTask(selectedTask.id)} className={`p-2 border rounded-xl transition-all shadow-sm hover:shadow ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-rose-500' : 'bg-white border-slate-200 text-slate-400 hover:text-rose-500'}`}><Trash2 size={16}/></button>
                         </div>
                      </div>

                     {/* Content Scroll */}
                     <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                                                  {/* Description if Exists */}
                          {selectedTask.description && (
                              <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                                 <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Info size={10}/> Descripción</h5>
                                 <p className={`text-xs leading-relaxed font-medium ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{selectedTask.description}</p>
                              </div>
                          )}

                         {/* Subtasks Section */}
                         <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                              <div className="flex items-center justify-between mb-2">
                                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><ListTodo size={10} className="text-indigo-400"/> Subtareas</label>
                                  <span className={`text-[8px] font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{selectedTask.subtasks?.filter(s=>s.completed).length || 0}/{selectedTask.subtasks?.length || 0}</span>
                              </div>
                             
                             {selectedTask.subtasks && selectedTask.subtasks.length > 0 ? (
                                 <div className="space-y-1">
                                      {selectedTask.subtasks.map(st => (
                                          <div key={st.id} className={`flex items-center gap-3 p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-slate-700/50' : 'hover:bg-slate-100'}`}>
                                              <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${st.completed ? 'bg-emerald-500 border-emerald-500' : darkMode ? 'border-slate-600 bg-slate-800' : 'border-slate-300 bg-white'}`}>
                                                  {st.completed && <Check size={10} className="text-white" />}
                                              </div>
                                              <span className={`text-xs font-medium ${st.completed ? 'text-slate-500 line-through' : darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{st.title}</span>
                                          </div>
                                      ))}
                                 </div>
                              ) : (
                                  <div className="py-4 text-center">
                                      <p className="text-[9px] font-bold text-slate-500 uppercase">Sin subtareas</p>
                                      <button onClick={() => onEditTask(selectedTask)} className="mt-1 text-[8px] font-bold text-indigo-500 hover:underline">Añadir</button>
                                  </div>
                              )}
                         </div>

                          {/* Metadata Grid */}
                          <div className="grid grid-cols-2 gap-3">
                              {selectedTask.dueDate && (
                                 <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Vencimiento</label>
                                    <div className={`font-bold text-xs flex items-center gap-2 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                       <Calendar size={12} className="text-indigo-400"/> {selectedTask.dueDate.split('T')[0]}
                                    </div>
                                 </div>
                              )}
                              {(selectedTask.comments?.length || 0) > 0 && (
                                 <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Comentarios</label>
                                    <div className={`font-bold text-xs flex items-center gap-2 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                       <MessageSquare size={12} className="text-indigo-400"/> {selectedTask.comments?.length}
                                    </div>
                                 </div>
                              )}
                          </div>

                     </div>
                 </div>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-300">
                     <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${darkMode ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                        <Layers size={32} className="opacity-20" />
                     </div>
                    <h4 className="text-sm font-black uppercase tracking-tight text-slate-400 mb-1">Selecciona una tarea</h4>
                    <p className="text-[10px] font-medium max-w-[200px]">Haz click en una tarea de la izquierda para ver sus detalles y subtareas.</p>
                 </div>
             )}
         </div>
      </div>
    );
  };
 
  const ListView = () => (
    <div className="flex flex-col gap-2 animate-in slide-in-from-bottom duration-500 mt-2">
      {project.tasks.map(task => {
        const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;
        return (
          <div 
            key={task.id} 
            onClick={() => onEditTask(task)}
            className={`rounded-2xl border flex flex-col relative overflow-hidden ${isOverdue ? 'border-rose-200 border-l-rose-500 border-l-4' : darkMode ? 'border-slate-600' : 'border-slate-100'} ${darkMode ? 'bg-slate-900 border-slate-600 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-white hover:border-indigo-400 hover:shadow-md'} transition-all duration-300 ease-out cursor-pointer group project-card`}
          >
            <div className={`absolute top-0 left-0 w-full transition-all duration-300 ${getPriorityColorValue(task.priority)} h-0 group-hover:h-1.5`} />
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-2.5 rounded-xl ${task.status === TaskStatus.DONE ? 'bg-emerald-50 text-emerald-500' : isOverdue ? 'bg-rose-50 text-rose-500' : darkMode ? 'bg-slate-800 text-slate-400' : theme.bg + ' ' + theme.text}`}>
                  {task.status === TaskStatus.DONE ? <CheckCircle2 size={18}/> : isOverdue ? <AlertCircle size={18}/> : <Clock size={18}/>}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                     <h4 className={`text-[14px] font-black ${isOverdue ? 'text-rose-800' : darkMode ? 'text-slate-100' : 'text-slate-800'} uppercase tracking-tight`}>{task.title}</h4>
                     {task.attachments && task.attachments.length > 0 && <Paperclip size={12} className="text-slate-300" />}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                     <span className={`text-[10px] font-black uppercase tracking-widest ${getPriorityInfo(task.priority).color}`}>{task.priority}</span>
                     <span className={`text-[9px] ${isOverdue ? 'text-rose-400' : 'text-slate-300'} font-bold uppercase`}>• {task.status}</span>
                     {isOverdue && <span className="text-[9px] font-black bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded uppercase tracking-tighter ml-2">VENCIDA</span>}
                     {(task.subtasks?.length || 0) > 0 && (
                       <span className={`text-[9px] font-black px-1.5 py-0.5 rounded text-slate-400 uppercase tracking-tighter ml-2 ${darkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
                         Subs: {task.subtasks?.filter(s => s.completed).length || 0}/{task.subtasks?.length || 0}
                       </span>
                     )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-end">
                   <span className={`text-[9px] font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-400'} uppercase flex items-center gap-1`}>
                      {isOverdue && <AlertCircle size={12}/>}
                      {task.dueDate ? task.dueDate.split('T')[0] : '--'}
                   </span>
                   {task.sprint && <span className="text-[7px] font-black text-indigo-400 uppercase tracking-widest">{task.sprint}</span>}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={(e) => { e.stopPropagation(); onEditTask(task); }} className="p-1.5 text-slate-300 hover:text-indigo-600 rounded-lg"><Edit3 size={18}/></button>
                  <button onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }} className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg"><Trash2 size={18}/></button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const TimelineView = () => (
    <div className={`rounded-3xl border p-6 animate-in fade-in duration-500 mt-2 ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className="space-y-4">
        {project.tasks.map((task, idx) => {
          const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;
          return (
            <div key={task.id} onClick={() => onEditTask(task)} className="flex items-start gap-4 group cursor-pointer">
              <div className="flex flex-col items-center">
                <div className={`w-3 h-3 rounded-full border-2 ${darkMode ? 'border-slate-800' : 'border-white'} shadow-md ${task.status === TaskStatus.DONE ? 'bg-emerald-500' : isOverdue ? 'bg-rose-500' : getPriorityColorValue(task.priority)} z-10`} />
                {idx !== project.tasks.length - 1 && <div className={`w-0.5 h-12 -mt-0.5 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />}
              </div>
              <div className={`flex-1 ${isOverdue ? 'bg-rose-50/30 border-rose-200' : darkMode ? 'bg-slate-900 border-slate-600 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-indigo-400'} rounded-xl border transition-all project-card flex flex-col relative overflow-hidden group`}>
                <div className={`absolute top-0 left-0 w-full transition-all duration-300 ${getPriorityColorValue(task.priority)} h-0 group-hover:h-1.5`} />
                <div className="p-3">
                  <div className="flex justify-between items-center mb-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-black ${isOverdue ? 'text-rose-500' : 'text-slate-400'} uppercase tracking-widest`}>{task.dueDate ? task.dueDate.split('T')[0] : 'Sin fecha'}</span>
                      {isOverdue && <AlertCircle size={12} className="text-rose-500" />}
                    </div>
                    <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md ${task.status === TaskStatus.DONE ? 'bg-emerald-100 text-emerald-600' : isOverdue ? 'bg-rose-100 text-rose-600' : darkMode ? 'bg-slate-800 text-slate-500' : 'bg-white text-slate-500'}`}>{task.status}</span>
                  </div>
                  <h4 className={`text-[13px] font-black ${isOverdue ? 'text-rose-900' : darkMode ? 'text-slate-100' : 'text-slate-800'} uppercase`}>{task.title}</h4>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const GanttView = () => (
    <div className={`rounded-3xl border p-12 animate-in fade-in duration-500 flex flex-col items-center justify-center min-h-[400px] text-center mt-2 ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
       <GitMerge size={64} className="opacity-10 mb-4 text-slate-400" />
       <h3 className={`text-sm font-black uppercase tracking-tight mb-2 ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>Motor de Cronograma Nexus</h3>
       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-sm leading-relaxed">
          Estamos integrando la visualización de rutas críticas y dependencias dinámicas para mejorar la gestión de plazos.
       </p>
       <div className="mt-8 w-full max-w-md space-y-3">
          {project.tasks.slice(0, 3).map((t, i) => (
            <div key={i} className="flex items-center gap-4">
               <div className="w-20 text-[8px] font-black text-slate-300 uppercase truncate">{t.title}</div>
               <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <div className={`h-full ${theme.primary} opacity-20`} style={{ width: '40%', marginLeft: `${i * 20}%` }} />
               </div>
            </div>
          ))}
       </div>
    </div>
  );

  const SprintsView = () => {
    const sprints = useMemo(() => {
      const groups: Record<string, Task[]> = {};
      project.tasks.forEach(t => {
        const sprint = t.sprint || 'Backlog';
        if (!groups[sprint]) groups[sprint] = [];
        groups[sprint].push(t);
      });
      return groups;
    }, [project.tasks]);

    const sortedSprintKeys = Object.keys(sprints).sort((a, b) => {
      if (a === 'Backlog') return 1;
      if (b === 'Backlog') return -1;
      return a.localeCompare(b);
    });

    return (
      <div className="flex flex-col gap-6 animate-in fade-in duration-500 pb-10 mt-2">
        {sortedSprintKeys.map(sprintName => {
          const tasks = sprints[sprintName];
          const completed = tasks.filter(t => t.status === TaskStatus.DONE).length;
          const progress = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
          const isBacklog = sprintName === 'Backlog';

          return (
            <div key={sprintName} className={`rounded-4xl border overflow-hidden shadow-sm group transition-all ${darkMode ? 'bg-[#131823] border-slate-600 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-white border-slate-200 hover:border-indigo-400'}`}>
              <div className={`px-8 py-5 border-b flex items-center justify-between ${darkMode ? 'border-slate-800 ' + (isBacklog ? 'bg-slate-900/50' : 'bg-[#131823]') : 'border-slate-100 ' + (isBacklog ? 'bg-slate-50' : 'bg-white')}`}>
                <div className="flex items-center gap-4">
                   <div className={`p-2.5 rounded-xl ${isBacklog ? (darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-500') : (darkMode ? 'bg-emerald-900/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600')}`}>
                      {isBacklog ? <Archive size={18} /> : <Zap size={18} />}
                   </div>
                   <div>
                      <h4 className={`text-sm font-black uppercase tracking-tight ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{sprintName}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{tasks.length} Tareas registradas</p>
                   </div>
                </div>

                <div className="flex items-center gap-8">
                   {!isBacklog && (
                     <div className="hidden md:flex items-center gap-4 w-48">
                        <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                           <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="text-[10px] font-black text-emerald-600">{progress}%</span>
                     </div>
                   )}
                   <div className="flex gap-2">
                      {isBacklog && (
                        <button 
                          onClick={() => {
                            const name = prompt('Nombre del nuevo Sprint:');
                            if (name) {
                              const taskId = prompt('ID de la primera tarea a mover (opcional):');
                              if(taskId) handleMoveToSprint(taskId, name);
                            }
                          }}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-md hover:brightness-110"
                        >
                           Nuevo Sprint
                        </button>
                      )}
                      <button className="p-2 text-slate-300 hover:text-slate-600"><MoreHorizontal size={18}/></button>
                   </div>
                </div>
              </div>

              <div className={`p-4 ${darkMode ? 'bg-slate-900/30' : 'bg-slate-50/30'}`}>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {tasks.map(task => {
                      const prio = getPriorityInfo(task.priority);
                      const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== TaskStatus.DONE;
                      return (
                        <div 
                          key={task.id} 
                          onClick={() => onEditTask(task)}
                          className={`rounded-2xl border flex flex-col relative overflow-hidden ${isOverdue ? 'border-rose-300 ring-1 ring-rose-50' : darkMode ? 'border-slate-600' : 'border-slate-100'} ${darkMode ? 'bg-slate-900 hover:border-indigo-500' : 'bg-white hover:border-indigo-400'} hover:shadow-lg transition-all group/task cursor-pointer`}
                        >
                          <div className={`absolute top-0 left-0 w-full transition-all duration-300 ${getPriorityColorValue(task.priority)} h-0 group-hover/task:h-1.5`} />
                          <div className="p-4">
                            <div className="flex justify-between items-start mb-3">
                               <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${darkMode ? getPriorityInfo(task.priority).bg.replace('bg-', 'bg-opacity-20 bg-') + ' ' + getPriorityInfo(task.priority).color : getPriorityInfo(task.priority).bg + ' ' + getPriorityInfo(task.priority).color}`}>{task.priority}</span>
                               <div className="flex gap-1 opacity-0 group-hover/task:opacity-100 transition-all">
                                  {isOverdue && <AlertCircle size={12} className="text-rose-500" />}
                                  <select 
                                    onClick={e => e.stopPropagation()}
                                    onChange={e => handleMoveToSprint(task.id, e.target.value === 'Backlog' ? undefined : e.target.value)}
                                    className={`text-[8px] font-black uppercase rounded-md border-none outline-none px-1 ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-800'}`}
                                    value={task.sprint || 'Backlog'}
                                  >
                                     {sortedSprintKeys.map(s => <option key={s} value={s}>{s}</option>)}
                                     {isBacklog && <option value="New">Mover a Sprint...</option>}
                                  </select>
                               </div>
                            </div>
                            <h5 className={`text-[13px] font-black ${isOverdue ? 'text-rose-900' : darkMode ? 'text-slate-100' : 'text-slate-800'} uppercase leading-tight line-clamp-1 group-hover/task:text-indigo-600 transition-colors`}>{task.title}</h5>
                            <div className={`flex items-center justify-between mt-3 pt-3 border-t ${darkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                               <div className="flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${task.status === TaskStatus.DONE ? 'bg-emerald-500' : isOverdue ? 'bg-rose-500' : 'bg-slate-200'}`} />
                                  <span className={`text-[8px] font-black ${isOverdue ? 'text-rose-500' : 'text-slate-400'} uppercase tracking-widest`}>{isOverdue ? 'VENCIDA' : task.status}</span>
                               </div>
                               <button onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }} className="text-slate-200 hover:text-rose-500"><Trash2 size={12}/></button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                 </div>
                 {tasks.length === 0 && (
                   <div className="py-10 text-center text-slate-300 font-black uppercase text-[10px] tracking-widest">Sprint vacío</div>
                 )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 h-full">


      {/* ULTRA COMPACT CONSOLIDATED HEADER (TOOLBAR) */}
      <div className={`p-3 md:px-5 md:py-3.5 rounded-4xl border shadow-sm relative overflow-hidden group ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-4">
          


          {/* Center: View Switches */}
          <div className={`flex p-1 rounded-2xl border shrink-0 ${darkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-slate-100/50 border-slate-100'}`}>
            {[
              { id: 'board', icon: LayoutGrid, label: 'Board' },
              { id: 'list', icon: RowsIcon, label: 'List' },
              { id: 'collapsible', icon: Layers, label: 'Layers' },
              { id: 'sprints', icon: Zap, label: 'Sprints' },
              { id: 'timeline', icon: Clock, label: 'Time' },
              { id: 'gantt', icon: GitMerge, label: 'Gantt' }
            ].map(v => (
              <button 
                key={v.id}
                onClick={() => setView(v.id as ProjectView)} 
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${view === v.id ? `shadow-md ${darkMode ? 'bg-slate-700 text-white' : 'bg-white ' + theme.text}` : `text-slate-400 ${darkMode ? 'hover:text-indigo-300 hover:drop-shadow-[0_0_8px_rgba(165,180,252,0.8)]' : 'hover:text-indigo-500'}`}`}
              >
                <v.icon size={12}/> <span className="hidden md:inline">{v.label}</span>
              </button>
            ))}
          </div>

          {/* Right: Progress & Controls */}
          <div className="flex items-center gap-4 shrink-0 w-full xl:w-auto">
             <div className="flex-1 md:w-32 space-y-1">
                <div className="flex justify-between items-center text-[7px] font-black uppercase tracking-widest">
                  <span className="text-slate-400">Progreso</span>
                  <span className={theme.text}>{project.progress}%</span>
                </div>
                <div className={`w-full h-1 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <div className={`h-full ${theme.primary} transition-all duration-1000 ease-out`} style={{ width: `${project.progress}%` }} />
                </div>
             </div>

             <div className={`h-6 w-px hidden md:block ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />

             <div className="flex items-center gap-2">
                <div className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${darkMode ? 'bg-[#0b0e11] border-slate-700 hover:border-indigo-500 hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-slate-50 border-slate-100 hover:border-indigo-400'}`}>
                  <Search size={12} className="text-slate-300" />
                  <input placeholder="FILTRAR..." className={`bg-transparent border-none outline-none text-[8px] font-black uppercase tracking-widest placeholder:text-slate-300 w-16 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`} />
                </div>
                <button className={`p-2 rounded-xl transition-all border border-transparent ${darkMode ? 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 hover:border-indigo-100'}`}><Filter size={16} /></button>
                <button onClick={onAddTask} className={`${darkMode ? 'bg-indigo-600 hover:bg-indigo-500' : theme.primary} text-white px-4 py-2 rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg shadow-indigo-100 hover:brightness-110 transition-all flex items-center gap-2`}>
                   <Plus size={12} /> Tarea
                </button>
                <button onClick={() => onDeleteProject(project.id)} className="p-2 text-slate-300 hover:text-rose-500 rounded-xl transition-all"><Trash2 size={16}/></button>
             </div>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide pb-10">
        {view === 'board' && <BoardView />}
        {view === 'list' && <ListView />}
        {view === 'collapsible' && <CollapsibleListView />}
        {view === 'timeline' && <TimelineView />}
        {view === 'gantt' && <GanttView />}
        {view === 'sprints' && <SprintsView />}
      </div>
    </div>
  );
};
