
import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../types';
import { 
  Package, X, Edit3, Save, Plus,
  Hash, Tag, Trash2
} from 'lucide-react';

interface InventoryItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<InventoryItem, 'id' | 'status' | 'lastUpdated' | 'workspaceId'>) => void;
  editingItem: InventoryItem | null;
  categories: string[];
  darkMode?: boolean;
}

export const InventoryItemModal: React.FC<InventoryItemModalProps> = ({ isOpen, onClose, onSave, editingItem, categories, darkMode }) => {
  const [form, setForm] = useState({
    sku: '',
    name: '',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    category: 'Otros',
    quantity: 1,
    minQuantity: 2,
    unit: 'Unidades',
    purchasePrice: 0,
    price: 0,
    customFields: [] as { id: string; name: string; value: string }[]
  });

  useEffect(() => {
    if (editingItem) {
      setForm({
        sku: editingItem.sku,
        name: editingItem.name,
        brand: editingItem.brand,
        model: editingItem.model,
        year: editingItem.year,
        category: editingItem.category,
        quantity: editingItem.quantity,
        minQuantity: editingItem.minQuantity,
        unit: editingItem.unit,
        purchasePrice: editingItem.purchasePrice,
        price: editingItem.price,
        customFields: editingItem.customFields ? [...editingItem.customFields] : []
      });
    } else {
      setForm({
        sku: '', name: '', brand: '', model: '', 
        year: new Date().getFullYear(), category: categories[0] || 'Otros',
        quantity: 1, minQuantity: 2, unit: 'Unidades', purchasePrice: 0, price: 0,
        customFields: []
      });
    }
  }, [editingItem, isOpen, categories]);

  const handleSubmit = () => {
    if (!form.name || !form.sku) return;
    onSave(form);
  };

  const handleAddCustomField = () => {
    setForm(prev => ({ 
      ...prev, 
      customFields: [...prev.customFields, { id: Date.now().toString(), name: '', value: '' }] 
    }));
  };

  const handleUpdateCustomField = (id: string, field: 'name' | 'value', value: string) => {
    setForm(prev => ({
      ...prev,
      customFields: prev.customFields.map(cf => cf.id === id ? { ...cf, [field]: value } : cf)
    }));
  };

  const handleRemoveCustomField = (id: string) => {
    setForm(prev => ({
      ...prev,
      customFields: prev.customFields.filter(cf => cf.id !== id)
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
       <div className={`rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}>
          <header className={`px-6 py-5 text-white flex justify-between items-center shrink-0 ${darkMode ? 'bg-amber-900/30' : 'bg-amber-600'}`}>
             <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2.5 rounded-xl shadow-lg">
                   {editingItem ? <Edit3 size={20} /> : <Package size={20} />}
                </div>
                <div>
                   <h3 className="text-lg font-black uppercase tracking-tighter">{editingItem ? 'Editar Activo' : 'Registrar Nuevo Activo'}</h3>
                   <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Nexus Inventory Engine v2</p>
                </div>
             </div>
             <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all"><X size={20}/></button>
          </header>

          <div className="p-6 space-y-5 overflow-y-auto scrollbar-hide">
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                   <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">SKU / ID</label>
                   <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <input 
                        autoFocus
                        placeholder="Ej: NEX-001..."
                        value={form.sku}
                        onChange={e => setForm({...form, sku: e.target.value.toUpperCase()})}
                        className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-xs font-black outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`}
                      />
                   </div>
                </div>
                <div className="space-y-1">
                   <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoría</label>
                   <div className="relative">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <select 
                        value={form.category}
                        onChange={e => setForm({...form, category: e.target.value})}
                        className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-xs font-black outline-none transition-all shadow-inner appearance-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`}
                      >
                         {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                   </div>
                </div>
             </div>

             <div className="space-y-1">
                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre del Activo</label>
                <input 
                  placeholder="Ej: MacBook Pro M3 Max..."
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  className={`w-full border rounded-xl px-4 py-2.5 text-xs font-black outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`}
                />
             </div>

              <div className="grid grid-cols-3 gap-4">
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Marca</label>
                    <input value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-bold outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Modelo</label>
                    <input value={form.model} onChange={e => setForm({...form, model: e.target.value})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-bold outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Año</label>
                    <input type="number" value={form.year} onChange={e => setForm({...form, year: parseInt(e.target.value) || 2024})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-bold outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock Actual</label>
                    <input type="number" value={form.quantity} onChange={e => setForm({...form, quantity: parseInt(e.target.value) || 0})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-black outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock Mínimo</label>
                    <input type="number" value={form.minQuantity} onChange={e => setForm({...form, minQuantity: parseInt(e.target.value) || 0})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-black outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Unidad</label>
                    <input value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-bold outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Costo ($)</label>
                    <input type="number" value={form.purchasePrice} onChange={e => setForm({...form, purchasePrice: parseFloat(e.target.value) || 0})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-black outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Venta ($)</label>
                    <input type="number" value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value) || 0})} className={`w-full border rounded-xl px-4 py-2.5 text-xs font-black outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-amber-500' : 'bg-slate-50 border-slate-200 focus:border-amber-400'}`} />
                 </div>
              </div>

              {/* CUSTOM FIELDS SECTION */}
              <div className={`space-y-3 pt-4 border-t ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                 <div className="flex justify-between items-center">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Campos Personalizados</label>
                    <button onClick={handleAddCustomField} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[8px] font-black uppercase transition-colors">
                       <Plus size={10} /> Añadir
                    </button>
                 </div>
                 {form.customFields.length > 0 ? (
                    <div className="space-y-2">
                       {form.customFields.map(cf => (
                          <div key={cf.id} className="flex gap-2 items-center">
                             <input 
                                placeholder="Campo"
                                value={cf.name}
                                onChange={e => handleUpdateCustomField(cf.id, 'name', e.target.value)}
                                className={`flex-1 border rounded-lg px-3 py-2 text-[10px] font-bold outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-400'}`}
                             />
                             <input 
                                placeholder="Valor"
                                value={cf.value}
                                onChange={e => handleUpdateCustomField(cf.id, 'value', e.target.value)}
                                className={`flex-1 border rounded-lg px-3 py-2 text-[10px] font-bold outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-400'}`}
                             />
                             <button onClick={() => handleRemoveCustomField(cf.id)} className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={12}/></button>
                          </div>
                       ))}
                    </div>
                 ) : (
                    <div className={`text-center py-3 border border-dashed rounded-xl ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                       <p className="text-[9px] text-slate-400 italic">Sin campos extra.</p>
                    </div>
                 )}
              </div>

             <button 
               onClick={handleSubmit}
               disabled={!form.sku || !form.name}
               className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-30 active:scale-95"
             >
                {editingItem ? <Save size={16}/> : <Plus size={16} />}
                {editingItem ? 'Guardar Cambios' : 'Registrar Activo'}
             </button>
          </div>
       </div>
    </div>
  );
};
