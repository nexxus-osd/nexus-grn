
import React, { useState, useMemo } from 'react';
import { 
  Search, ExternalLink, Star, Plus, Trash2, Edit3, 
  Tag, Command, Globe, MoreHorizontal, Filter, Grid, List as ListIcon 
} from 'lucide-react';
import { IADirectoryItem } from '../types';

interface IADirectoryModuleProps {
  items: IADirectoryItem[];
  onAddItem: (item: Omit<IADirectoryItem, 'id'>) => Promise<void>;
  onUpdateItem: (id: string, updates: Partial<IADirectoryItem>) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  theme: any;
  darkMode: boolean;
}

export const IADirectoryModule: React.FC<IADirectoryModuleProps> = ({
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  theme,
  darkMode
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IADirectoryItem | null>(null);

  // Form State
  const [formState, setFormState] = useState<{
    name: string;
    url: string;
    category: string;
    description: string;
    tags: string;
  }>({
    name: '',
    url: '',
    category: 'General',
    description: '',
    tags: ''
  });

  const categories = useMemo(() => {
    const cats = new Set(items.map(i => i.category));
    return ['All', ...Array.from(cats)];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchTerm, categoryFilter]);

  const handleOpenModal = (item?: IADirectoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormState({
        name: item.name,
        url: item.url,
        category: item.category,
        description: item.description,
        tags: item.tags?.join(', ') || ''
      });
    } else {
      setEditingItem(null);
      setFormState({
        name: '',
        url: '',
        category: 'General',
        description: '',
        tags: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArray = formState.tags.split(',').map(t => t.trim()).filter(Boolean);
    
    try {
      if (editingItem) {
        await onUpdateItem(editingItem.id, {
          name: formState.name,
          url: formState.url,
          category: formState.category,
          description: formState.description,
          tags: tagsArray
        });
      } else {
        await onAddItem({
            workspaceId: '', // Will be set by parent or service
            name: formState.name,
            url: formState.url,
            category: formState.category,
            description: formState.description,
            tags: tagsArray,
            isFavorite: false,
            lastUsed: undefined
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      // Ideally notify parent
    }
  };

  const toggleFavorite = async (e: React.MouseEvent, item: IADirectoryItem) => {
    e.stopPropagation();
    await onUpdateItem(item.id, { isFavorite: !item.isFavorite });
  };

  const launchAI = async (item: IADirectoryItem) => {
    window.open(item.url, '_blank');
    await onUpdateItem(item.id, { lastUsed: new Date().toISOString() });
  };

  return (
    <div className={`h-full flex flex-col ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className={`relative flex items-center px-3 py-2 rounded-xl border-2 transition-all w-full md:w-64 ${darkMode ? 'bg-slate-900 border-slate-800 focus-within:border-indigo-500' : 'bg-white border-slate-100 focus-within:border-indigo-400'}`}>
            <Search size={14} className="text-slate-400 mr-2" />
            <input 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar IA..."
              className="bg-transparent text-xs font-bold outline-none w-full uppercase tracking-tight placeholder:text-slate-500"
            />
          </div>
          
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl items-center dark:bg-slate-800">
             <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow text-indigo-600 dark:bg-slate-700 dark:text-indigo-400' : 'text-slate-400'}`}><Grid size={14}/></button>
             <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow text-indigo-600 dark:bg-slate-700 dark:text-indigo-400' : 'text-slate-400'}`}><ListIcon size={14}/></button>
          </div>
        </div>

        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
           {categories.map(cat => (
             <button 
               key={cat}
               onClick={() => setCategoryFilter(cat)}
               className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${categoryFilter === cat ? `${theme.primary} text-white border-transparent` : `${darkMode ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-100 text-slate-500 hover:text-indigo-600'}`}`}
             >
               {cat}
             </button>
           ))}
           <button 
             onClick={() => handleOpenModal()}
             className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2 transition-all ${darkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-slate-900 hover:bg-black text-white'}`}
           >
             <Plus size={12} /> Nueva IA
           </button>
        </div>
      </div>

      {/* Grid Content */}
      <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
        {filteredItems.map(item => (
           <div 
             key={item.id}
             onClick={() => launchAI(item)}
             className={`group relative p-5 rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer overflow-hidden ${darkMode ? 'bg-[#131823] border-slate-700 hover:border-indigo-500/50' : 'bg-white border-slate-100 hover:border-indigo-200'}`}
           >
              {/* Card Hover Gradient */}
              <div className={`absolute top-0 left-0 w-full h-1 transition-all duration-500 ${theme.primary} origin-left scale-x-0 group-hover:scale-x-100`} /> 
              
              <div className="flex justify-between items-start mb-4">
                 <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl font-bold shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-700'}`}>
                    {item.name[0]}
                 </div>
                 <button onClick={(e) => toggleFavorite(e, item)} className={`transition-all ${item.isFavorite ? 'text-amber-400 scale-110' : 'text-slate-600 hover:text-amber-400'}`}>
                    <Star size={18} fill={item.isFavorite ? "currentColor" : "none"} />
                 </button>
              </div>

              <div className="mb-4">
                <h3 className={`text-sm font-black uppercase tracking-tight mb-1 truncate ${darkMode ? 'text-white' : 'text-slate-800'}`}>{item.name}</h3>
                <p className="text-[10px] font-medium text-slate-400 line-clamp-2 leading-relaxed">{item.description}</p>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                 <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-indigo-50 border-indigo-100 text-indigo-600'}`}>{item.category}</span>
                 {item.tags?.slice(0, 2).map(tag => (
                   <span key={tag} className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-widest border ${darkMode ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>{tag}</span>
                 ))}
              </div>

              <div className={`pt-4 border-t flex items-center justify-between ${darkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                 <div className="flex gap-2">
                    <button onClick={(e) => { e.stopPropagation(); handleOpenModal(item); }} className="p-1.5 text-slate-400 hover:text-indigo-400 transition-colors"><Edit3 size={14}/></button>
                    <button onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }} className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors"><Trash2 size={14}/></button>
                 </div>
                 <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-indigo-500 group-hover:underline cursor-pointer" onClickCapture={() => launchAI(item)}>
                    Abrir <ExternalLink size={10} />
                 </div>
              </div>
           </div>
        ))}
        
        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div className={`col-span-full py-20 flex flex-col items-center justify-center border-2 border-dashed rounded-3xl ${darkMode ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-300'}`}>
            <Command size={48} className="mb-4 opacity-20" />
            <p className="text-xs font-black uppercase tracking-widest">No se encontraron IAs</p>
            <button onClick={() => handleOpenModal()} className="mt-4 text-[10px] font-bold text-indigo-500 hover:underline">Añadir una nueva IA al directorio</button>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className={`w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 ${darkMode ? 'bg-[#131823] border border-slate-700' : 'bg-white'}`}>
             <div className={`px-6 py-4 border-b flex justify-between items-center ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
               <h3 className="text-sm font-black uppercase tracking-widest">{editingItem ? 'Editar IA' : 'Nueva IA'}</h3>
               <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-rose-500"><Plus size={20} className="rotate-45" /></button>
             </div>
             
             <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Nombre</label>
                   <input 
                     required
                     value={formState.name}
                     onChange={e => setFormState({...formState, name: e.target.value})}
                     className={`w-full px-4 py-3 rounded-xl border-2 text-xs font-bold outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                     placeholder="Ej: ChatGPT"
                   />
                </div>
                
                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">URL</label>
                   <div className="relative">
                     <Globe size={14} className="absolute left-4 top-3.5 text-slate-400" />
                     <input 
                       required
                       type="url"
                       value={formState.url}
                       onChange={e => setFormState({...formState, url: e.target.value})}
                       className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 text-xs font-bold outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       placeholder="https://..."
                     />
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Categoría</label>
                     <input 
                       value={formState.category}
                       onChange={e => setFormState({...formState, category: e.target.value})}
                       className={`w-full px-4 py-3 rounded-xl border-2 text-xs font-bold outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       placeholder="General"
                     />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Tags (comma sep)</label>
                     <input 
                       value={formState.tags}
                       onChange={e => setFormState({...formState, tags: e.target.value})}
                       className={`w-full px-4 py-3 rounded-xl border-2 text-xs font-bold outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       placeholder="chat, text, image"
                     />
                  </div>
                </div>

                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Descripción</label>
                   <textarea 
                     rows={3}
                     value={formState.description}
                     onChange={e => setFormState({...formState, description: e.target.value})}
                     className={`w-full px-4 py-3 rounded-xl border-2 text-xs font-medium outline-none resize-none transition-all ${darkMode ? 'bg-slate-900 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                     placeholder="Breve descripción..."
                   />
                </div>

                <button 
                  type="submit"
                  className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all ${darkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-slate-900 hover:bg-black text-white'}`}
                >
                  {editingItem ? 'Guardar Cambios' : 'Añadir a Directorio'}
                </button>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};
