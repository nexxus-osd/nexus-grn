
import React, { useState } from 'react';
import { 
  Monitor, Sparkles, Layout, Globe, Search, Plus, 
  Trash2, Edit3, Settings, Rocket, Eye, Code, 
  ChevronRight, Loader2, Wand2, Info, CheckCircle2,
  Layers, Palette, Type, MousePointer2, Smartphone, FileJson, X,
  Image as ImageIcon, MessageSquare, Menu, Footprints, Heading,
  DollarSign, Users, Briefcase
} from 'lucide-react';
import { forgeWebsiteStructure } from '../services/geminiService';
import { WebsiteRecord } from '../types';

interface WebStudioModuleProps {
  theme: any;
  onSave: (site: Partial<WebsiteRecord>) => void;
  onDelete: (id: string) => void;
  websites: WebsiteRecord[];
  darkMode?: boolean;
}

export const WebStudioModule: React.FC<WebStudioModuleProps> = ({ theme, onSave, onDelete, websites, darkMode }) => {
  const [siteIdea, setSiteIdea] = useState('');
  const [isForging, setIsForging] = useState(false);
  const [forgeResult, setForgeResult] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [creationMode, setCreationMode] = useState<'ai' | 'manual'>('ai');

  const [newSectionType, setNewSectionType] = useState('');

  const initializeManualSite = () => {
    setForgeResult({
      siteName: 'Mi Sitio Web',
      seo: { metaTitle: 'Nuevo Sitio', metaDescription: 'Descripción del sitio', keywords: [] },
      theme: { primaryColor: '#0f172a', secondaryColor: '#ffffff', font: 'Sans-serif' },
      sections: []
    });
    setEditingSiteId(null);
  };

  const addManualSection = (type: string) => {
    if (!forgeResult) return;
    let newSection = {};
    if (type === 'Hero') newSection = { type: 'Hero', title: 'BIENVENIDO A TU SITIO', subtitle: 'Subtítulo atractivo para tus visitantes', bodyCopy: 'Descripción breve' };
    else if (type === 'Features') newSection = { type: 'Features', title: 'CARACTERÍSTICAS', subtitle: 'Lo que ofrecemos' };
    else if (type === 'Pricing') newSection = { type: 'Pricing', title: 'PLANES Y PRECIOS', subtitle: 'Elige el mejor para ti', bodyCopy: '' };
    else if (type === 'Testimonials') newSection = { type: 'Testimonials', title: 'TESTIMONIOS', subtitle: 'Lo que dicen nuestros clientes', bodyCopy: '' };
    else if (type === 'Content') newSection = { type: 'Content', title: 'SECCIÓN DE CONTENIDO', subtitle: '', bodyCopy: 'Escribe aquí tu contenido detallado...' };
    else if (type === 'Gallery') newSection = { type: 'Gallery', title: 'GALERÍA', subtitle: 'Nuestros trabajos', images: [] };
    else if (type === 'Contact') newSection = { type: 'Contact', title: 'CONTÁCTANOS', subtitle: 'Estamos aquí para ayudarte' };
    else if (type === 'Footer') newSection = { type: 'Footer', title: 'Nexus Inc.', subtitle: '© 2024 Todos los derechos reservados' };
    else newSection = { type: 'Content', title: 'Nueva Sección', subtitle: '...' };

    setForgeResult({ ...forgeResult, sections: [...forgeResult.sections, newSection] });
  };

  const handleForge = async () => {
    if (!siteIdea) return;
    setIsForging(true);
    setForgeResult(null);
    setEditingSiteId(null); // New forge means new site
    try {
      const result = await forgeWebsiteStructure(siteIdea);
      setForgeResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsForging(false);
    }
  };

  const handleLoadSite = (site: WebsiteRecord) => {
    setEditingSiteId(site.id);
    // Map WebsiteRecord back to forgeResult structure
    setForgeResult({
      siteName: site.name,
      seo: {
        metaTitle: site.name, 
        metaDescription: site.description || '',
        keywords: [] // You might want to store keywords in record if needed
      },
      theme: {
        primaryColor: site.theme?.primaryColor || '#000000',
        secondaryColor: site.theme?.secondaryColor || '#ffffff',
        font: site.theme?.fontFamily || 'Sans-serif'
      },
      sections: site.sections.map(s => ({ ...s.content, type: s.type }))
    });
  };

  const handleSave = () => {
    if (!forgeResult) return;
    setIsSaving(true);
    
    const newSite: Partial<WebsiteRecord> = {
       id: editingSiteId || undefined,
       name: forgeResult.siteName || 'New Site',
       status: 'Draft',
       description: forgeResult.seo?.metaDescription || '',
       theme: {
          primaryColor: forgeResult.theme?.primaryColor || '#000000',
          secondaryColor: forgeResult.theme?.secondaryColor || '#ffffff',
          fontFamily: forgeResult.theme?.font || 'Sans-serif'
       },
       sections: forgeResult.sections?.map((s: any) => ({
          id: crypto.randomUUID(),
          type: s.type,
          content: s
       })) || []
    };

    onSave(newSite);
    setTimeout(() => setIsSaving(false), 1000); 
  };

  const addSection = (index: number) => {
    if (!forgeResult) return;
    const newSection = { type: 'Content', title: 'Nueva Sección', subtitle: 'Subtítulo', bodyCopy: 'Contenido de la nueva sección...' };
    const newSections = [...forgeResult.sections];
    newSections.splice(index + 1, 0, newSection); 
    setForgeResult({ ...forgeResult, sections: newSections });
  };

  const deleteSection = (index: number) => {
    if (!forgeResult) return;
    const newSections = forgeResult.sections.filter((_: any, i: number) => i !== index);
    setForgeResult({ ...forgeResult, sections: newSections });
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    if (!forgeResult) return;
    const newSections = [...forgeResult.sections];
    if (direction === 'up' && index > 0) {
      [newSections[index], newSections[index - 1]] = [newSections[index - 1], newSections[index]];
    } else if (direction === 'down' && index < newSections.length - 1) {
      [newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]];
    }
    setForgeResult({ ...forgeResult, sections: newSections });
  };

  const updateSectionContent = (index: number, field: string, value: string) => {
    if (!forgeResult) return;
    const newSections = [...forgeResult.sections];
    newSections[index] = { ...newSections[index], [field]: value };
    setForgeResult({ ...forgeResult, sections: newSections });
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700 relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
        
        {/* Sidebar: Site Library & Inputs */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-full overflow-hidden">
          <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} p-8 rounded-[3rem] border flex flex-col gap-6 shrink-0`}>
            <div>
              <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tight flex items-center gap-2 uppercase`}>
                <Wand2 size={20} className={theme.text} /> Website Builder
              </h3>
              <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-black uppercase tracking-widest mt-1`}>Create & Forge</p>
            </div>

            <div className={`flex bg-slate-100/50 p-1 rounded-xl ${darkMode ? 'bg-slate-900/50' : ''}`}>
               <button onClick={() => setCreationMode('ai')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${creationMode === 'ai' ? 'bg-white shadow-md text-cyan-600' : 'text-slate-400 hover:text-slate-600'}`}>IA Forge</button>
               <button onClick={() => { setCreationMode('manual'); if(!forgeResult && !editingSiteId) initializeManualSite(); }} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${creationMode === 'manual' ? 'bg-white shadow-md text-cyan-600' : 'text-slate-400 hover:text-slate-600'}`}>Manual</button>
            </div>
            
            {creationMode === 'ai' ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                <textarea 
                  value={siteIdea}
                  onChange={e => setSiteIdea(e.target.value)}
                  placeholder="Describe tu visión... Ej: Landing page para una agencia de marketing minimalista con secciones de testimonios y precios."
                  className={`w-full h-32 ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-200 focus:bg-slate-950' : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white'} border-2 rounded-4xl p-6 text-sm font-medium outline-none focus:border-cyan-400 transition-all resize-none shadow-inner placeholder:text-slate-400`}
                />
                <button 
                  onClick={handleForge}
                  disabled={!siteIdea || isForging}
                  className={`w-full py-5 ${theme.primary} text-white rounded-4xl font-black text-xs uppercase tracking-widest shadow-2xl hover:brightness-110 flex items-center justify-center gap-3 disabled:opacity-30 transition-all ${isForging ? 'animate-pulse' : ''}`}
                >
                  {isForging ? <Loader2 className="animate-spin" size={18} /> : <><Sparkles size={18} /> Forjar Sitio Web</>}
                </button>
              </div>
            ) : (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 h-full overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">
                  <div className="space-y-3">
                     <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Componentes</p>
                     <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => addManualSection('Hero')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <Layout size={20} /> <span className="text-[9px] font-black uppercase">Portada</span>
                        </button>
                        <button onClick={() => addManualSection('Features')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <CheckCircle2 size={20} /> <span className="text-[9px] font-black uppercase">Features</span>
                        </button>
                        <button onClick={() => addManualSection('Pricing')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <DollarSign size={20} /> <span className="text-[9px] font-black uppercase">Precios</span>
                        </button>
                        <button onClick={() => addManualSection('Testimonials')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <Users size={20} /> <span className="text-[9px] font-black uppercase">Testimonios</span>
                        </button>
                        <button onClick={() => addManualSection('Content')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <Type size={20} /> <span className="text-[9px] font-black uppercase">Texto</span>
                        </button>
                        <button onClick={() => addManualSection('Gallery')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <ImageIcon size={20} /> <span className="text-[9px] font-black uppercase">Galería</span>
                        </button>
                        <button onClick={() => addManualSection('Contact')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <MessageSquare size={20} /> <span className="text-[9px] font-black uppercase">Contacto</span>
                        </button>
                        <button onClick={() => addManualSection('Footer')} className={`p-4 rounded-2xl border flex flex-col items-center gap-2 hover:border-cyan-400 hover:shadow-lg transition-all ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                           <Footprints size={20} /> <span className="text-[9px] font-black uppercase">Footer</span>
                        </button>
                     </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-dashed border-slate-200">
                     <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Estilos Globales</p>
                     
                     <div className="space-y-2">
                        <label className="text-[9px] font-bold uppercase text-slate-500">Color Primario</label>
                        <div className="flex gap-2 items-center">
                           <input type="color" value={forgeResult?.theme?.primaryColor || '#000000'} onChange={(e) => setForgeResult({...forgeResult, theme: {...forgeResult.theme, primaryColor: e.target.value}})} className="w-8 h-8 rounded-full cursor-pointer border-none" />
                           <span className="text-[10px] font-mono opacity-50">{forgeResult?.theme?.primaryColor}</span>
                        </div>
                     </div>

                     <div className="space-y-2">
                        <label className="text-[9px] font-bold uppercase text-slate-500">Tipografía</label>
                        <select 
                           value={forgeResult?.theme?.fontFamily || 'Sans-serif'} 
                           onChange={(e) => setForgeResult({...forgeResult, theme: {...forgeResult.theme, fontFamily: e.target.value}})}
                           className={`w-full p-2 text-xs rounded-xl border outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                        >
                           <option value="Sans-serif">Sans Serif (Modern)</option>
                           <option value="Serif">Serif (Classic)</option>
                           <option value="Monospace">Monospace (Tech)</option>
                        </select>
                     </div>
                  </div>
               </div>
            )}
          </div>

          <div className={`flex-1 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-[3rem] border p-8 overflow-hidden flex flex-col`}>
            <h4 className={`text-[10px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-6 flex items-center gap-2`}>
              <Layers size={14} /> Mis Sitios Web
            </h4>
            <div className="space-y-3 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 flex-1">
              {websites.length > 0 ? websites.map(site => (
                <div 
                  key={site.id} 
                  onClick={() => handleLoadSite(site)}
                  className={`p-4 ${darkMode ? 'bg-slate-900/50 border-slate-700 hover:bg-slate-900' : 'bg-slate-50 border-slate-100 hover:bg-white shadow-sm'} border rounded-2xl group hover:border-cyan-400 transition-all cursor-pointer ${editingSiteId === site.id ? 'border-cyan-400 ring-1 ring-cyan-400' : ''}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h5 className={`text-xs font-black ${darkMode ? 'text-white' : 'text-slate-900'} truncate uppercase`}>{site.name}</h5>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={(e) => { e.stopPropagation(); handleLoadSite(site); }} className={`p-1.5 ${darkMode ? 'text-slate-500 hover:text-cyan-400 hover:bg-slate-800' : 'text-slate-400 hover:text-cyan-600 hover:bg-white'} rounded-lg`}><Edit3 size={12}/></button>
                      <button onClick={(e) => { e.stopPropagation(); onDelete(site.id); }} className={`p-1.5 ${darkMode ? 'text-slate-500 hover:text-rose-500 hover:bg-slate-800' : 'text-slate-400 hover:text-rose-600 hover:bg-white'} rounded-lg`}><Trash2 size={12}/></button>
                    </div>
                  </div>
                  <p className={`text-[9px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold uppercase tracking-widest`}>{site.status} • {site.createdAt}</p>
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 opacity-50">
                  <Globe size={48} className="opacity-20" />
                  <p className="text-[9px] font-black uppercase tracking-widest">No hay sitios forjados</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Canvas: Preview & Structure */}
        <div className={`lg:col-span-8 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} rounded-[3rem] border overflow-hidden flex flex-col h-full relative`}>
           <header className={`p-8 border-b ${darkMode ? 'border-slate-700 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'} flex items-center justify-between`}>
              <div className="flex items-center gap-4">
                 <div className={`p-3 rounded-2xl ${theme.bg} ${theme.text}`}>
                    <Monitor size={24} />
                 </div>
                 <div>
                    <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tight uppercase`}>
                       {forgeResult?.siteName || 'Canvas de Diseño'}
                    </h3>
                    <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-black uppercase tracking-widest`}>Visualización en Tiempo Real • {isEditMode ? 'MODO EDICIÓN' : 'VISTA PREVIA'}</p>
                 </div>
              </div>
              <div className="flex items-center gap-4">
                 <div className={`p-1 rounded-xl flex gap-1 border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <button onClick={() => setViewMode('desktop')} className={`p-2 rounded-lg transition-all ${viewMode === 'desktop' ? (darkMode ? 'bg-slate-700 text-cyan-400 shadow-sm' : 'bg-slate-100 text-cyan-600') : 'text-slate-500'}`}><Monitor size={16}/></button>
                    <button onClick={() => setViewMode('mobile')} className={`p-2 rounded-lg transition-all ${viewMode === 'mobile' ? (darkMode ? 'bg-slate-700 text-cyan-400 shadow-sm' : 'bg-slate-100 text-cyan-600') : 'text-slate-500'}`}><Smartphone size={16}/></button>
                 </div>
                 
                 {forgeResult && (
                    <button 
                       onClick={() => { if(window.confirm('¿Reiniciar diseño? Se perderán los cambios no guardados.')) { setForgeResult(null); setEditingSiteId(null); } }}
                       className={`p-2.5 ${darkMode ? 'bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-900' : 'bg-slate-100 text-slate-400 hover:text-rose-500 hover:bg-white border border-transparent hover:border-rose-100'} rounded-xl transition-all`}
                       title="Reiniciar / Limpiar"
                    >
                       <Trash2 size={16} />
                    </button>
                 )}

                 <button 
                    onClick={handleSave} 
                    disabled={!forgeResult || isSaving}
                    className={`px-6 py-2.5 ${darkMode ? 'bg-slate-950 text-white shadow-lg shadow-black/20' : 'bg-slate-900 text-white shadow-lg shadow-slate-200'} rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all active:scale-95 disabled:opacity-50`}
                 >
                    {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Rocket size={14} />} 
                    {editingSiteId ? 'Actualizar' : 'Publicar'}
                 </button>
              </div>
           </header>
           
           <div className={`flex-1 ${darkMode ? 'bg-slate-950/50' : 'bg-slate-100/50'} p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600`}>
              {forgeResult ? (
                <div className={`mx-auto bg-white shadow-2xl rounded-2xl border border-slate-200 overflow-hidden transition-all duration-700 animate-in zoom-in-95 ${viewMode === 'mobile' ? 'max-w-[375px]' : 'w-full'}`}>
                   {/* SIMULATED WEBSITE PREVIEW */}
                   <div className="p-10 space-y-20">
                      {forgeResult.sections?.map((section: any, idx: number) => (
                        <div key={idx} className={`group relative ${isEditMode ? 'hover:ring-2 hover:ring-cyan-300 rounded-lg p-2 transition-all' : ''}`}>
                           <div className="absolute -left-12 top-0 opacity-0 group-hover:opacity-100 transition-all flex flex-col gap-2 z-20">
                              <button onClick={() => addSection(idx)} className="p-2 bg-white shadow-lg rounded-full text-cyan-500 border border-cyan-100 hover:scale-110" title="Añadir Sección"><Plus size={14}/></button>
                              <button onClick={() => deleteSection(idx)} className="p-2 bg-white shadow-lg rounded-full text-rose-500 border border-rose-100 hover:scale-110" title="Eliminar Sección"><Trash2 size={14}/></button>
                              <div className="flex flex-col gap-1">
                                <button onClick={() => moveSection(idx, 'up')} disabled={idx === 0} className="p-1.5 bg-white shadow-md rounded-full text-slate-400 border border-slate-100 hover:text-cyan-500 disabled:opacity-30"><ChevronRight size={12} className="-rotate-90"/></button>
                                <button onClick={() => moveSection(idx, 'down')} disabled={idx === forgeResult.sections.length - 1} className="p-1.5 bg-white shadow-md rounded-full text-slate-400 border border-slate-100 hover:text-cyan-500 disabled:opacity-30"><ChevronRight size={12} className="rotate-90"/></button>
                              </div>
                           </div>

                           {section.type === 'Hero' && (
                             <div className="text-center space-y-6">
                                <h1 
                                  contentEditable={isEditMode}
                                  suppressContentEditableWarning
                                  onBlur={e => updateSectionContent(idx, 'title', e.currentTarget.textContent || '')}
                                  className={`text-5xl font-black text-slate-900 leading-tight uppercase tracking-tighter ${isEditMode ? 'outline-dashed outline-1 outline-cyan-300' : ''}`} 
                                  style={{ color: forgeResult.theme?.primaryColor }}
                                >
                                  {section.title}
                                </h1>
                                <p 
                                  contentEditable={isEditMode}
                                  suppressContentEditableWarning
                                  onBlur={e => updateSectionContent(idx, 'subtitle', e.currentTarget.textContent || '')}
                                  className={`text-xl text-slate-500 font-medium max-w-2xl mx-auto ${isEditMode ? 'outline-dashed outline-1 outline-cyan-300' : ''}`}
                                >
                                  {section.subtitle}
                                </p>
                                <div className="flex justify-center gap-4 pt-4">
                                   <button className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest">Comenzar Ahora</button>
                                   <button className="px-8 py-4 border-2 border-slate-100 text-slate-800 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all">Saber Más</button>
                                </div>
                             </div>
                           )}

                           {section.type === 'Features' && (
                             <div className="space-y-12">
                                <div className="text-center">
                                   <h2 
                                      contentEditable={isEditMode}
                                      suppressContentEditableWarning
                                      onBlur={e => updateSectionContent(idx, 'title', e.currentTarget.textContent || '')}
                                      className={`text-3xl font-black text-slate-800 uppercase tracking-tight ${isEditMode ? 'outline-dashed outline-1 outline-cyan-300' : ''}`}
                                   >
                                      {section.title}
                                   </h2>
                                   <p 
                                      contentEditable={isEditMode}
                                      suppressContentEditableWarning
                                      onBlur={e => updateSectionContent(idx, 'subtitle', e.currentTarget.textContent || '')}
                                      className={`text-slate-400 font-bold text-[10px] uppercase tracking-[0.3em] mt-2 ${isEditMode ? 'outline-dashed outline-1 outline-cyan-300' : ''}`}
                                   >
                                      {section.subtitle}
                                   </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                   {Array.from({length: 3}).map((_, i) => (
                                      <div key={i} className="p-8 bg-slate-50 rounded-4xl border border-slate-100 hover:border-cyan-200 hover:bg-white transition-all shadow-sm">
                                         <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-600 flex items-center justify-center mb-6"><CheckCircle2 size={24}/></div>
                                         <h4 className="text-sm font-black text-slate-800 uppercase mb-2">Característica {i+1}</h4>
                                         <p className="text-xs text-slate-500 font-medium leading-relaxed">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam id facilisis orci.</p>
                                      </div>
                                   ))}
                                </div>
                             </div>
                           )}


                           {section.type === 'Gallery' && (
                              <div className="space-y-8">
                                <h3 className="text-2xl font-black text-center uppercase">{section.title}</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                   {[1,2,3,4,5,6].map((i) => (
                                     <div key={i} className="aspect-square bg-slate-100 rounded-xl animate-pulse"></div>
                                   ))}
                                </div>
                              </div>
                           )}

                           {section.type === 'Pricing' && (
                              <div className="space-y-12">
                                <div className="text-center">
                                   <h2 className="text-3xl font-black uppercase">{section.title}</h2>
                                   <p className="text-slate-400 mt-2 uppercase tracking-widest text-xs">{section.subtitle}</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                   {['Basic', 'Pro', 'Enterprise'].map((plan, i) => (
                                      <div key={i} className={`p-8 rounded-3xl border flex flex-col gap-4 ${i===1 ? 'bg-slate-900 text-white shadow-xl scale-105' : 'bg-white text-slate-800'}`}>
                                         <h4 className="font-bold uppercase text-sm">{plan}</h4>
                                         <div className="text-3xl font-black">$29<span className="text-xs font-medium opacity-50">/mo</span></div>
                                         <ul className="space-y-2 text-xs opacity-80 mb-4 flex-1">
                                            <li>• Feature One</li>
                                            <li>• Feature Two</li>
                                            <li>• Feature Three</li>
                                         </ul>
                                         <button className={`w-full py-3 rounded-xl font-black text-[10px] uppercase tracking-widest ${i===1 ? 'bg-white text-slate-900' : 'bg-slate-100 text-slate-800'}`}>Choose</button>
                                      </div>
                                   ))}
                                </div>
                              </div>
                           )}

                           {section.type === 'Testimonials' && (
                              <div className="space-y-12 py-10 bg-slate-50/50 rounded-3xl -mx-4 px-8">
                                <h3 className="text-2xl font-black text-center uppercase">{section.title}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                   {[1, 2].map((i) => (
                                      <div key={i} className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                                         <div className="flex gap-1 mb-4 text-amber-400"><Sparkles size={12} fill="currentColor"/><Sparkles size={12} fill="currentColor"/><Sparkles size={12} fill="currentColor"/><Sparkles size={12} fill="currentColor"/><Sparkles size={12} fill="currentColor"/></div>
                                         <p className="text-xs text-slate-600 italic leading-relaxed mb-4">"Increíble servicio y atención al detalle. Definitivamente volveremos a trabajar con ellos."</p>
                                         <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-200"></div>
                                            <div>
                                               <p className="text-[10px] font-black uppercase text-slate-900">Cliente {i}</p>
                                               <p className="text-[8px] font-medium text-slate-400 uppercase">CEO, Tech Corp</p>
                                            </div>
                                         </div>
                                      </div>
                                   ))}
                                </div>
                              </div>
                           )}

                           {section.type === 'Contact' && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                                 <div>
                                    <h2 className="text-3xl font-black uppercase mb-4">{section.title}</h2>
                                    <p className="text-slate-500 mb-8">{section.subtitle}</p>
                                    <div className="space-y-4">
                                       <div className="flex items-center gap-4 text-sm font-medium"><MessageSquare size={16}/> contact@example.com</div>
                                       <div className="flex items-center gap-4 text-sm font-medium"><Smartphone size={16}/> +1 (555) 000-0000</div>
                                    </div>
                                 </div>
                                 <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                                    <input placeholder="Name" className="w-full p-3 bg-white rounded-xl border border-slate-200 text-sm outline-none focus:border-cyan-400" />
                                    <input placeholder="Email" className="w-full p-3 bg-white rounded-xl border border-slate-200 text-sm outline-none focus:border-cyan-400" />
                                    <textarea placeholder="Message" className="w-full p-3 bg-white rounded-xl border border-slate-200 text-sm outline-none focus:border-cyan-400 h-24 resize-none" />
                                    <button className="w-full py-3 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest">Enviar Mensaje</button>
                                 </div>
                              </div>
                           )}

                           {section.type === 'Footer' && (
                              <div className="bg-slate-900 text-white -mx-10 -mb-10 p-10 mt-10 text-center">
                                 <h4 className="font-black uppercase tracking-widest mb-4">{section.title}</h4>
                                 <p className="text-xs text-slate-500">{section.subtitle}</p>
                              </div>
                           )}

                           {section.type !== 'Hero' && section.type !== 'Features' && section.type !== 'Gallery' && section.type !== 'Pricing' && section.type !== 'Testimonials' && section.type !== 'Contact' && section.type !== 'Footer' && (
                             <div className="py-10 border-t border-slate-100">
                                <h3 
                                  contentEditable={isEditMode}
                                  suppressContentEditableWarning
                                  onBlur={e => updateSectionContent(idx, 'title', e.currentTarget.textContent || '')}
                                  className={`text-xl font-black text-slate-800 uppercase ${isEditMode ? 'outline-dashed outline-1 outline-cyan-300' : ''}`}
                                >
                                  {section.title}
                                </h3>
                                <p 
                                  contentEditable={isEditMode}
                                  suppressContentEditableWarning
                                  onBlur={e => updateSectionContent(idx, 'bodyCopy', e.currentTarget.textContent || '')}
                                  className={`text-slate-500 mt-4 leading-relaxed ${isEditMode ? 'outline-dashed outline-1 outline-cyan-300' : ''}`}
                                >
                                  {section.bodyCopy || section.subtitle}
                                </p>
                             </div>
                           )}
                        </div>
                      ))}
                   </div>

                   {/* SEO & THEME INFO DRAWER (SIMULATED) */}
                   <div className="bg-slate-900 p-8 text-white mt-20">
                      <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
                         <div className="flex items-center gap-3">
                            <Palette size={20} className="text-cyan-400" />
                            <h4 className="text-[10px] font-black uppercase tracking-widest">Design System</h4>
                         </div>
                         <div className="flex gap-2">
                            {Object.values(forgeResult.theme || {}).filter(v => typeof v === 'string' && v.startsWith('#')).map((color: any, i) => (
                               <div key={i} className="w-6 h-6 rounded-full border border-white/20" style={{ backgroundColor: color }} />
                            ))}
                         </div>
                      </div>
                      <div className="grid grid-cols-2 gap-8 opacity-60">
                         <div>
                            <p className="text-[8px] font-black uppercase tracking-widest mb-2 text-cyan-400">SEO Meta Title</p>
                            <p className="text-[10px] font-bold">{forgeResult.seo?.metaTitle}</p>
                         </div>
                         <div>
                            <p className="text-[8px] font-black uppercase tracking-widest mb-2 text-cyan-400">Target Keywords</p>
                            <div className="flex flex-wrap gap-2">
                               {forgeResult.seo?.keywords?.map((k: string, i: number) => (
                                 <span key={i} className="px-1.5 py-0.5 bg-white/10 rounded text-[8px] font-black">{k}</span>
                               ))}
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
              ) : isForging ? (
                <div className="h-full flex flex-col items-center justify-center gap-8 animate-in fade-in duration-500">
                   <div className="relative">
                      <Loader2 size={100} className="text-cyan-600 animate-spin opacity-20" />
                      <Sparkles size={40} className="text-cyan-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                   </div>
                   <div className="text-center space-y-3">
                      <p className="text-lg font-black text-white uppercase tracking-tighter">Esculpiendo arquitectura web...</p>
                      <div className="flex gap-2 justify-center">
                         <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.3s]" />
                         <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]" />
                         <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                      </div>
                   </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-6 opacity-60">
                   <div className="w-40 h-40 rounded-full border-4 border-dashed border-slate-100 flex items-center justify-center">
                      <Monitor size={64} className="opacity-10" />
                   </div>
                   <div className="text-center space-y-2">
                      <p className="text-xs font-black uppercase tracking-widest text-slate-400">Canvas Vacío</p>
                      <p className="text-[10px] font-medium max-w-[250px] leading-relaxed">Usa el forjador de la izquierda para generar una estructura inteligente.</p>
                   </div>
                </div>
              )}
           </div>
           {/* Quick Actions Footer */}
           <footer className={`p-6 ${darkMode ? 'bg-slate-900 border-t-slate-700' : 'bg-white border-t-slate-100'} border-t flex justify-center gap-4 shrink-0`}>
              <button 
                onClick={() => setShowJsonModal(true)}
                disabled={!forgeResult}
                className={`flex items-center gap-2 px-6 py-3 ${darkMode ? 'bg-slate-800 text-slate-500 hover:text-slate-300' : 'bg-slate-50 text-slate-400 hover:text-slate-600 shadow-sm'} rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50`}
              >
                 <Code size={14}/> Inspeccionar JSON
              </button>
              <button 
                 onClick={() => setIsEditMode(!isEditMode)}
                 disabled={!forgeResult}
                 className={`flex items-center gap-2 px-6 py-3 ${isEditMode ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-200' : (darkMode ? 'bg-slate-800 text-slate-500 hover:text-slate-300' : 'bg-slate-50 text-slate-400 hover:text-slate-600 shadow-sm')} rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50`}
              >
                 <MousePointer2 size={14}/> {isEditMode ? 'Terminar Edición' : 'Modo Edición'}
              </button>
           </footer>
        </div>
      </div>

      {/* JSON Modal */}
      {showJsonModal && forgeResult && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-8 animate-in fade-in duration-200">
           <div className={`w-full max-w-4xl h-[80vh] ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} rounded-3xl border shadow-2xl overflow-hidden flex flex-col`}>
              <header className={`p-6 border-b ${darkMode ? 'border-slate-800' : 'border-slate-100'} flex justify-between items-center`}>
                 <h3 className="flex items-center gap-3 text-lg font-black uppercase tracking-tight">
                    <FileJson size={24} className="text-cyan-500" /> Estructura JSON
                 </h3>
                 <button onClick={() => setShowJsonModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all"><X size={20} className={darkMode ? "text-slate-400" : "text-slate-500"} /></button>
              </header>
              <div className="flex-1 overflow-auto p-0 bg-[#1e1e1e]">
                 <pre className="text-xs font-mono text-emerald-400 p-8 leading-relaxed">
                    {JSON.stringify(forgeResult, null, 2)}
                 </pre>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
