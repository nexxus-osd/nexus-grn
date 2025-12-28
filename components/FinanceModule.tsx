
import React, { useState, useMemo, useEffect } from 'react';
import { FinanceRecord, AccountRecord, PaymentEntry } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ReTooltip } from 'recharts';
import { 
  TrendingUp, TrendingDown, History, ArrowLeft, Wallet, 
  CheckCircle2, Trash2, PlusCircle, X, DollarSign, 
  CreditCard, Landmark, Receipt, PieChart as PieIcon, ArrowUpRight, ArrowDownLeft,
  Settings2, Tag, Plus, Filter, LayoutGrid, List, User, Calendar, MoreHorizontal,
  Clock, AlertCircle, ChevronRight, Edit3
} from 'lucide-react';

interface FinanceModuleProps {
  records: FinanceRecord[];
  accounts: AccountRecord[];
  incomeCategories: string[];
  expenseCategories: string[];
  onAddTransaction: (rec: Omit<FinanceRecord, 'id' | 'workspaceId'>) => void;
  onUpdateTransaction?: (rec: FinanceRecord) => void;
  onDeleteTransaction: (id: string) => void;
  onAddAccount: (acc: Omit<AccountRecord, 'id' | 'history' | 'paidAmount' | 'status' | 'workspaceId'>) => void;
  onUpdateAccount: (acc: AccountRecord) => void;
  onDeleteAccount: (id: string) => void;
  onAddPayment: (accountId: string, payment: Omit<PaymentEntry, 'id'>) => void;
  onAddCategory: (cat: string, type: 'Ingreso' | 'Gasto') => void;
  onUpdateCategory: (oldCat: string, newCat: string, type: 'Ingreso' | 'Gasto') => void;
  onDeleteCategory: (cat: string, type: 'Ingreso' | 'Gasto') => void;
  viewMode: 'overview' | 'manage';
  theme: any;
  darkMode?: boolean;
  showAddModal?: boolean;
  onSetShowAddModal?: (show: boolean) => void;
  showAccountModal?: boolean;
  onSetShowAccountModal?: (show: boolean) => void;
  initialAccountType?: 'CxC' | 'CxP';
}

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];

const StatCard = ({ icon: Icon, label, value, color, bgColor, desc, highlightColor, highlight, darkMode }: any) => (
  <div className={`p-6 rounded-[2.5rem] border shadow-sm transition-all ${highlightColor} ${highlight ? 'ring-2 ring-indigo-100' : ''} group ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
    <div className="flex items-center gap-4 mb-4">
      <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform ${darkMode ? bgColor.replace('bg-', 'bg-opacity-10 bg-') + ' ' + color : bgColor + ' ' + color}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
        <p className={`text-xl font-black ${color}`}>{typeof value === 'number' ? '$' + value.toLocaleString() : value}</p>
      </div>
    </div>
    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{desc}</p>
  </div>
);

export const FinanceModule: React.FC<FinanceModuleProps> = ({ 
  records, accounts, onDeleteTransaction, onAddTransaction, onUpdateTransaction, onAddAccount, onUpdateAccount, onDeleteAccount, onAddPayment, theme,
  incomeCategories, expenseCategories, onAddCategory, onUpdateCategory, onDeleteCategory, showAddModal, onSetShowAddModal,
  showAccountModal, onSetShowAccountModal, initialAccountType, darkMode
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'cxc' | 'cxp'>('overview');
  // Seperate states for each inputs to avoid conflicts
  const [newIncomeCat, setNewIncomeCat] = useState('');
  const [newExpenseCat, setNewExpenseCat] = useState('');
  
  const [editingCat, setEditingCat] = useState<{name: string, type: 'Ingreso' | 'Gasto'} | null>(null);
  const [editingAccount, setEditingAccount] = useState<AccountRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<FinanceRecord | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState(0);

  const [transForm, setTransForm] = useState({
    concept: '',
    amount: 0,
    category: expenseCategories[0] || 'Otros',
    type: 'Gasto' as 'Ingreso' | 'Gasto',
    contact: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [accountForm, setAccountForm] = useState({
    entityName: '',
    contact: '',
    concept: '',
    totalAmount: 0,
    dueDate: new Date().toISOString().split('T')[0],
    type: 'CxC' as 'CxC' | 'CxP',
    category: ''
  });

  useEffect(() => {
    if (showAccountModal) {
      if (editingAccount) {
        setAccountForm({
          entityName: editingAccount.entityName,
          contact: editingAccount.contact || '',
          concept: editingAccount.concept,
          totalAmount: editingAccount.totalAmount,
          dueDate: editingAccount.dueDate,
          type: editingAccount.type,
          category: editingAccount.category || (editingAccount.type === 'CxC' ? incomeCategories[0] : expenseCategories[0])
        });
      } else {
        setAccountForm({
          entityName: '',
          contact: '',
          concept: '',
          totalAmount: 0,
          dueDate: new Date().toISOString().split('T')[0],
          type: initialAccountType || (activeTab === 'cxc' ? 'CxC' : (activeTab === 'cxp' ? 'CxP' : 'CxC')),
          category: (initialAccountType === 'CxC' || activeTab === 'cxc') ? incomeCategories[0] : expenseCategories[0]
        });
      }
    }
  }, [showAccountModal, editingAccount, initialAccountType, activeTab]);

  useEffect(() => {
    if (showAddModal) {
      if (editingRecord) {
        setTransForm({
          concept: editingRecord.concept,
          amount: editingRecord.amount,
          category: editingRecord.category,
          type: editingRecord.type,
          contact: editingRecord.contact || '',
          date: editingRecord.date
        });
      } else {
        setTransForm({
          concept: '',
          amount: 0,
          category: expenseCategories[0] || 'Otros',
          type: 'Gasto',
          contact: '',
          date: new Date().toISOString().split('T')[0]
        });
      }
    }
  }, [showAddModal, editingRecord]);

  const stats = useMemo(() => {
    const totalIncome = records.filter(r => r.type === 'Ingreso').reduce((a, b) => a + b.amount, 0);
    const totalExpense = records.filter(r => r.type === 'Gasto').reduce((a, b) => a + b.amount, 0);
    const totalCxC = accounts.filter(a => a.type === 'CxC' && a.status !== 'Paid').reduce((a, b) => a + (b.totalAmount - b.paidAmount), 0);
    const totalCxP = accounts.filter(a => a.type === 'CxP' && a.status !== 'Paid').reduce((a, b) => a + (b.totalAmount - b.paidAmount), 0);
    return { income: totalIncome, expense: totalExpense, balance: totalIncome - totalExpense, cxc: totalCxC, cxp: totalCxP };
  }, [records, accounts]);

  const distributionData = useMemo(() => {
    const categories: Record<string, number> = {};
    records.filter(r => r.type === 'Gasto').forEach(r => {
      categories[r.category] = (categories[r.category] || 0) + r.amount;
    });
    return Object.keys(categories).map(name => ({ name, value: categories[name] }));
  }, [records]);

  const handleAddCategory = (type: 'Ingreso' | 'Gasto') => {
    const val = type === 'Ingreso' ? newIncomeCat : newExpenseCat;

    if (val.trim()) {
      if (editingCat && editingCat.type === type) {
        onUpdateCategory(editingCat.name, val.trim(), type);
        setEditingCat(null);
      } else {
        onAddCategory(val.trim(), type);
      }
      if (type === 'Ingreso') setNewIncomeCat('');
      else setNewExpenseCat('');
    }
  };

  const startEditingCategory = (cat: string, type: 'Ingreso' | 'Gasto') => {
      setEditingCat({name: cat, type});
      if (type === 'Ingreso') setNewIncomeCat(cat);
      else setNewExpenseCat(cat);
  };

  const handleSaveTransaction = () => {
    if (!transForm.concept || transForm.amount <= 0) return;
    
    if (editingRecord && onUpdateTransaction) {
      onUpdateTransaction({ ...editingRecord, ...transForm });
    } else {
      onAddTransaction(transForm);
    }
    
    onSetShowAddModal?.(false);
    setTransForm({
      concept: '',
      amount: 0,
      category: expenseCategories[0] || 'Otros',
      type: 'Gasto',
      contact: '',
      date: new Date().toISOString().split('T')[0]
    });
    setEditingRecord(null);
  };

  const handleSaveAccount = () => {
    if (!accountForm.entityName || accountForm.totalAmount <= 0) return;
    
    if (editingAccount) {
      onUpdateAccount({
        ...editingAccount,
        ...accountForm,
        status: editingAccount.paidAmount >= accountForm.totalAmount ? 'Paid' : (editingAccount.paidAmount > 0 ? 'Partial' : 'Pending')
      });
    } else {
      onAddAccount(accountForm);
    }
    
    onSetShowAccountModal?.(false);
    setEditingAccount(null);
  };

  const handleRegisterPayment = () => {
    if (!isPaymentModalOpen || paymentAmount <= 0) return;
    onAddPayment(isPaymentModalOpen, {
      amount: paymentAmount,
      date: new Date().toISOString().split('T')[0],
      note: 'Abono manual'
    });
    setIsPaymentModalOpen(null);
    setPaymentAmount(0);
  };

  const Overview = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ArrowUpRight} label="Ingresos Totales" value={stats.income} color="text-emerald-600" bgColor="bg-emerald-50" desc="Flujo entrante mensual" highlightColor="hover:border-emerald-400" darkMode={darkMode} />
        <StatCard icon={ArrowDownLeft} label="Gastos Operativos" value={stats.expense} color="text-rose-600" bgColor="bg-rose-50" desc="Capital en salida" highlightColor="hover:border-rose-400" darkMode={darkMode} />
        <StatCard icon={Wallet} label="Balance Neto" value={stats.balance} color={theme.text} bgColor={theme.bg} desc="Liquidez disponible" highlight highlightColor="hover:border-indigo-400" darkMode={darkMode} />
        <StatCard icon={CreditCard} label="CxC + CxP Pendientes" value={stats.cxc + stats.cxp} color="text-amber-600" bgColor="bg-amber-50" desc="Deudas por liquidar" highlightColor="hover:border-amber-400" darkMode={darkMode} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`p-8 rounded-[2.5rem] border shadow-sm overflow-hidden relative group transition-all ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200 hover:border-indigo-200'}`}>
           <div className="flex justify-between items-center mb-8 relative z-10">
              <h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-slate-400">
                <PieIcon size={14}/> Distribución de Gastos
              </h3>
           </div>
           <div className="h-64 relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={distributionData.length > 0 ? distributionData : [{name: 'Sin datos', value: 1}]} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={5} dataKey="value" stroke="none">
                       {distributionData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                       {distributionData.length === 0 && <Cell fill="#f1f5f9" />}
                    </Pie>
                    <ReTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', fontSize: '11px', fontWeight: 'bold', backgroundColor: darkMode ? '#1e293b' : '#fff', color: darkMode ? '#fff' : '#000' }} />
                 </PieChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className={`lg:col-span-2 p-8 rounded-[2.5rem] border shadow-sm flex flex-col transition-all ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200 hover:border-indigo-200'}`}>
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-slate-400">
                <History size={14}/> Actividad Reciente
              </h3>
           </div>
           <div className="space-y-3 flex-1 overflow-y-auto scrollbar-hide max-h-[280px]">
              {records.length > 0 ? (
                records.slice().reverse().slice(0, 10).map(r => (
                  <div key={r.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all group ${darkMode ? 'bg-slate-900 border-slate-700 hover:bg-slate-700' : 'bg-slate-50 hover:bg-white hover:shadow-lg border-slate-100 hover:border-indigo-300'}`}>
                     <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${darkMode ? (r.type === 'Ingreso' ? 'bg-emerald-900/20 text-emerald-400' : 'bg-rose-900/20 text-rose-400') : (r.type === 'Ingreso' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600')}`}>
                           {r.type === 'Ingreso' ? <TrendingUp size={18}/> : <TrendingDown size={18}/>}
                        </div>
                        <div>
                           <div className="flex items-center gap-2">
                              <p className={`text-sm font-black tracking-tight ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{r.concept}</p>
                              {r.contact && (
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter border flex items-center gap-1 ${darkMode ? 'bg-indigo-900/20 text-indigo-400 border-indigo-900/30' : 'text-indigo-500 bg-indigo-50 border-indigo-100'}`}>
                                  <User size={10} /> {r.contact}
                                </span>
                              )}
                           </div>
                           <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{r.category} • {r.date}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4">
                        <p className={`text-sm font-black ${r.type === 'Ingreso' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {r.type === 'Ingreso' ? '+' : '-'}${r.amount.toLocaleString()}
                        </p>
                        <button onClick={() => { setEditingRecord(r); onSetShowAddModal?.(true); }} className="p-2 text-slate-300 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-all">
                          <Edit3 size={14} />
                        </button>
                        <button onClick={() => onDeleteTransaction(r.id)} className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 size={14} />
                        </button>
                     </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                   <Receipt size={40} className="opacity-20 mb-3" />
                   <p className="text-[10px] font-black uppercase tracking-widest">Sin movimientos registrados</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );

  const AccountListView = ({ type }: { type: 'CxC' | 'CxP' }) => {
    const filtered = accounts.filter(a => a.type === type);
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 animate-in slide-in-from-bottom duration-500">
        {filtered.map(acc => {
          const progress = (acc.paidAmount / acc.totalAmount) * 100;
          const isOverdue = new Date(acc.dueDate) < new Date() && acc.status !== 'Paid';
          
          return (
            <div key={acc.id} className={`p-2 rounded-2xl border shadow-sm transition-all group flex flex-col justify-between ${darkMode ? 'bg-[#131823] border-slate-700 hover:border-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-400'}`}>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className={`p-1.5 rounded-lg ${darkMode ? (type === 'CxC' ? 'bg-emerald-900/20 text-emerald-400' : 'bg-rose-900/20 text-rose-400') : (type === 'CxC' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600')}`}>
                    {type === 'CxC' ? <ArrowUpRight size={14}/> : <ArrowDownLeft size={14}/>}
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                      acc.status === 'Paid' ? (darkMode ? 'bg-emerald-900/20 text-emerald-400 border-emerald-900/30' : 'bg-emerald-50 text-emerald-600 border-emerald-100') : 
                      isOverdue ? (darkMode ? 'bg-rose-900/20 text-rose-400 border-rose-900/30 animate-pulse' : 'bg-rose-50 text-rose-600 border-rose-100 animate-pulse') : 
                      (darkMode ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-50 text-slate-400 border-slate-100')
                    }`}>
                      {acc.status === 'Paid' ? 'Saldado' : isOverdue ? 'Vencido' : acc.status === 'Partial' ? 'Parcial' : 'Pendiente'}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                       <button onClick={() => { setEditingAccount(acc); onSetShowAccountModal?.(true); }} className="p-1 text-slate-300 hover:text-indigo-600"><Edit3 size={10}/></button>
                       <button onClick={() => onDeleteAccount(acc.id)} className="p-1 text-slate-300 hover:text-rose-500"><Trash2 size={10}/></button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className={`text-xs font-black uppercase tracking-tight truncate ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{acc.entityName}</h4>
                </div>
                {acc.contact && (
                  <span className={`text-[8px] font-black px-1 py-0.5 rounded border uppercase flex items-center gap-1 w-fit mb-1 ${darkMode ? 'bg-indigo-900/20 text-indigo-400 border-indigo-900/30' : 'text-indigo-500 bg-indigo-50 border-indigo-100'}`}>
                    <User size={8} /> {acc.contact}
                  </span>
                )}
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                   <Tag size={10} className="text-slate-200" /> {acc.concept}
                </p>
                
                <div className="space-y-1 mb-1.5">
                   <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest">
                      <span className="text-slate-400">Progreso</span>
                      <span className="text-indigo-600">${acc.paidAmount.toLocaleString()} / ${acc.totalAmount.toLocaleString()}</span>
                   </div>
                   <div className={`w-full h-1 rounded-full overflow-hidden border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                      <div className={`h-full transition-all duration-1000 ${type === 'CxC' ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${progress}%` }} />
                   </div>
                </div>
              </div>

              <div className={`pt-2 border-t flex items-center justify-between ${darkMode ? 'border-slate-700' : 'border-slate-50'}`}>
                 <div className="flex items-center gap-1">
                    <Clock size={10} className="text-slate-300" />
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Vence: {acc.dueDate}</span>
                 </div>
                 {acc.status !== 'Paid' && (
                    <button 
                      onClick={() => { setIsPaymentModalOpen(acc.id); setPaymentAmount(acc.totalAmount - acc.paidAmount); }}
                      className={`p-1 rounded-md transition-all shadow-sm ${darkMode ? 'bg-indigo-900/30 text-indigo-400 hover:bg-indigo-600 hover:text-white' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white'}`}
                    >
                        <DollarSign size={10} />
                    </button>
                 )}
              </div>
            </div>
          );
        })}

        <button 
          onClick={() => { setEditingAccount(null); setAccountForm({...accountForm, type}); onSetShowAccountModal?.(true); }}
          className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-2 transition-all group min-h-[100px] ${darkMode ? 'bg-[#131823]/50 border-slate-700 text-slate-500 hover:border-indigo-400 hover:text-indigo-400 hover:bg-[#131823]' : 'bg-slate-50/50 border-slate-200 text-slate-300 hover:border-indigo-300 hover:text-indigo-400 hover:bg-white'}`}
        >
          <div className={`p-1.5 rounded-full border-2 mb-1.5 transition-all ${darkMode ? 'border-slate-700 group-hover:border-indigo-500/30' : 'border-slate-100 group-hover:border-indigo-100'}`}>
            <Plus size={16} />
          </div>
          <p className="text-[8px] font-black uppercase tracking-widest">Nueva {type}</p>
        </button>
      </div>
    );
  };



  return (
    <div className="flex flex-col gap-6 h-full">
      <div className={`flex flex-col sm:flex-row items-center justify-between p-1.5 rounded-4xl border shrink-0 ${darkMode ? 'bg-[#131823]/50 border-slate-700' : 'bg-white/50 backdrop-blur-sm border-slate-200'}`}>
        <div className="flex gap-1">
          <button 
            onClick={() => setActiveTab('overview')} 
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'overview' ? `shadow-xl ${darkMode ? 'bg-[#131823] text-white' : 'bg-white ' + theme.text}` : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')}`}
          >
            <PieIcon size={14}/> Resumen
          </button>
          <button 
            onClick={() => setActiveTab('categories')} 
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'categories' ? `shadow-xl ${darkMode ? 'bg-[#131823] text-white' : 'bg-white ' + theme.text}` : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')}`}
          >
            <Tag size={14}/> Categorías
          </button>
          <button 
            onClick={() => setActiveTab('cxc')} 
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'cxc' ? `shadow-xl ${darkMode ? 'bg-[#131823] text-white' : 'bg-white ' + theme.text}` : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')}`}
          >
            <ArrowUpRight size={14}/> CxC
          </button>
          <button 
            onClick={() => setActiveTab('cxp')} 
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'cxp' ? `shadow-xl ${darkMode ? 'bg-[#131823] text-white' : 'bg-white ' + theme.text}` : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')}`}
          >
            <ArrowDownLeft size={14}/> CxP
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {activeTab === 'overview' && <Overview />}
        {activeTab === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {(['Ingreso', 'Gasto'] as const).map(type => (
                <div key={type} className={`p-8 rounded-[2.5rem] border shadow-sm flex flex-col ${darkMode ? 'bg-[#131823] border-slate-700' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${type === 'Ingreso' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {type === 'Ingreso' ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
                      </div>
                      <div>
                        <h3 className={`text-xl font-black tracking-tight uppercase ${type === 'Ingreso' ? (darkMode ? 'text-emerald-400' : 'text-emerald-600') : (darkMode ? 'text-rose-400' : 'text-rose-600')}`}>Categorías de {type}s</h3>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Nexus Taxonomy System</p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-8">
                    <div className="relative group">
                      <input 
                        value={type === 'Ingreso' ? newIncomeCat : newExpenseCat}
                        onChange={e => type === 'Ingreso' ? setNewIncomeCat(e.target.value) : setNewExpenseCat(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddCategory(type)}
                        placeholder={`Añadir nueva categoría de ${type.toLowerCase()}...`}
                        className={`w-full border-2 rounded-2xl pl-6 pr-16 py-5 text-sm font-bold outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400 focus:bg-white'}`}
                      />
                      <button 
                        onClick={() => handleAddCategory(type)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-900 text-white rounded-xl hover:bg-black transition-all shadow-lg"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto scrollbar-hide max-h-[400px] pr-2">
                    {(type === 'Ingreso' ? incomeCategories : expenseCategories).map(cat => (
                      <div key={cat} className={`flex items-center justify-between p-4 rounded-2xl border transition-all group ${darkMode ? 'bg-slate-900 border-slate-700 hover:bg-[#1e293b]' : 'bg-slate-50 border-slate-100 hover:border-indigo-200 hover:bg-white'}`}>
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-indigo-500" />
                          <span className={`text-xs font-black uppercase tracking-tight ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{cat}</span>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => startEditingCategory(cat, type)} className="p-2 text-slate-300 hover:text-indigo-500">
                            <Edit3 size={14} />
                          </button>
                          <button onClick={() => onDeleteCategory(cat, type)} className="p-2 text-slate-300 hover:text-rose-500">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
        )}
        {activeTab === 'cxc' && <AccountListView type="CxC" />}
        {activeTab === 'cxp' && <AccountListView type="CxP" />}
      </div>

      {showAccountModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-110 flex items-center justify-center p-4">
           <div className={`rounded-4xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}>
              <header className={`${accountForm.type === 'CxC' ? 'bg-emerald-600' : 'bg-rose-600'} px-5 py-4 text-white flex justify-between items-center shrink-0`}>
                 <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white/20 shadow-lg backdrop-blur-md">
                       <CreditCard size={18} />
                    </div>
                    <div>
                       <h3 className="text-lg font-black uppercase tracking-tighter">{editingAccount ? 'Editar Cuenta' : `Nueva Cuenta ${accountForm.type}`}</h3>
                       <p className="text-[8px] font-black uppercase tracking-widest opacity-60">Control de Créditos y Deudas</p>
                    </div>
                 </div>
                 <button onClick={() => { onSetShowAccountModal?.(false); setEditingAccount(null); }} className="p-1.5 hover:bg-white/10 rounded-full transition-all"><X size={18}/></button>
              </header>

              <div className="p-5 space-y-4 overflow-y-auto scrollbar-hide">
                 <div className="space-y-3">
                    <div className="space-y-1">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Entidad / Cliente / Proveedor</label>
                       <div className="relative">
                          <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                          <input 
                            autoFocus
                            placeholder="Nombre de la entidad..."
                            value={accountForm.entityName}
                            onChange={e => setAccountForm({...accountForm, entityName: e.target.value})}
                            className={`w-full border-2 rounded-xl pl-9 pr-4 py-2 text-xs font-black outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                          />
                       </div>
                    </div>

                    <div className="space-y-1">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Contacto Específico</label>
                       <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                          <input 
                            placeholder="Persona de contacto..."
                            value={accountForm.contact}
                            onChange={e => setAccountForm({...accountForm, contact: e.target.value})}
                            className={`w-full border-2 rounded-xl pl-9 pr-4 py-2 text-xs font-black outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                          />
                       </div>
                    </div>

                    <div className="space-y-1">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Concepto de la Cuenta</label>
                       <input 
                         placeholder="Ej: Factura #0012, Préstamo, etc..."
                         value={accountForm.concept}
                         onChange={e => setAccountForm({...accountForm, concept: e.target.value})}
                         className={`w-full border-2 rounded-xl px-4 py-2 text-xs font-bold outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 text-slate-600 focus:border-indigo-400'}`}
                       />
                    </div>

                    <div className="space-y-1">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoría</label>
                       <select 
                         value={accountForm.category}
                         onChange={e => setAccountForm({...accountForm, category: e.target.value})}
                         className={`w-full border-2 rounded-xl px-4 py-2 text-xs font-black outline-none transition-all appearance-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       >
                          {(accountForm.type === 'CxC' ? incomeCategories : expenseCategories).map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                       </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                       <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Monto Total ($)</label>
                          <div className="relative">
                             <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                             <input 
                               type="number"
                               value={accountForm.totalAmount || ''}
                               onChange={e => setAccountForm({...accountForm, totalAmount: parseFloat(e.target.value) || 0})}
                               className={`w-full border-2 rounded-xl pl-9 pr-4 py-2 text-xs font-black outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                             />
                          </div>
                       </div>
                       <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha Límite</label>
                          <input 
                            type="date"
                            value={accountForm.dueDate}
                            onChange={e => setAccountForm({...accountForm, dueDate: e.target.value})}
                            className={`w-full border-2 rounded-xl px-3 py-2 text-xs font-black outline-none transition-all shadow-inner ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                          />
                       </div>
                    </div>
                 </div>

                 <button 
                   onClick={handleSaveAccount}
                   disabled={!accountForm.entityName || accountForm.totalAmount <= 0}
                   className={`w-full py-3 ${accountForm.type === 'CxC' ? 'bg-emerald-600' : 'bg-rose-600'} text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg hover:brightness-110 active:scale-95 transition-all disabled:opacity-30`}
                 >
                    {editingAccount ? 'Actualizar Cuenta' : 'Confirmar Cuenta'}
                 </button>
              </div>
           </div>
        </div>
      )}

      {isPaymentModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-120 flex items-center justify-center p-4">
           <div className={`rounded-4xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}>
              <header className="bg-indigo-600 px-5 py-4 text-white flex justify-between items-center">
                 <h3 className="text-lg font-black uppercase tracking-tighter">Registrar Abono</h3>
                 <button onClick={() => setIsPaymentModalOpen(null)} className="p-1 hover:bg-white/10 rounded-full transition-all"><X size={20}/></button>
              </header>
              <div className="p-5 space-y-4">
                 <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Monto del Pago ($)</label>
                    <div className="relative">
                       <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                       <input 
                         autoFocus
                         type="number"
                         value={paymentAmount || ''}
                         onChange={e => setPaymentAmount(parseFloat(e.target.value) || 0)}
                         className={`w-full border-2 rounded-xl pl-11 pr-6 py-3 text-xl font-black outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       />
                    </div>
                 </div>
                 <button 
                   onClick={handleRegisterPayment}
                   className="w-full py-3 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-black transition-all"
                 >
                    Confirmar Abono
                 </button>
              </div>
           </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-100 flex items-center justify-center p-4">
           <div className={`rounded-4xl border-4 ${transForm.type === 'Ingreso' ? 'border-emerald-500' : 'border-rose-500'} w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col ${darkMode ? 'bg-[#131823]' : 'bg-white'}`}>
              <header className="bg-slate-900 px-5 py-4 text-white flex justify-between items-center shrink-0">
                 <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg ${transForm.type === 'Ingreso' ? 'bg-emerald-600' : 'bg-rose-600'} shadow-lg`}>
                       <Receipt size={16} />
                    </div>
                    <div>
                       <h3 className="text-sm font-black uppercase tracking-tighter leading-none">{editingRecord ? 'Editar Operación' : 'Registrar Operación'}</h3>
                       <p className="text-[7px] font-black uppercase tracking-widest opacity-50 mt-0.5">Nexus Ledger Core</p>
                    </div>
                 </div>
                 <button onClick={() => { onSetShowAddModal?.(false); setEditingRecord(null); }} className="p-1.5 hover:bg-white/10 rounded-full transition-all"><X size={18}/></button>
              </header>

              <div className="p-5 space-y-4 overflow-y-auto scrollbar-hide">
                 <div className={`flex p-1 rounded-xl ${darkMode ? 'bg-[#0b0e11]' : 'bg-slate-100'}`}>
                    <button 
                      onClick={() => setTransForm({...transForm, type: 'Gasto', category: expenseCategories[0] || ''})} 
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${transForm.type === 'Gasto' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                       Gasto
                    </button>
                    <button 
                      onClick={() => setTransForm({...transForm, type: 'Ingreso', category: incomeCategories[0] || ''})} 
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${transForm.type === 'Ingreso' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                       Ingreso
                    </button>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Monto ($)</label>
                    <div className="relative">
                       <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                       <input 
                         autoFocus
                         type="number"
                         value={transForm.amount || ''}
                         onChange={e => setTransForm({...transForm, amount: parseFloat(e.target.value) || 0})}
                         className={`w-full border-2 rounded-xl pl-9 pr-4 py-2 text-xl font-black outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       />
                    </div>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Concepto</label>
                    <input 
                      placeholder="Descripción..."
                      value={transForm.concept}
                      onChange={e => setTransForm({...transForm, concept: e.target.value})}
                      className={`w-full border-2 rounded-xl px-4 py-2 text-xs font-bold outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                    />
                 </div>

                 <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoría</label>
                    <select 
                      value={transForm.category}
                      onChange={e => setTransForm({...transForm, category: e.target.value})}
                      className={`w-full border-2 rounded-xl px-4 py-2 text-xs font-black outline-none transition-all appearance-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                    >
                       {(transForm.type === 'Ingreso' ? incomeCategories : expenseCategories).map(c => (
                         <option key={c} value={c}>{c}</option>
                       ))}
                    </select>
                 </div>

                 <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha</label>
                       <input 
                         type="date"
                         value={transForm.date}
                         onChange={e => setTransForm({...transForm, date: e.target.value})}
                         className={`w-full border-2 rounded-xl px-3 py-2 text-xs font-black outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Contacto (Opcional)</label>
                       <input 
                         placeholder="Asignar a..."
                         value={transForm.contact}
                         onChange={e => setTransForm({...transForm, contact: e.target.value})}
                         className={`w-full border-2 rounded-xl px-3 py-2 text-xs font-bold outline-none transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-indigo-400'}`}
                       />
                    </div>
                 </div>

                 <button 
                   onClick={handleSaveTransaction}
                   disabled={!transForm.concept || transForm.amount <= 0}
                   className={`w-full py-3 ${transForm.type === 'Ingreso' ? 'bg-emerald-600' : 'bg-rose-600'} text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg hover:brightness-110 active:scale-95 transition-all disabled:opacity-30`}
                 >
                    {editingRecord ? 'Guardar Cambios' : 'Registrar Operación'}
                 </button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};
