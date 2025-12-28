
import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../types';
import { 
  Package, Boxes, AlertTriangle, TrendingUp, Trash2, ShoppingBag,
  LayoutGrid, List, Table as TableIcon, MoreHorizontal, ChevronRight,
  Edit3, Save, Plus, Hash, Tag, Info, X, DollarSign, Activity, BarChart3, Archive
} from 'lucide-react';
import { InventoryItemModal } from './InventoryItemModal';

interface InventoryModuleProps {
  items: InventoryItem[];
  onAddItem: (item: Omit<InventoryItem, 'id' | 'status' | 'lastUpdated' | 'workspaceId'>) => void;
  onDeleteItem: (id: string) => void;
  onEditItem: (item: InventoryItem) => void;
  onUpdateQuantity: (id: string, newQty: number) => void;
  theme: any;
  categories: string[];
  searchTerm: string;
  categoryFilter: string;
  showAddModal: boolean;
  onSetShowAddModal: (show: boolean) => void;
  editingItem: InventoryItem | null;
  onAddCategory: (cat: string) => void;
  onUpdateCategory: (oldCat: string, newCat: string) => void;
  onDeleteCategory: (cat: string) => void;
  viewMode: 'grid' | 'list' | 'table' | 'categories';
  setViewMode: (mode: 'grid' | 'list' | 'table' | 'categories') => void;
  darkMode?: boolean;
}

export const InventoryModule: React.FC<InventoryModuleProps> = ({ 
  items, onDeleteItem, onUpdateQuantity, theme, viewMode, setViewMode,
  showAddModal, onSetShowAddModal, editingItem, onAddItem, onEditItem, categories,
  onAddCategory, onUpdateCategory, onDeleteCategory, darkMode
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [editingCat, setEditingCat] = useState<string | null>(null);

  const handleAddCategory = () => {
    if (newCatName.trim()) {
      if (editingCat) {
        onUpdateCategory(editingCat, newCatName.trim());
        setEditingCat(null);
      } else {
        onAddCategory(newCatName.trim());
      }
      setNewCatName('');
    }
  };

  const stats = {
    total: items.length,
    low: items.filter(i => i.quantity <= i.minQuantity && i.quantity > 0).length,
    out: items.filter(i => i.quantity === 0).length,
    value: items.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  };

  const GridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in duration-500">
      {items.map(item => (
        <div key={item.id} className={`p-6 rounded-[2.5rem] border group relative transition-all hover:shadow-2xl hover:-translate-y-1 flex flex-col justify-between h-full ${darkMode ? 'bg-[#131823] border-slate-700 hover:border-amber-500' : 'bg-white border-slate-200 hover:border-amber-400'}`}>
          <div>
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl w-fit transition-transform group-hover:scale-110 ${darkMode ? theme.bg.replace('bg-', 'bg-opacity-20 bg-') + ' ' + theme.text : theme.bg + ' ' + theme.text}`}><ShoppingBag size={20}/></div>
              <div className="text-right">
                <span className="text-xs font-black uppercase text-slate-300 block">{item.sku}</span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest border ${
                  item.quantity === 0 ? 'bg-rose-50 text-rose-600 border-rose-100' :
                  item.quantity <= item.minQuantity ? 'bg-amber-50 text-amber-600 border-amber-100' :
                  darkMode ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-50 text-slate-400 border-slate-100'
                }`}>{item.category}</span>
              </div>
            </div>
            <h4 className={`text-xl font-black leading-tight mb-1 group-hover:text-amber-600 transition-colors ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{item.name}</h4>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-4">
              {item.brand} {item.model} • {item.year}
            </p>

            {item.customFields && item.customFields.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-6">
                {item.customFields.map(cf => (
                  <div key={cf.id} className="border border-amber-100 px-2 py-0.5 rounded-lg flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase text-amber-700">{cf.name}:</span>
                    <span className="text-[10px] font-bold text-amber-600">{cf.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`space-y-4 pt-4 border-t ${darkMode ? 'border-slate-800' : 'border-slate-50'}`}>
            <div className="flex justify-between items-end">
               <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-1">Cantidad Actual</p>
                  <div className={`flex items-center gap-3 px-3 py-1.5 rounded-full border transition-all ${darkMode ? 'bg-slate-900 border-slate-800 group-hover:bg-[#0b0e11] group-hover:border-amber-500/30' : 'bg-slate-50 border-slate-100 group-hover:bg-white group-hover:border-amber-100'}`}>
                     <button onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item.id, Math.max(0, item.quantity - 1)); }} className="text-slate-400 hover:text-rose-600 font-black px-1">-</button>
                     <span className={`text-xs font-black w-6 text-center ${item.quantity <= item.minQuantity ? 'text-amber-600' : darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{item.quantity}</span>
                     <button onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item.id, item.quantity + 1); }} className="text-slate-400 hover:text-indigo-600 font-black px-1">+</button>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-1">PVP Market</p>
                  <p className="text-lg font-black text-amber-600 tracking-tighter">${item.price.toLocaleString()}</p>
               </div>
            </div>
            <div className="absolute top-6 right-6 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100">
               <button onClick={(e) => { e.stopPropagation(); onEditItem(item); }} className={`p-2 rounded-xl border hover:shadow-md ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-amber-400' : 'bg-white border-slate-100 text-slate-400 hover:text-amber-600'}`}><Edit3 size={14}/></button>
               <button onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }} className={`p-2 rounded-xl border hover:shadow-md ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-rose-500' : 'bg-white border-slate-100 text-slate-400 hover:text-rose-500'}`}><Trash2 size={14}/></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const ListView = () => (
    <div className="flex flex-col gap-3 animate-in slide-in-from-bottom duration-500">
      {items.map(item => (
        <div key={item.id} className={`p-5 rounded-3xl border transition-all shadow-sm hover:shadow-xl flex items-center justify-between group ${darkMode ? 'bg-[#131823] border-slate-700 hover:border-amber-500' : 'bg-white border-slate-100 hover:border-amber-300'}`}>
          <div className="flex items-center gap-5">
            <div className={`p-4 rounded-2xl shadow-sm transition-transform group-hover:scale-105 ${darkMode ? theme.bg.replace('bg-', 'bg-opacity-20 bg-') + ' ' + theme.text : theme.bg + ' ' + theme.text}`}><ShoppingBag size={24}/></div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h4 className={`text-base font-black ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{item.name}</h4>
                <span className={`px-2 py-0.5 text-[9px] font-black uppercase border rounded-md ${darkMode ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-50 text-slate-400'}`}>{item.category}</span>
                {item.quantity <= item.minQuantity && <span className="text-[8px] font-black uppercase text-amber-600 flex items-center gap-1"><AlertTriangle size={10}/> Stock Bajo</span>}
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                {item.sku} • {item.brand} {item.model} ({item.year})
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-12">
            <div className="flex flex-col items-end">
              <span className="text-[9px] font-black uppercase text-slate-300 tracking-tighter mb-1">Stock Actual</span>
              <div className={`flex items-center gap-3 px-3 py-1 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100/50 border-slate-100'}`}>
                <button onClick={() => onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))} className="text-slate-300 hover:text-rose-500 font-black">-</button>
                <span className={`text-sm font-black min-w-[24px] text-center ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{item.quantity}</span>
                <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="text-slate-300 hover:text-emerald-500 font-black">+</button>
              </div>
            </div>
            <div className="text-right w-24">
              <span className="text-[9px] font-black uppercase text-slate-300 tracking-tighter">Precio Venta</span>
              <p className="text-lg font-black text-amber-600 tracking-tighter">${item.price.toLocaleString()}</p>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
               <button onClick={() => onEditItem(item)} className={`p-2.5 hover:bg-amber-50 rounded-xl transition-all ${darkMode ? 'text-slate-400 hover:text-amber-400' : 'text-slate-200 hover:text-amber-600'}`}><Edit3 size={18}/></button>
               <button onClick={() => onDeleteItem(item.id)} className={`p-2.5 hover:bg-rose-50 rounded-xl transition-all ${darkMode ? 'text-slate-400 hover:text-rose-500' : 'text-slate-200 hover:text-rose-500'}`}><Trash2 size={18}/></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const TableView = () => (
    <div className={`rounded-[2.5rem] border overflow-hidden shadow-sm animate-in fade-in duration-500 ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className={`text-[10px] font-black pointer-events-none uppercase tracking-widest border-b ${darkMode ? 'bg-[#0b0e11] text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-400 border-b'}`}>
            <tr>
              <th className="px-8 py-5">Activo / SKU</th>
              <th className="px-8 py-5">Marca/Modelo</th>
              <th className="px-8 py-5">Categoría</th>
              <th className="px-8 py-5">Stock</th>
              <th className="px-8 py-5">Costo Unit.</th>
              <th className="px-8 py-5">PVP</th>
              <th className="px-8 py-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
            {items.map(item => (
              <tr key={item.id} className={`transition-colors group cursor-pointer ${darkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}`} onClick={() => onEditItem(item)}>
                <td className="px-8 py-5">
                  <div className="flex flex-col">
                    <span className={`text-sm font-black uppercase tracking-tight ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{item.sku}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                   <div className="flex flex-col">
                     <span className={`text-xs font-bold ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{item.brand} {item.model}</span>
                    <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{item.year}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                    <span className={`px-2 py-1 text-[9px] font-black uppercase tracking-widest rounded-md border ${darkMode ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{item.category}</span>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-black ${item.quantity <= item.minQuantity ? 'text-rose-500' : darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{item.quantity}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{item.unit}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-sm font-bold text-slate-500">${item.purchasePrice.toLocaleString()}</td>
                <td className="px-8 py-5 text-sm font-black text-amber-600">${item.price.toLocaleString()}</td>
                <td className="px-8 py-5 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={(e) => { e.stopPropagation(); onEditItem(item); }} className={`p-2 hover:text-amber-600 ${darkMode ? 'text-slate-400' : 'text-slate-300'}`}><Edit3 size={16}/></button>
                      <button onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }} className={`p-2 hover:text-rose-500 ${darkMode ? 'text-slate-400' : 'text-slate-300'}`}><Trash2 size={16}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );



  return (
    <div className="space-y-6 animate-in fade-in duration-500">


      {/* KPI Stats Panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatSmall label="Activos" value={stats.total} icon={Boxes} theme={theme} highlightColor="hover:border-amber-400" darkMode={darkMode} />
        <StatSmall label="Stock Bajo" value={stats.low} icon={AlertTriangle} theme={{ ...theme, text: 'text-amber-600', bg: 'bg-amber-50' }} highlightColor="hover:border-amber-500" darkMode={darkMode} />
        <StatSmall label="Agotados" value={stats.out} icon={Package} theme={{ ...theme, text: 'text-rose-600', bg: 'bg-rose-50' }} highlightColor="hover:border-rose-400" darkMode={darkMode} />
        <StatSmall label="Valor Total" value={`$${stats.value.toLocaleString()}`} icon={TrendingUp} theme={{ ...theme, text: 'text-emerald-600', bg: 'bg-emerald-50' }} highlightColor="hover:border-emerald-400" darkMode={darkMode} />
      </div>

      {/* View Content */}
      <div className="flex-1">
        {(items.length === 0 && viewMode !== 'categories') ? (
          <div className={`py-40 flex flex-col items-center justify-center rounded-[3rem] border-2 border-dashed shadow-inner ${darkMode ? 'text-slate-300 bg-slate-900/50 border-slate-700' : 'text-slate-300 bg-white/50 border-slate-200'}`}>
             <Package size={64} className="opacity-10 mb-4" />
             <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">El inventario está vacío</p>
             <button onClick={() => onSetShowAddModal(true)} className={`mt-8 px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all ${darkMode ? 'bg-[#131823] text-white hover:bg-black border border-slate-700' : 'bg-amber-600 text-white hover:bg-amber-700'}`}>Registrar Primer Activo</button>
          </div>
        ) : (
          <div className="animate-in slide-in-from-bottom duration-500">
            {viewMode === 'grid' && <GridView />}
            {viewMode === 'list' && <ListView />}
            {viewMode === 'table' && <TableView />}
            {viewMode === 'categories' && (
                <div className={`p-8 rounded-[2.5rem] border shadow-sm flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500 ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
                   <div className="flex items-center justify-between mb-8">
                     <div className="flex items-center gap-4">
                       <div className={`p-3 rounded-2xl ${theme.bg} ${theme.text}`}>
                         <Tag size={24} />
                       </div>
                       <div>
                          <h3 className={`text-xl font-black tracking-tight uppercase ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>Categorías de Inventario</h3>
                         <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Nexus Taxonomy System</p>
                       </div>
                     </div>
                   </div>

                   <div className="mb-8">
                     <div className="relative group max-w-md">
                       <input 
                         value={newCatName}
                         onChange={e => setNewCatName(e.target.value)}
                         onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                          placeholder="Añadir nueva categoría..."
                          className={`w-full border-2 rounded-2xl pl-6 pr-16 py-5 text-sm font-bold outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-amber-400 focus:bg-white'}`}
                        />
                       <button 
                         onClick={handleAddCategory}
                         className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-900 text-white rounded-xl hover:bg-black transition-all shadow-lg"
                       >
                         <Plus size={20} />
                       </button>
                     </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {categories.map(cat => (
                        <div key={cat} className={`flex items-center justify-between p-6 rounded-2xl border transition-all group ${darkMode ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-slate-50 border-slate-100 hover:border-amber-200 hover:bg-white'}`}>
                         <div className="flex items-center gap-3">
                           <div className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-amber-500 transition-colors" />
                            <span className={`text-sm font-black uppercase tracking-tight ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{cat}</span>
                         </div>
                         <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                            <button onClick={() => { setEditingCat(cat); setNewCatName(cat); }} className={`p-2 border rounded-lg shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-indigo-400' : 'bg-white border-slate-100 text-slate-300 hover:text-indigo-500'}`}>
                              <Edit3 size={14} />
                            </button>
                            <button onClick={() => onDeleteCategory(cat)} className={`p-2 border rounded-lg shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-rose-500' : 'bg-white border-slate-100 text-slate-300 hover:text-rose-500'}`}>
                              <Trash2 size={14} />
                            </button>
                         </div>
                       </div>
                     ))}
                   </div>
                </div>
            )}
          </div>
        )}
      </div>

      {/* ADD/EDIT ITEM MODAL */}
      <InventoryItemModal 
        isOpen={showAddModal}
        onClose={() => onSetShowAddModal(false)}
        onSave={(data) => {
           onAddItem(data);
        }}
        editingItem={editingItem}
        categories={categories}
        darkMode={darkMode}
      />
    </div>
  );
};

const StatSmall = ({ label, value, icon: Icon, theme, highlightColor, darkMode }: any) => (
  <div className={`p-6 rounded-3xl border transition-all shadow-sm ${highlightColor} hover:shadow-xl group ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
    <div className="flex items-center gap-3 mb-2">
      <div className={`p-2.5 rounded-xl transition-transform group-hover:scale-110 group-hover:rotate-3 ${darkMode ? theme.bg.replace('bg-', 'bg-opacity-20 bg-') + ' ' + theme.text : theme.bg + ' ' + theme.text}`}><Icon size={16} /></div>
      <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{label}</span>
    </div>
    <p className={`text-2xl font-black tracking-tighter ${darkMode ? 'text-slate-100' : theme.text}`}>{value}</p>
  </div>
);
