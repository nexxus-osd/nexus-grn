
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Folder, 
  File, 
  FileText, 
  Search, 
  Plus, 
  ArrowLeft, 
  Trash2, 
  Edit3, 
  Clock, 
  X, 
  Check, 
  FileImage, 
  FileCode, 
  FileArchive, 
  FileDigit, 
  FileVideo,
  Upload,
  MoreVertical,
  ChevronRight,
  HardDrive,
  LayoutGrid,
  List,
  MoreHorizontal,
  Download,
  Info,
  Layers
} from 'lucide-react';
import { DocItem, DocItemType } from '../types';
import { DocEditor } from './DocEditor';

interface DocsModuleProps {
  items: DocItem[];
  onAddItem: (name: string, type: DocItemType, parentId: string | null, metadata?: Partial<DocItem>) => void;
  onDeleteItem: (id: string) => void;
  onUpdateContent: (id: string, content: string) => void;
  onRenameItem: (id: string, newName: string) => void;
  searchTerm: string;
  currentFolderId: string | null;
  onSetCurrentFolderId: (id: string | null) => void;
  theme: any;
  darkMode?: boolean;
}

export const DocsModule: React.FC<DocsModuleProps> = ({ 
  items, 
  onAddItem, 
  onDeleteItem, 
  onUpdateContent,
  onRenameItem,
  searchTerm,
  currentFolderId,
  onSetCurrentFolderId,
  theme,
  darkMode
}) => {
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  const [isNewMenuOpen, setIsNewMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'collapsible'>('grid');
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<{type: DocItemType} | null>(null);
  
  const newMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (newMenuRef.current && !newMenuRef.current.contains(event.target as Node)) {
        setIsNewMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Safety check: Create a ref to track if we've handled the initial check
  // or simply rely on the fact that if items are loaded and folder is missing, go to root.
  useEffect(() => {
    if (currentFolderId && items.length > 0) {
      const exists = items.some(i => i.id === currentFolderId);
      if (!exists) {
        // If the current folder doesn't exist in the items list (e.g. flushed state), go to root
        onSetCurrentFolderId(null);
      }
    }
  }, [items, currentFolderId, onSetCurrentFolderId]);

  const currentFolder = useMemo(() => items.find(i => i.id === currentFolderId), [items, currentFolderId]);

  const breadcrumbs = useMemo(() => {
    const trail: DocItem[] = [];
    let curr = currentFolder;
    while (curr) {
      trail.unshift(curr);
      curr = items.find(i => i.id === curr?.parentId);
    }
    return trail;
  }, [items, currentFolder]);

  const filteredItems = useMemo(() => {
    let result = items.filter(item => item.parentId === currentFolderId);
    if (searchTerm) {
      result = items.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    return result;
  }, [items, currentFolderId, searchTerm]);

  const activeDoc = useMemo(() => items.find(i => i.id === editingDocId), [items, editingDocId]);
  const selectedLayerItem = useMemo(() => items.find(i => i.id === selectedLayerId), [items, selectedLayerId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.split('.').pop() || 'dat';
      const sizeStr = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${(file.size / 1024).toFixed(0)} KB`;
      
      onAddItem(file.name, 'file', currentFolderId, { 
        extension: ext, 
        fileSize: sizeStr 
      });
    }
    setIsNewMenuOpen(false);
  };

  const handleCreate = (name: string, type: DocItemType) => {
    if (name.trim()) {
      onAddItem(name.trim(), type, currentFolderId);
      setIsCreateModalOpen(null);
      setTempName('');
    }
  };

  const startRename = (e: React.MouseEvent, item: DocItem) => {
    e.stopPropagation();
    setRenamingId(item.id);
    setTempName(item.name);
  };

  const saveRename = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (renamingId && tempName.trim()) {
      onRenameItem(renamingId, tempName.trim());
      setRenamingId(null);
    }
  };

  const getFileIcon = (item: DocItem, size = 32) => {
    if (item.type === 'folder') return <Folder size={size} fill="currentColor" fillOpacity={0.2} />;
    if (item.type === 'doc') return <FileText size={size} />;
    
    const ext = item.extension?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return <FileImage size={size} />;
    if (['mp4', 'mov', 'avi', 'webm'].includes(ext || '')) return <FileVideo size={size} />;
    if (['zip', 'rar', '7z', 'tar'].includes(ext || '')) return <FileArchive size={size} />;
    if (['js', 'ts', 'tsx', 'html', 'css', 'json', 'py', 'sql'].includes(ext || '')) return <FileCode size={size} />;
    if (['pdf'].includes(ext || '')) return <FileDigit size={size} />;
    
    return <File size={size} />;
  };

   const getItemColor = (item: DocItem) => {
    if (item.type === 'folder') return darkMode ? 'bg-amber-900/20 text-amber-500' : 'bg-amber-50 text-amber-600';
    if (item.type === 'doc') return darkMode ? `${theme.bg} ${theme.text}` : 'bg-indigo-50 text-indigo-600';
    
    const ext = item.extension?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(ext || '')) return darkMode ? 'bg-emerald-900/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600';
    if (['pdf'].includes(ext || '')) return darkMode ? 'bg-rose-900/20 text-rose-400' : 'bg-rose-50 text-rose-600';
    if (['zip', 'rar'].includes(ext || '')) return darkMode ? 'bg-indigo-900/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600';
    
    return darkMode ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-100 text-slate-500';
  };

  const getFolderStats = (folderId: string) => {
    const children = items.filter(i => i.parentId === folderId);
    return {
      folders: children.filter(i => i.type === 'folder').length,
      docs: children.filter(i => i.type === 'doc').length,
      files: children.filter(i => i.type === 'file').length
    };
  };

  if (editingDocId && activeDoc && activeDoc.type === 'doc') {
    return (
      <DocEditor 
        doc={activeDoc} 
        onClose={() => setEditingDocId(null)} 
        onUpdateContent={onUpdateContent} 
        onRenameItem={onRenameItem} 
        theme={theme} 
        darkMode={darkMode}
      />
    );
  }

  return (
    <div className={`h-full flex flex-col gap-4 animate-in fade-in duration-500 overflow-hidden ${darkMode ? 'bg-slate-950/20' : 'bg-slate-50/20'}`}>
      <div className={`flex-1 ${darkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-3xl border shadow-sm overflow-hidden flex flex-col p-6 relative`}>
        {/* Navigation & Breadcrumbs */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-1 text-xs font-black uppercase tracking-widest text-slate-500">
                <button 
                   onClick={() => onSetCurrentFolderId(null)}
                   className={`hover:${theme.text} transition-colors flex items-center gap-1 ${!currentFolderId ? (darkMode ? theme.text : 'text-indigo-600') : ''}`}
                >
                  <HardDrive size={12} /> Raíz
                </button>
                {breadcrumbs.map(crumb => (
                  <React.Fragment key={crumb.id}>
                    <ChevronRight size={10} className="text-slate-600" />
                    <button 
                      onClick={() => onSetCurrentFolderId(crumb.id)}
                      className={`hover:${theme.text} transition-colors ${currentFolderId === crumb.id ? (darkMode ? theme.text : 'text-indigo-600') : ''}`}
                    >
                      {crumb.name}
                    </button>
                  </React.Fragment>
                ))}
             </div>
          </div>

          <div className="flex items-center gap-2">
            <div className={`p-0.5 rounded-lg flex gap-0.5 border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200 shadow-inner'}`}>
              <button onClick={() => setViewMode('grid')} className={`p-1 rounded-md transition-all ${viewMode === 'grid' ? (darkMode ? 'bg-slate-800 shadow-sm text-indigo-400' : 'bg-white shadow-sm text-indigo-600') : 'text-slate-500'}`}><LayoutGrid size={14}/></button>
              <button onClick={() => setViewMode('list')} className={`p-1 rounded-md transition-all ${viewMode === 'list' ? (darkMode ? 'bg-slate-800 shadow-sm text-indigo-400' : 'bg-white shadow-sm text-indigo-600') : 'text-slate-500'}`}><List size={14}/></button>
              <button onClick={() => setViewMode('collapsible')} className={`p-1 rounded-md transition-all ${viewMode === 'collapsible' ? (darkMode ? 'bg-slate-800 shadow-sm text-indigo-400' : 'bg-white shadow-sm text-indigo-600') : 'text-slate-500'}`}><Layers size={14}/></button>
            </div>

            <div className="relative" ref={newMenuRef}>
               <button 
                 onClick={() => setIsNewMenuOpen(!isNewMenuOpen)}
                 className={`flex items-center gap-1.5 ${theme.primary} text-white px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md hover:brightness-110 active:scale-95 transition-all`}
               >
                 <Plus size={12} /> Nuevo
               </button>
                {isNewMenuOpen && (
                  <div className={`absolute right-0 mt-1 w-44 ${darkMode ? 'bg-slate-800 border-slate-700 shadow-2xl' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} rounded-xl border z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200`}>
                     <button onClick={() => { setIsCreateModalOpen({type: 'folder'}); setTempName(''); }} className={`w-full text-left px-4 py-3 text-[9px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-50'} flex items-center gap-2 transition-colors`}>
                       <Folder size={14} className="text-amber-500" /> Carpeta
                     </button>
                     <button onClick={() => { setIsCreateModalOpen({type: 'doc'}); setTempName(''); }} className={`w-full text-left px-4 py-3 text-[9px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-50'} flex items-center gap-2 transition-colors`}>
                       <FileText size={14} className={darkMode ? theme.text : 'text-indigo-600'} /> Documento
                     </button>
                     <button onClick={() => fileInputRef.current?.click()} className={`w-full text-left px-4 py-3 text-[9px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-50'} flex items-center gap-2 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'} transition-colors`}>
                       <Upload size={14} className="text-emerald-500" /> Subir
                     </button>
                     <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                  </div>
                )}
            </div>
          </div>
        </div>
        
        {/* Content Area - COMPACT CARDS */}
        <div className="flex-1 overflow-y-auto pr-1 scrollbar-hide pb-4">

          {viewMode === 'collapsible' ? (
             <div className="flex h-full gap-6 overflow-hidden">
                {/* Left: List */}
                <div className="w-1/3 flex flex-col gap-2 overflow-y-auto pr-2 scrollbar-hide pb-20">
                   {filteredItems.map(item => (
                      <div 
                        key={item.id}
                        onClick={() => {
                           if(item.type === 'folder') onSetCurrentFolderId(item.id);
                           else setSelectedLayerId(item.id);
                        }}
                        className={`group p-4 rounded-3xl border transition-all cursor-pointer flex items-center gap-4 ${
                           selectedLayerId === item.id 
                             ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' 
                             : (darkMode ? 'bg-slate-900/50 border-slate-700 hover:bg-slate-900 shadow-black/20' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-slate-100') + ' border hover:border-indigo-500/50'
                        }`}
                      >
                         <div className={`p-3 rounded-2xl ${selectedLayerId === item.id ? 'bg-white/20 text-white' : getItemColor(item)} shadow-sm`}>
                            {getFileIcon(item, 20)}
                         </div>
                         <div className="flex-1 min-w-0">
                            <h4 className={`text-xs font-black uppercase tracking-tight truncate ${selectedLayerId === item.id ? 'text-white' : (darkMode ? 'text-slate-200' : 'text-slate-900')}`}>{item.name}</h4>
                            <p className={`text-[9px] font-bold uppercase tracking-widest truncate ${selectedLayerId === item.id ? 'text-indigo-200' : (darkMode ? 'text-slate-500' : 'text-slate-400')}`}>
                               {item.type === 'folder' ? 'Carpeta' : item.extension || 'DOC'} • {item.fileSize || '--'}
                            </p>
                         </div>
                         {item.type === 'folder' && <ChevronRight size={14} className={selectedLayerId === item.id ? 'text-indigo-200' : (darkMode ? 'text-slate-600' : 'text-slate-400')} />}
                      </div>
                   ))}
                   {filteredItems.length === 0 && (
                      <div className="py-10 text-center opacity-40">
                         <Folder size={32} className="mx-auto mb-2" />
                         <p className="text-[9px] font-black uppercase tracking-widest">Sin Elementos</p>
                      </div>
                   )}
                </div>
                
                {/* Right: Preview */}
                 <div className={`flex-1 ${darkMode ? 'bg-[#0b0e11] border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-[2.5rem] border shadow-sm overflow-hidden flex flex-col relative`}>
                    {selectedLayerItem ? (
                       <>
                          <div className={`px-8 py-6 border-b ${darkMode ? 'border-slate-700 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'} flex items-center justify-between`}>
                             <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-2xl ${getItemColor(selectedLayerItem)} shadow-sm`}>
                                   {getFileIcon(selectedLayerItem, 24)}
                                </div>
                                <div>
                                   <h3 className={`text-lg font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tight`}>{selectedLayerItem.name}</h3>
                                   <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold uppercase tracking-widest flex items-center gap-2`}>
                                      <Clock size={10} /> Modificado: {selectedLayerItem.lastModified || 'Reciente'}
                                   </p>
                                </div>
                             </div>
                             <div className="flex gap-2">
                                <button onClick={() => setEditingDocId(selectedLayerItem.id)} className={`p-2 ${darkMode ? 'text-slate-500 hover:text-indigo-400 hover:bg-slate-900 hover:border-slate-700' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50 hover:border-slate-200'} rounded-xl transition-all border border-transparent`}><Edit3 size={18}/></button>
                                <button onClick={() => onDeleteItem(selectedLayerItem.id)} className={`p-2 ${darkMode ? 'text-slate-500 hover:text-rose-500 hover:bg-slate-900 hover:border-slate-700' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100'} rounded-xl transition-all border border-transparent`}><Trash2 size={18}/></button>
                             </div>
                         </div>
                          <div className={`flex-1 overflow-y-auto p-8 ${darkMode ? 'bg-slate-900/50' : 'bg-slate-50/20'}`}>
                             {selectedLayerItem.type === 'doc' ? (
                                <textarea 
                                  className={`w-full h-full bg-transparent border-none outline-none resize-none ${darkMode ? 'text-slate-300' : 'text-slate-700'} font-medium leading-relaxed`}
                                  value={selectedLayerItem.content || ''}
                                  onChange={(e) => onUpdateContent(selectedLayerItem.id, e.target.value)}
                                  placeholder="Escribe aquí..."
                                />
                            ) : (
                               <div className="flex flex-col items-center justify-center h-full opacity-50">
                                  {getFileIcon(selectedLayerItem, 64)}
                                  <p className="mt-4 text-xs font-black uppercase tracking-widest">Vista Previa No Disponible</p>
                               </div>
                            )}
                         </div>
                      </>
                   ) : (
                      <div className={`flex flex-col items-center justify-center h-full ${darkMode ? 'text-slate-300' : 'text-slate-400'}`}>
                         <Layers size={64} className="opacity-10 mb-4" />
                         <p className="text-xs font-black uppercase tracking-widest">Selecciona un documento</p>
                      </div>
                   )}
                </div>
             </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredItems.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => {
                    if (renamingId) return;
                    if (item.type === 'folder') onSetCurrentFolderId(item.id);
                    else if (item.type === 'doc') setEditingDocId(item.id);
                  }}
                  className={`group flex flex-col items-center p-4 rounded-3xl border transition-all cursor-pointer relative animate-in fade-in duration-200 ${
                    darkMode 
                      ? 'border-slate-700/50 bg-slate-900/40 hover:' + theme.border + ' hover:bg-slate-900' 
                      : 'border-slate-100 bg-slate-50/50 hover:' + theme.border + ' hover:bg-white shadow-sm shadow-slate-200/50'
                  }`}
                >
                   <div className={`p-6 rounded-2xl mb-3 transition-all transform group-hover:scale-105 shadow-sm ${getItemColor(item)}`}>
                    {getFileIcon(item, 48)}
                  </div>

                  {renamingId === item.id ? (
                    <div className="flex items-center gap-1 z-10 w-full" onClick={e => e.stopPropagation()}>
                         <input 
                           autoFocus
                           type="text" 
                           value={tempName}
                           onChange={e => setTempName(e.target.value)}
                           onKeyDown={e => e.key === 'Enter' && saveRename(e)}
                           className={`w-full text-[9px] font-black ${darkMode ? 'bg-slate-700 border-indigo-500 text-white' : 'bg-white border-indigo-400 text-slate-900 shadow-inner'} border-2 rounded-md px-1 py-0.5 outline-none uppercase`}
                         />
                      </div>
                   ) : (
                     <p className={`text-[10px] font-black ${darkMode ? 'text-slate-200' : 'text-slate-900'} text-center line-clamp-2 leading-tight px-1 uppercase`}>
                       {item.name}
                     </p>
                   )}
                  
                                    <div className="absolute top-1 right-1 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-all z-20">
                     <button onClick={(e) => startRename(e, item)} className={`p-1 ${darkMode ? 'bg-slate-700 text-slate-400 hover:text-indigo-400 border-slate-600' : 'bg-white text-slate-400 hover:text-indigo-600 border-slate-200'} rounded-md border shadow-sm`}><Edit3 size={10} /></button>
                     <button onClick={(e) => { e.stopPropagation(); if(window.confirm('¿Eliminar?')) onDeleteItem(item.id); }} className={`p-1 ${darkMode ? 'bg-slate-700 text-slate-400 hover:text-rose-500 border-slate-600' : 'bg-white text-slate-400 hover:text-rose-600 border-slate-200'} rounded-md border shadow-sm`}><Trash2 size={10} /></button>
                   </div>

                   <span className="mt-2 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                    {item.type === 'folder' ? (
                       <div className="flex flex-col items-center gap-1 mt-1">
                          <span className={`${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Carpeta</span>
                          <div className={`flex items-center gap-2 text-[8px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} opacity-60`}>
                             {getFolderStats(item.id).folders > 0 && <span>{getFolderStats(item.id).folders} fldr</span>}
                             {getFolderStats(item.id).docs > 0 && <span>{getFolderStats(item.id).docs} doc</span>}
                             {getFolderStats(item.id).files > 0 && <span>{getFolderStats(item.id).files} file</span>}
                             {getFolderStats(item.id).folders === 0 && getFolderStats(item.id).docs === 0 && getFolderStats(item.id).files === 0 && <span>Vacía</span>}
                          </div>
                       </div>
                    ) : (
                       item.extension || 'DOC'
                    )}
                  </span>
                </div>
              ))}
            </div>
           ) : (
             <div className={`${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200 shadow-md shadow-slate-100'} border rounded-xl overflow-hidden`}>
               <table className="w-full text-left">
                 <thead className={`${darkMode ? 'bg-slate-800 text-slate-500 border-slate-700' : 'bg-slate-50 text-slate-400 border-slate-100'} text-[8px] font-black uppercase tracking-widest border-b`}>
                  <tr>
                    <th className="px-4 py-3">Nombre</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Tamaño</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                 <tbody className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-200'}`}>
                   {filteredItems.map(item => (
                     <tr 
                       key={item.id} 
                       onClick={() => {
                         if (item.type === 'folder') onSetCurrentFolderId(item.id);
                         else if (item.type === 'doc') setEditingDocId(item.id);
                       }}
                       className={`hover:${darkMode ? 'bg-slate-800/50' : 'bg-slate-50'} transition-colors cursor-pointer group`}
                     >
                       <td className="px-4 py-2">
                         <div className="flex items-center gap-2">
                           <div className={`p-1.5 rounded-lg ${getItemColor(item)} shadow-sm`}>
                             {getFileIcon(item, 14)}
                           </div>
                           <span className={`text-[10px] font-bold ${darkMode ? 'text-slate-200' : 'text-slate-900'} uppercase`}>{item.name}</span>
                         </div>
                       </td>
                       <td className={`px-4 py-2 text-[8px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase`}>{item.type}</td>
                       <td className={`px-4 py-2 text-[8px] font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{item.fileSize || '--'}</td>
                       <td className="px-4 py-2 text-right">
                         <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                           <button onClick={(e) => startRename(e, item)} className={`p-1 ${darkMode ? 'text-slate-500 hover:text-indigo-400' : 'text-slate-400 hover:text-indigo-600'} rounded-md`}><Edit3 size={12}/></button>
                           <button onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }} className={`p-1 ${darkMode ? 'text-slate-500 hover:text-rose-500' : 'text-slate-400 hover:text-rose-600'} rounded-md`}><Trash2 size={12}/></button>
                         </div>
                       </td>
                     </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filteredItems.length === 0 && (
            <div className={`col-span-full py-20 flex flex-col items-center justify-center ${darkMode ? 'text-slate-200' : 'text-slate-400'}`}>
              <Folder size={32} className="opacity-10 mb-2" />
              <p className={`font-black text-[8px] uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-500'}`}>Ubicación Vacía</p>
            </div>
          )}
        </div>
      </div>


       {/* Mini Create Modal */}
       {isCreateModalOpen && (
         <div className={`fixed inset-0 ${darkMode ? 'bg-slate-950/60' : 'bg-slate-900/40'} backdrop-blur-sm z-100 flex items-center justify-center p-4`}>
            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-2xl'} rounded-2xl w-full max-w-[320px] overflow-hidden animate-in zoom-in-95 duration-150 border`}>
               <div className={`${theme.primary} p-4 text-white flex justify-between items-center shadow-lg`}>
                 <h3 className="text-[10px] font-black uppercase tracking-widest">
                   {isCreateModalOpen.type === 'folder' ? 'Nueva Carpeta' : 'Nuevo Documento'}
                 </h3>
                 <button onClick={() => setIsCreateModalOpen(null)} className="p-1 hover:bg-white/10 rounded-full transition-all"><X size={14}/></button>
               </div>
               <div className="p-4 space-y-4">
                 <input 
                   autoFocus
                   placeholder="Nombre..."
                   value={tempName}
                   onChange={e => setTempName(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && handleCreate(tempName, isCreateModalOpen.type)}
                   className={`w-full ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900 shadow-inner'} border rounded-lg px-3 py-2 text-xs font-black outline-none focus:border-indigo-400 placeholder:text-slate-400`}
                 />
                 <button 
                   onClick={() => handleCreate(tempName, isCreateModalOpen.type)}
                   className={`w-full py-3 ${theme.primary} text-white rounded-lg font-black text-[9px] uppercase tracking-widest shadow-lg hover:brightness-110 active:scale-95 transition-all`}
                 >
                   Confirmar
                 </button>
               </div>
           </div>
        </div>
      )}
    </div>
  );
};
