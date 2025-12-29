
import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Save, Image as ImageIcon, Sparkles, Plus, Trash2, 
  ChevronRight, BookOpen, Layers, FileText, Wand2, Loader2,
  Layout, AlignLeft, ListOrdered, Upload, Type, PenLine, Target, Palette, Users as UsersGroup, CheckCircle2, Heart,
  ArrowRight, AlertCircle, Bold, Italic, Underline, AlignCenter, AlignJustify, Quote, List, Type as TypeIcon, ShieldCheck, LogOut
} from 'lucide-react';
import { Project, ProjectType } from '../types';
import { aiService } from '../services/aiBackend';

interface Chapter {
  title: string;
  content: string;
}

interface CreativeStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any, isDraft: boolean) => void;
  initialData: any;
  theme: any;
  apiKey: string;
  darkMode?: boolean;
}

export const CreativeStudioModal: React.FC<CreativeStudioModalProps> = ({
  isOpen, onClose, onSave, initialData, theme, apiKey, darkMode
}) => {
  if (!isOpen) return null;

  const [activeSection, setActiveSection] = useState('identity');
  const [identityTab, setIdentityTab] = useState('title');
  const [formData, setFormData] = useState(initialData);
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [contentView, setContentView] = useState('introduction');
  const [toggledSections, setToggledSections] = useState<Record<string, boolean>>({ structure: true, content: true });

  const toggleSection = (id: string, force?: boolean) => {
    setToggledSections(prev => ({ ...prev, [id]: force !== undefined ? force : !prev[id] }));
  };
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // insertFormat removed in favor of RichTextEditor component


  const isIllustratedBook = formData.type === ProjectType.ILLUSTRATED_BOOK;
  const isColoringBook = formData.type === ProjectType.COLORING_BOOK;

  const isStorybook = formData.type === ProjectType.STORYBOOK;
  const isManual = formData.type === ProjectType.MANUAL;
  const isGame = formData.type === ProjectType.GAME;
  const isDigitalHealing = formData.type === ProjectType.DIGITAL_HEALING_GAME;

  const getSections = () => {
    if (isDigitalHealing) {
      return [
        { id: 'healing_identity', label: 'Propósito de Sanación', icon: Heart },
        { id: 'healing_mechanics', label: 'Mecánicas Terapéuticas', icon: Sparkles },
        { id: 'healing_immersion', label: 'Inmersión Audiovisual', icon: ImageIcon },
        { id: 'healing_flow', label: 'Flujo Interactivo', icon: Layers },
        { id: 'healing_impact', label: 'Impacto y Feedback', icon: CheckCircle2 },
        { id: 'export', label: 'Exportar', icon: Upload }
      ];
    }
    if (isGame) {
      return [
        { id: 'game_identity', label: 'Propósito y Público', icon: Target },
        { id: 'game_concept', label: 'Diseño Conceptual', icon: Sparkles },
        { id: 'game_content', label: 'Contenido y Mecánicas', icon: Layers },
        { id: 'game_prototype', label: 'Prototipado y Pruebas', icon: CheckCircle2 },
        { id: 'game_production', label: 'Producción Final', icon: Palette },
        { id: 'export', label: 'Exportar', icon: Upload }
      ];
    }
    if (isManual) {
       return [
         { id: 'manual_identity', label: 'Propósito y Audiencia', icon: Target },
         { id: 'manual_content', label: 'Investigación y Contenido', icon: BookOpen },
         { id: 'manual_structure', label: 'Estructura y Secuencia', icon: ListOrdered },
         { id: 'manual_writing', label: 'Redacción y Estilo', icon: PenLine },
         { id: 'manual_design', label: 'Diseño y Formato', icon: Layout },
         { id: 'manual_review', label: 'Revisión y Publicación', icon: CheckCircle2 },
         { id: 'export', label: 'Exportar', icon: Upload }
       ];
    }
    if (isStorybook) {
       return [
         { id: 'story_identity', label: 'Propósito y Audiencia', icon: Target },
         { id: 'story_plot', label: 'Trama y Texto', icon: FileText },
         { id: 'story_characters', label: 'Personajes y Escenarios', icon: UsersGroup },
         { id: 'story_visuals', label: 'Ilustraciones', icon: Palette },
         { id: 'story_layout', label: 'Maquetación', icon: Layout },
         { id: 'story_review', label: 'Revisión y Producción', icon: CheckCircle2 },
         { id: 'export', label: 'Exportar', icon: Upload }
       ];
    }
    if (isIllustratedBook) {
      return [
        { id: 'identity', label: 'Propósito y Mensaje', icon: Target },
        { id: 'narrative', label: 'Narrativa', icon: FileText },
        { id: 'visuals', label: 'Estilo Visual', icon: Palette },
        { id: 'structure', label: 'Estructura', icon: Layout },
        { id: 'distribution', label: 'Distribución', icon: BookOpen },
        { id: 'export', label: 'Exportar', icon: Upload }
      ];
    }
    if (isColoringBook) {
      return [
        { id: 'identity', label: 'Propósito y Público', icon: Target },
        { id: 'design', label: 'Temas y Arte', icon: Palette },
        { id: 'structure', label: 'Estructura', icon: Layout },
        { id: 'distribution', label: 'Pub. y Distribución', icon: BookOpen },
        { id: 'export', label: 'Exportar', icon: Upload }
      ];
    }
    return [
      { id: 'identity', label: 'Identidad', icon: Layout },
      { id: 'technical', label: 'Ficha Técnica', icon: FileText },
      { id: 'structure', label: 'Estructura', icon: Layers },
      { id: 'media', label: 'Medios', icon: ImageIcon },
      { id: 'extras', label: 'Extras', icon: Sparkles },
      { id: 'export', label: 'Exportar', icon: Upload }
    ];
  };

  const SECTIONS_LIST = getSections();

  // Reset active section if switching types/modes, or default to first
  useEffect(() => {
     if (!SECTIONS_LIST.find(s => s.id === activeSection)) {
        setActiveSection(SECTIONS_LIST[0].id);
     }
  }, [formData.type]);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleChapterChange = (index: number, field: keyof Chapter, value: string) => {
    const newChapters = [...(formData.chapters || [])];
    newChapters[index] = { ...newChapters[index], [field]: value };
    handleChange('chapters', newChapters);
  };

  const addChapter = () => {
    handleChange('chapters', [...(formData.chapters || []), { title: `Capítulo ${(formData.chapters?.length || 0) + 1}`, content: '' }]);
  };

  const removeChapter = (index: number) => {
    const newChapters = [...(formData.chapters || [])];
    newChapters.splice(index, 1);
    handleChange('chapters', newChapters);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleChange(field, reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const RichTextEditor = ({ value, onChange, className, placeholder, isGeneratingAI, onGenerateAI, darkMode }: any) => {
    const editorRef = useRef<HTMLDivElement>(null);

      useEffect(() => {
         // Only update content from props if not focused to avoid cursor jumping,
         // OR if the content is completely different (likely AI update).
         // Use contains(...) to detect focus when the selection is inside child text nodes.
         if (editorRef.current) {
            const currentContent = editorRef.current.innerHTML;
            const isFocused = editorRef.current.contains(document.activeElement);
            if (value !== currentContent && !isFocused) {
                // replace content only when editor is not focused to avoid overlapping edits
                editorRef.current.innerHTML = value || '';
            }
         }
      }, [value]);

      const debounceRef = useRef<number | null>(null);
      const pendingChange = useRef<string | null>(null);

      const flushChange = () => {
         if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
            debounceRef.current = null;
         }
         const html = editorRef.current ? editorRef.current.innerHTML : '';
         pendingChange.current = null;
         onChange(html);
      };

      const scheduleChange = (val?: string) => {
         if (debounceRef.current) window.clearTimeout(debounceRef.current);
         pendingChange.current = val ?? (editorRef.current ? editorRef.current.innerHTML : '');
         // wait 400ms of inactivity before propagating to parent to avoid re-render caret issues
         debounceRef.current = window.setTimeout(() => {
            debounceRef.current = null;
            if (editorRef.current) onChange(editorRef.current.innerHTML);
            pendingChange.current = null;
         }, 400);
      };

      const exec = (command: string, val: string | null = null) => {
         document.execCommand(command, false, val as any);
         if (editorRef.current) {
            editorRef.current.focus();
            // schedule change to propagate after command effect
            requestAnimationFrame(() => scheduleChange());
         }
      };

      const composingRef = useRef(false);

      const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
         if (composingRef.current) return; // don't update while IME composition is in progress
         const newHtml = e.currentTarget.innerHTML;
         if (newHtml !== value) {
            // schedule change with debounce to avoid parent re-render caret loss
            requestAnimationFrame(() => scheduleChange(newHtml));
         }
      };

      const handleCompositionStart = () => { composingRef.current = true; };
      const handleCompositionEnd = (e: React.CompositionEvent<HTMLDivElement>) => {
        composingRef.current = false;
        // commit composition result immediately
        requestAnimationFrame(() => flushChange());
      };

      const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
         e.preventDefault();
         const html = e.clipboardData.getData('text/html');
         const text = e.clipboardData.getData('text/plain');
         const insert = html || text;
         if (insert) {
            try {
               document.execCommand('insertHTML', false, insert);
            } catch (err) {
               document.execCommand('insertText', false, text);
            }
            // schedule propagation
            requestAnimationFrame(() => scheduleChange());
         }
      };

    return (
      <div className={`flex flex-col overflow-hidden border-0 ${className}`}>
        <div className={`flex items-center gap-1 px-3 py-2 ${darkMode ? 'bg-slate-800 border-b border-slate-700' : 'bg-slate-50 border-b border-slate-200'} flex-wrap sticky top-0 z-10 shadow-sm`}>
            
             {/* Text Style Group */}
            <div className={`flex ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} rounded-lg p-1 gap-0.5 border`}>
                <button onMouseDown={(e) => { e.preventDefault(); exec('bold'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Negrita"><Bold size={14} /></button>
                <button onMouseDown={(e) => { e.preventDefault(); exec('italic'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Cursiva"><Italic size={14} /></button>
                <button onMouseDown={(e) => { e.preventDefault(); exec('underline'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Subrayado"><Underline size={14} /></button>
            </div>
            
            <div className={`w-px h-5 mx-1 ${darkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />
            
             {/* Headers Group */}
            <div className={`flex ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} rounded-lg p-1 gap-0.5 border`}>
                <button onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'H2'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Título"><TypeIcon size={14} /></button>
                <button onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'H3'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Subtítulo"><TypeIcon size={12} /></button>
            </div>

            <div className={`w-px h-5 mx-1 ${darkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />

             {/* Alignment Group */}
            <div className={`flex ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} rounded-lg p-1 gap-0.5 border`}>
                <button onMouseDown={(e) => { e.preventDefault(); exec('justifyLeft'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Izquierda"><AlignLeft size={14} /></button>
                <button onMouseDown={(e) => { e.preventDefault(); exec('justifyCenter'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Centro"><AlignCenter size={14} /></button>
                <button onMouseDown={(e) => { e.preventDefault(); exec('justifyFull'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Justificar"><AlignJustify size={14} /></button>
            </div>
            
            <div className={`w-px h-5 mx-1 ${darkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />
            
             {/* Lists Group */}
            <div className={`flex ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} rounded-lg p-1 gap-0.5 border`}>
                <button onMouseDown={(e) => { e.preventDefault(); exec('insertUnorderedList'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Lista"><List size={14} /></button>
                <button onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'blockquote'); }} className={`p-1.5 rounded transition-all ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-indigo-400' : 'hover:bg-slate-50 text-slate-500 hover:text-indigo-600'}`} title="Cita"><Quote size={14} /></button>
            </div>
            
            {onGenerateAI && (
              <div className="ml-auto">
                 <button 
                   onClick={onGenerateAI}
                   className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all border border-indigo-100"
                 >
                    {isGeneratingAI ? <Loader2 size={12} className="animate-spin"/> : <Wand2 size={12} />} 
                    <span className="hidden sm:inline">Generar IA</span>
                 </button>
              </div>
            )}
        </div>
            <div 
               ref={editorRef}
               contentEditable
               suppressContentEditableWarning
                onInput={handleInput}
                onPaste={handlePaste}
                onCompositionStart={handleCompositionStart}
                onCompositionEnd={handleCompositionEnd}
          className={`flex-1 p-6 outline-none font-medium leading-relaxed overflow-y-auto ${darkMode ? 'bg-slate-900 text-slate-200 scrollbar-thumb-slate-700 scrollbar-track-slate-800' : 'bg-white text-slate-700 scrollbar-thumb-slate-300 scrollbar-track-slate-50'} scrollbar-thin`}
          style={{ minHeight: '150px' }}
        />
      </div>
    );
  };
  
  const generateAI = async (task: 'image' | 'text', field: string, context?: string, index?: number) => {
    setIsGenerating(field + (index !== undefined ? index : ''));
    try {
      
         if (task === 'image') {
            const prompt = `Cover design for a book titled "${formData.title}". Style: Professional, High Quality. Description: ${formData.description}`;
            try {
               const imageData = await aiService.generateImage(prompt, 'gemini', 'gemini-2.5-flash-image');
               if (imageData) handleChange(field, imageData);
            } catch (err) {
               console.error('Image gen failed in CreativeStudioModal', err);
               // placeholder SVG as data URI
               const placeholder = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1024' height='1024'><rect width='100%' height='100%' fill='%23f3f4f6'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-size='36'>Imagen no disponible</text></svg>`)}`;
               handleChange(field, placeholder);
               throw err;
            }
      } else {
        const prompt = `Write content (formatted in HTML, allow bold, italics) for field "${field}" (Context: ${context}) for book "${formData.title}". Keep it professional.`;
        const resultText = await aiService.generateText(prompt, 'gemini', 'gemini-2.0-flash-exp'); // 'gemini-2.5-flash' -> 'gemini-2.0-flash-exp' as standardized
        
        let text = resultText || '';
        // Clean markdown block symbols if returned
        text = text.replace(/```html/g, '').replace(/```/g, '');

        if (index !== undefined) {
          handleChapterChange(index, 'content', text);
        } else {
          handleChange(field, text);
        }
      }
      } catch (e: any) {
         console.error("AI Error", e);
         const msg = e?.message || String(e) || 'Error desconocido al generar contenido IA.';
         alert(`Error generando contenido IA: ${msg}`);
      } finally {
      setIsGenerating(null);
    }
  };
  return (
    <div className={`fixed inset-0 z-200 flex items-center justify-center ${darkMode ? 'bg-slate-950/70' : 'bg-slate-900/60'} backdrop-blur-md p-4 animate-in fade-in duration-300`}>
       <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border w-full max-w-7xl h-[85vh] rounded-[2.5rem] shadow-2xl flex flex-row overflow-hidden relative`}>
          
          {/* Vertical Sidebar */}
          <div className={`w-64 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} border-r flex flex-col`}>
             <div className="p-4 shrink-0">
                <div className="flex items-center gap-3 mb-4">
                   <div className={`p-2 ${darkMode ? 'bg-indigo-600' : 'bg-indigo-600'} text-white rounded-xl shadow-xl shadow-indigo-200`}>
                      <Wand2 size={18} />
                   </div>
                   <div>
                      <h2 className={`text-base font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tighter uppercase leading-tight`}>Creative<br/>Studio</h2>
                   </div>
                </div>
             </div>

             <div className="flex-1 overflow-visible px-4 pb-4 space-y-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                {SECTIONS_LIST.map((s) => {
                   const isExpanded = toggledSections[s.id];
                   const hasChildren = s.id === 'structure' || s.id === 'content';
                   const isDone = s.id === 'identity' ? (formData.title && formData.description) : false; // simplified

                   return (
                     <div key={s.id} className="space-y-1">
                       <button
                         onClick={() => {
                           setActiveSection(s.id);
                           if (hasChildren) toggleSection(s.id);
                         }}
                         className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                            activeSection === s.id && !hasChildren
                            ? (darkMode ? 'bg-slate-700 text-white shadow-lg' : 'bg-white text-indigo-600 shadow-xl shadow-slate-200/50 ring-1 ring-slate-100')
                            : (darkMode ? 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200' : 'text-slate-500 hover:bg-white hover:text-slate-900')
                         }`}
                       >
                          <div className={`p-1 rounded-md ${activeSection === s.id ? (darkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600') : (darkMode ? 'bg-slate-700/50 text-slate-500' : 'bg-slate-100 text-slate-400')}`}>
                             {isDone ? <CheckCircle2 size={14} className="text-emerald-400" /> : <s.icon size={14} />}
                          </div>
                          <span className={`text-[10px] font-bold uppercase tracking-widest truncate flex-1 text-left ${activeSection === s.id ? 'opacity-100' : 'opacity-70'}`}>{s.label}</span>
                          {hasChildren && (
                            <ChevronRight size={12} className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          )}
                       </button>

                       {/* CHILDREN FOR STRUCTURE */}
                       {s.id === 'structure' && isExpanded && (
                          <div className="pl-9 space-y-0.5 animate-in slide-in-from-left-2 duration-200">
                             
                             {/* Pre-Chapter Content */}
                             {(isIllustratedBook || isColoringBook ? [
                                {id: 'synopsis', label: 'Sinopsis'},
                                {id: 'rightsReserved', label: 'Derechos Reservados'},
                                {id: 'acknowledgments', label: 'Agradecimientos'},
                                {id: 'disclaimer', label: 'Página Disclaimer'},
                                {id: 'tableOfContents', label: 'Índice'},
                                {id: 'introduction', label: 'Introducción'}
                             ] : [
                                {id: 'introduction', label: 'Introducción'}
                             ]).map((item) => {
                                const isItemDone = formData[item.id] && formData[item.id].length > 20;
                                const isActive = activeSection === 'structure' && contentView === item.id;
                                return (
                                   <button
                                     key={item.id}
                                     onClick={() => { setActiveSection('structure'); setContentView(item.id); setActiveChapterIndex(-1); }}
                                     className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-left transition-all ${
                                       isActive
                                       ? (darkMode ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-50 text-indigo-600')
                                       : (darkMode ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-800' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50')
                                     }`}
                                   >
                                      <span className="truncate flex-1">{item.label}</span>
                                      {isItemDone && <CheckCircle2 size={10} className="text-emerald-500 shrink-0" />}
                                   </button>
                                )
                             })}

                             {/* Chapters */}
                             <div className="py-1">
                                <div className="px-3 text-[8px] font-black uppercase text-slate-500 tracking-widest mb-1">Capítulos</div>
                                {formData.chapters?.map((c: Chapter, idx: number) => {
                                    const isChapDone = c.content && c.content.length > 50;
                                    const isActive = activeSection === 'structure' && activeChapterIndex === idx;
                                    return (
                                    <button
                                        key={idx}
                                        onClick={() => { setActiveSection('structure'); setActiveChapterIndex(idx); setContentView('chapter'); }}
                                        className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-left transition-all ${
                                            isActive
                                            ? (darkMode ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-50 text-indigo-600')
                                            : (darkMode ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-800' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50')
                                        }`}
                                    >
                                        <span className="truncate flex-1">{c.title || `Capítulo ${idx + 1}`}</span>
                                        {isChapDone && <CheckCircle2 size={10} className="text-emerald-500 shrink-0" />}
                                    </button>
                                    )
                                })}
                                <button
                                onClick={() => { addChapter(); setActiveChapterIndex(formData.chapters?.length || 0); setContentView('chapter'); setActiveSection('structure'); }}
                                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-left transition-all ${darkMode ? 'text-slate-600 hover:text-indigo-400' : 'text-slate-400 hover:text-indigo-600'}`}
                                >
                                    <Plus size={10} /> Nuevo Capítulo
                                </button>
                             </div>

                             {/* Post-Chapter Content */}
                             {(isIllustratedBook || isColoringBook ? [
                                {id: 'epilogue', label: 'Epílogo'},
                                {id: 'conclusion', label: 'Conclusión'}
                             ] : [
                                {id: 'conclusion', label: 'Conclusión'}
                             ]).map((item) => {
                                const isItemDone = formData[item.id] && formData[item.id].length > 20;
                                const isActive = activeSection === 'structure' && contentView === item.id;
                                return (
                                   <button
                                     key={item.id}
                                     onClick={() => { setActiveSection('structure'); setContentView(item.id); setActiveChapterIndex(-1); }}
                                     className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-left transition-all ${
                                       isActive
                                       ? (darkMode ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-50 text-indigo-600')
                                       : (darkMode ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-800' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50')
                                     }`}
                                   >
                                      <span className="truncate flex-1">{item.label}</span>
                                      {isItemDone && <CheckCircle2 size={10} className="text-emerald-500 shrink-0" />}
                                   </button>
                                )
                             })}
                          </div>
                       )}
                     </div>
                   );
                })}
             </div>
             
             <div className={`mt-auto p-4 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'} shrink-0`}>
                <div className={`${darkMode ? 'bg-slate-700/30' : 'bg-indigo-50'} p-3 rounded-xl border ${darkMode ? 'border-slate-700' : 'border-indigo-100'}`}>
                   <p className={`text-[9px] font-black ${darkMode ? 'text-slate-400' : 'text-indigo-600'} uppercase tracking-widest mb-1.5`}>Estado de Obra</p>
                   <div className={`w-full h-1.5 ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-full overflow-hidden`}>
                      <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: '45%' }} />
                   </div>
                   <p className={`text-[8px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold mt-1.5 uppercase tracking-tighter`}>45% Completado</p>
                </div>

                <div className="flex gap-2 mt-3">
                    <button 
                        onClick={() => onSave(formData, true)} 
                        className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${darkMode ? 'bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                    >
                        <Save size={12} /> Guardar
                    </button>
                    <button 
                        onClick={onClose} 
                        className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${darkMode ? 'bg-slate-700 text-slate-400 hover:bg-rose-900/30 hover:text-rose-400' : 'bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-500'}`}
                    >
                        <LogOut size={12} /> Salir
                    </button>
                </div>
             </div>
          </div>

          {/* Main Editing Area */}
          <div className="flex-1 flex flex-col relative overflow-hidden">
          
          {/* --- COMMON SECTIONS / IDENTITY --- */}
          {activeSection === 'identity' && (
              <div className="space-y-4 h-full flex flex-col p-6 overflow-hidden animate-in slide-in-from-right-4 duration-300">
                 <div className="flex-none">
                    <h2 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tighter uppercase mb-2`}>
                       {isIllustratedBook || isColoringBook ? 'Propósito y Audiencia' : 'Identidad del Libro'}
                    </h2>
                   
                   {/* Horizontal Menu for Identity Fields */}
                    <div className={`flex gap-2 border-b ${darkMode ? 'border-slate-800' : 'border-slate-100'} overflow-x-auto pb-1 scrollbar-hide`}>
                       {[
                         { id: 'title', label: 'Título de la Obra', icon: TypeIcon }
                       ].map(tab => (
                         <button
                           key={tab.id}
                           onClick={() => setIdentityTab(tab.id)}
                           className={`flex items-center gap-2 px-6 py-3 text-[10px] font-black uppercase tracking-widest transition-all relative ${
                             identityTab === tab.id 
                             ? (darkMode ? 'text-indigo-400' : 'text-indigo-600') 
                             : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')
                           }`}
                         >
                           <tab.icon size={14} />
                           {tab.label}
                           {identityTab === tab.id && <div className="absolute -bottom-px left-0 w-full h-1 bg-indigo-600 rounded-full" />}
                         </button>
                       ))}
                    </div>
                </div>

                {/* Editor Area */}
                 <div className={`flex-1 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-3xl border flex flex-col overflow-hidden relative shadow-sm`}>
                      <div className={`p-10 ${darkMode ? 'bg-slate-800' : 'bg-white'} h-full flex flex-col justify-center`}>
                        <div className="max-w-3xl mx-auto w-full space-y-4">
                           <span className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Título Principal</span>
                           <input 
                             value={formData.title} 
                             onChange={e => handleChange('title', e.target.value)} 
                             className={`w-full text-4xl font-black ${darkMode ? 'text-white bg-slate-900 border-slate-700' : 'text-slate-900 bg-slate-50 border-slate-200'} border-2 rounded-3xl px-8 py-6 outline-none placeholder:text-slate-400 focus:border-indigo-500 transition-all`}
                             placeholder="Escribe el título aquí..."
                           />
                           <input 
                             value={formData.subtitle || ''} 
                             onChange={e => handleChange('subtitle', e.target.value)} 
                             className={`w-full text-xl font-bold ${darkMode ? 'text-slate-400 placeholder:text-slate-600' : 'text-slate-500 placeholder:text-slate-300'} bg-transparent outline-none px-2`}
                             placeholder="Añadir subtítulo (opcional)..."
                           />
                           <div className={`pt-8 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'} mt-8`}>
                              <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-medium`}>* El título y subtítulo definen la identidad principal y el impacto comercial de tu obra.</p>
                           </div>
                        </div>
                      </div>
                 </div>

                {isIllustratedBook || isColoringBook ? (
                   <div className="grid grid-cols-2 gap-4 mt-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Audiencia Objetivo</label>
                          <select 
                             value={formData.audience || 'Niños'} 
                             onChange={e => handleChange('audience', e.target.value)}
                             className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all"
                          >
                             <option value="Niños">Niños</option>
                             <option value="Jóvenes">Jóvenes</option>
                             <option value="Adultos">Adultos</option>
                             <option value="Seniors">Tercera Edad</option>
                          </select>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Propósito</label>
                          <select 
                             value={formData.purpose || 'Entretenimiento'} 
                             onChange={e => handleChange('purpose', e.target.value)}
                             className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all"
                          >
                             <option value="Sanación">Sanación</option>
                             <option value="Relajación">Relajación</option>
                             <option value="Enseñanza">Enseñanza</option>
                             <option value="Entretenimiento">Entretenimiento</option>
                          </select>
                       </div>
                   </div>
                ) : null}

             </div>
          )}

           {/* --- TECHNICAL SHEET (STANDARD EBOOK) --- */}
           {activeSection === 'technical' && !isIllustratedBook && !isColoringBook && !isStorybook && !isManual && !isGame && !isDigitalHealing && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300 h-full overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-400 scrollbar-track-transparent">
                 <h2 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} border-b-2 ${darkMode ? 'border-slate-700' : 'border-slate-100'} pb-4`}>Ficha Técnica</h2>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Autor(es)</label>
                       <input 
                         value={formData.author || ''} 
                         onChange={e => handleChange('author', e.target.value)} 
                         className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                         placeholder="Nombre del Autor"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Editorial / Sello</label>
                       <input 
                         value={formData.publisher || ''} 
                         onChange={e => handleChange('publisher', e.target.value)} 
                         className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                         placeholder="Editorial Independiente..."
                       />
                    </div>
                    <div className="space-y-2">
                       <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Idioma</label>
                       <select 
                         value={formData.language || 'Español'} 
                         onChange={e => handleChange('language', e.target.value)} 
                         className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                       >
                          <option value="Español">Español</option>
                          <option value="Inglés">Inglés</option>
                          <option value="Portugués">Portugués</option>
                          <option value="Francés">Francés</option>
                          <option value="Alemán">Alemán</option>
                          <option value="Italiano">Italiano</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Audiencia</label>
                       <select 
                         value={formData.audience || 'General'} 
                         onChange={e => handleChange('audience', e.target.value)} 
                         className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                       >
                          <option value="General">Público General</option>
                          <option value="Jóvenes">Jóvenes / Adultos Jóvenes</option>
                          <option value="Adultos">Adultos</option>
                          <option value="Profesionales">Profesionales / Académicos</option>
                          <option value="Niños">Niños</option>
                          <option value="Tercera Edad">Tercera Edad</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Estilo</label>
                       <select 
                         value={formData.style || 'Autoayuda'} 
                         onChange={e => handleChange('style', e.target.value)} 
                         className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                       >
                          <option value="Autoayuda">Autoayuda</option>
                          <option value="Sanación">Sanación</option>
                          <option value="Comunicación">Comunicación</option>
                          <option value="Espiritualidad">Espiritualidad</option>
                          <option value="Negocios">Negocios</option>
                          <option value="Ficción">Ficción</option>
                          <option value="Biografía">Biografía</option>
                          <option value="Educación">Educación</option>
                          <option value="Tecnología">Tecnología</option>
                          <option value="Otro">Otro</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Fecha de Publicación</label>
                       <input 
                         type="date"
                         value={formData.publicationDate || ''} 
                         onChange={e => handleChange('publicationDate', e.target.value)} 
                         className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>ISBN (Opcional)</label>
                       <input 
                         value={formData.isbn || ''} 
                         onChange={e => handleChange('isbn', e.target.value)} 
                         className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                         placeholder="978-..."
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Palabras Clave (Keywords)</label>
                    <textarea 
                      value={formData.keywords || ''} 
                      onChange={e => handleChange('keywords', e.target.value)} 
                      className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all h-24`}
                      placeholder="Separa las palabras clave con comas..."
                    />
                 </div>
                 
                 <div className="space-y-2">
                     <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Derechos y Licencia</label>
                     <input
                        value={formData.rights || ''} 
                        onChange={e => handleChange('rights', e.target.value)} 
                        className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all`}
                        placeholder="Ej: Copyright 2025 Nyx Raviel, Todos los Derechos Reservados."
                     />
                 </div>
                 
                 <div className="space-y-2">
                    <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Descargo de Responsabilidad</label>
                    <textarea 
                      value={formData.disclaimer || ''} 
                      onChange={e => handleChange('disclaimer', e.target.value)} 
                      className={`w-full ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border-2 rounded-xl p-4 font-medium outline-none focus:border-indigo-500 transition-all h-24`}
                      placeholder="Este libro no sustituye el consejo profesional..."
                    />
                 </div>
              </div>
           )}

          {/* --- ILLUSTRATED BOOK: NARRATIVE & VALUES --- */}
          {activeSection === 'narrative' && isIllustratedBook && (
             <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Narrativa y Mensaje</h2>
                
                <div className="space-y-6">
                   <div className="space-y-2">
                      <div className="flex justify-between">
                         <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Guion / Esquema Narrativo</label>
                         <button onClick={() => generateAI('text', 'narrativeScript', `Script structure for a ${formData.purpose} book for ${formData.audience} about: ${formData.description}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Generar Esquema</button>
                      </div>
                      <textarea 
                        value={formData.narrativeScript || ''} 
                        onChange={e => handleChange('narrativeScript', e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[200px] outline-none focus:border-indigo-500 transition-all"
                        placeholder="Describe el arco narrativo, escenas clave..."
                      />
                   </div>

                   <div className="space-y-2">
                      <div className="flex justify-between">
                         <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Valores y Enseñanzas</label>
                         <button onClick={() => generateAI('text', 'values', `Key values/lessons for a ${formData.purpose} book about: ${formData.description}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Generar Valores</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['Amistad', 'Valentía', 'Honestidad', 'Generosidad', 'Respeto', 'Perseverancia', 'Empatía', 'Responsabilidad', 'Gratitud', 'Perdón', 'Humildad', 'Paciencia', 'Tolerancia', 'Solidaridad', 'Amor Propio'].map(v => {
                          const isSelected = (formData.values || '').includes(v);
                          return (
                            <button
                              key={v}
                              onClick={() => {
                                const current = formData.values ? formData.values.split(', ').filter((x: string) => x) : [];
                                const next = isSelected 
                                  ? current.filter((x: string) => x !== v) 
                                  : [...current, v];
                                handleChange('values', next.join(', '));
                              }}
                              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                                isSelected 
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' 
                                  : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-emerald-200 hover:text-emerald-500'
                              }`}
                            >
                              {v}
                            </button>
                          );
                        })}
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Tono Emocional/Espiritual</label>
                      <div className="flex flex-wrap gap-2">
                        {['Alegre', 'Sereno', 'Inspirador', 'Lúdico', 'Melancólico', 'Misterioso', 'Esperanzador', 'Reflexivo', 'Energético', 'Calmado', 'Divertido', 'Educativo'].map(t => {
                          const isSelected = (formData.tone || '').includes(t);
                          return (
                            <button
                              key={t}
                              onClick={() => {
                                const current = formData.tone ? formData.tone.split(', ').filter((x: string) => x) : [];
                                const next = isSelected 
                                  ? current.filter((x: string) => x !== t) 
                                  : [...current, t];
                                handleChange('tone', next.join(', '));
                              }}
                              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                                isSelected 
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-400'
                              }`}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                   </div>

                   <div className="space-y-2">
                      <div className="flex justify-between">
                         <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Texto Final (Redacción)</label>
                         <button onClick={() => generateAI('text', 'finalText', `Full manuscript for a ${formData.pages} page book. Narrative: ${formData.narrativeScript}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Redactar Texto</button>
                      </div>
                      <textarea 
                        value={formData.finalText || ''} 
                        onChange={e => handleChange('finalText', e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[300px] outline-none focus:border-indigo-500 transition-all"
                        placeholder="El texto completo del libro, página por página..."
                      />
                   </div>
                </div>
             </div>
          )}

          {/* --- COLORING BOOK: THEMES & STYLE --- */}
          {activeSection === 'design' && isColoringBook && (
             <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Temas y Estilo Visual</h2>
                
                <div className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Temática Principal</label>
                      <select 
                         value={formData.themes || 'Mandalas'} 
                         onChange={e => handleChange('themes', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all"
                      >
                         <option value="Mandalas">Mandalas</option>
                         <option value="Naturaleza">Naturaleza y Animales</option>
                         <option value="Afirmaciones">Afirmaciones y Frases</option>
                         <option value="Símbolos">Símbolos Espirituales</option>
                         <option value="Escenas">Escenas Narrativas</option>
                         <option value="Patrones">Patrones Geométricos</option>
                      </select>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <div className="flex justify-between">
                             <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Estilo de Línea</label>
                             <button onClick={() => generateAI('text', 'lineStyle', `Line art style description for a coloring book about ${formData.themes}. Focus on: ${formData.complexity}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Sugerir</button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {['Gruesa', 'Fina', 'Minimalista', 'Boceto', 'Tinta China', 'Vectorial', 'Punteado', 'Geométrico', 'Orgánico'].map(s => {
                              const isSelected = (formData.lineStyle || '').includes(s);
                              return (
                                <button
                                  key={s}
                                  onClick={() => {
                                    const current = formData.lineStyle ? formData.lineStyle.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected 
                                      ? current.filter((x: string) => x !== s) 
                                      : [...current, s];
                                    handleChange('lineStyle', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected 
                                      ? 'bg-amber-500 border-amber-500 text-white shadow-sm' 
                                      : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-amber-200 hover:text-amber-500'
                                  }`}
                                >
                                  {s}
                                </button>
                              );
                            })}
                          </div>
                      </div>

                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Complejidad</label>
                         <select 
                            value={formData.complexity || 'Media'} 
                            onChange={e => handleChange('complexity', e.target.value)}
                            className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all"
                         >
                            <option value="Baja">Baja (Espacios grandes)</option>
                            <option value="Media">Media (Equilibrado)</option>
                            <option value="Alta">Alta (Detallado/Intricado)</option>
                         </select>
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Herramientas / Técnica</label>
                      <div className="flex flex-wrap gap-2">
                        {['Digital', 'Dibujo a Mano', 'Vectorización', 'Generación IA', 'Collage', 'Tinta', 'Lápiz'].map(t => {
                          const isSelected = (formData.technique || '').includes(t);
                          return (
                            <button
                              key={t}
                              onClick={() => {
                                const current = formData.technique ? formData.technique.split(', ').filter((x: string) => x) : [];
                                const next = isSelected 
                                  ? current.filter((x: string) => x !== t) 
                                  : [...current, t];
                                handleChange('technique', next.join(', '));
                              }}
                              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                                isSelected 
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-400 text-left'
                              }`}
                            >
                               {t}
                            </button>
                          );
                        })}
                      </div>
                   </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-black text-slate-700 uppercase pt-4 border-t border-slate-100">Bocetos de Láminas</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       {[1,2,3,4].map(i => (
                          <div key={i} className="aspect-3/4 bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center text-slate-500 hover:border-indigo-500 transition-all cursor-pointer shadow-inner">
                             <ImageIcon size={24} className="mb-2"/>
                             <span className="text-[9px] font-black uppercase">Lámina {i}</span>
                          </div>
                       ))}
                       <div className="aspect-3/4 bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-2xl flex flex-col items-center justify-center text-indigo-400 hover:bg-indigo-100 transition-all cursor-pointer">
                          <Plus size={24} className="mb-2"/>
                          <span className="text-[9px] font-black uppercase">Añadir</span>
                       </div>
                    </div>
                </div>
             </div>
          )}

          {/* --- COLORING BOOK: STRUCTURE --- */}
          {activeSection === 'structure' && isColoringBook && (
             <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Estructura Física</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Número de Páginas</label>
                      <input 
                        type="number"
                        value={formData.pageCount || ''} 
                        onChange={e => handleChange('pageCount', e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-white font-bold outline-none focus:border-indigo-500 transition-all"
                        placeholder="Ej: 50"
                      />
                   </div>
                   <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Formato</label>
                       <input 
                         value={formData.format || ''} 
                         onChange={e => handleChange('format', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 outline-none focus:border-indigo-500 transition-all"
                         placeholder="Ej: A4, Carta, Cuadrado (21x21)..."
                       />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Disposición de Páginas</label>
                   <select 
                      value={formData.layoutType || 'Individual'} 
                      onChange={e => handleChange('layoutType', e.target.value)}
                      className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all"
                   >
                      <option value="Individual">Página Individual (Reverso blanco)</option>
                      <option value="Doble">Doble Cara</option>
                      <option value="Perforada">Hojas Perforadas/Destacables</option>
                   </select>
                </div>

                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <input 
                      type="checkbox" 
                      checked={formData.includeIntro || false}
                      onChange={e => handleChange('includeIntro', e.target.checked)}
                      className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <div>
                       <label className="text-sm font-bold text-slate-700 block">Incluir Introducción/Instrucciones</label>
                       <span className="text-xs text-slate-400">Añadir páginas iniciales con guía de color o mensaje.</span>
                    </div>
                </div>
             </div>
          )}

          {/* --- ILLUSTRATED BOOK: VISUALS (Existing) --- */}
          {activeSection === 'visuals' && isIllustratedBook && (
             <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Estilo Visual y Arte</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <div className="flex justify-between">
                         <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Estilo Artístico</label>
                         <button onClick={() => generateAI('text', 'artStyle', `Art style description for a ${formData.purpose} book. Theme: ${formData.description}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Sugerir Estilo</button>
                      </div>
                      <textarea 
                        value={formData.artStyle || ''} 
                        onChange={e => handleChange('artStyle', e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[120px] outline-none focus:border-indigo-500 transition-all"
                        placeholder="Acuarela, Minimalista, Cartoon..."
                      />
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Paleta de Colores</label>
                      <textarea 
                        value={formData.palette || ''} 
                        onChange={e => handleChange('palette', e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[120px] outline-none focus:border-indigo-500 transition-all"
                        placeholder="Colores principales y su significado..."
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Personajes y Símbolos</label>
                   <textarea 
                      value={formData.characters || ''} 
                      onChange={e => handleChange('characters', e.target.value)}
                      className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[100px] outline-none focus:border-indigo-500 transition-all"
                      placeholder="Descripción de protagonistas o elementos simbólicos clave..."
                   />
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-black text-slate-700 uppercase pt-4 border-t border-slate-100">Bocetos e Ilustraciones</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       {/* Mockup for slots */}
                       {[1,2,3,4].map(i => (
                          <div key={i} className="aspect-square bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center text-slate-500 hover:border-indigo-500 transition-all cursor-pointer shadow-inner">
                             <ImageIcon size={24} className="mb-2"/>
                             <span className="text-[9px] font-black uppercase">Página {i}</span>
                          </div>
                       ))}
                       <div className="aspect-square bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-2xl flex flex-col items-center justify-center text-indigo-400 hover:bg-indigo-100 transition-all cursor-pointer">
                          <Plus size={24} className="mb-2"/>
                          <span className="text-[9px] font-black uppercase">Añadir Lámina</span>
                       </div>
                    </div>
                </div>
             </div>
          )}
          
          {/* --- ILLUSTRATED BOOK: STRUCTURE --- */}
          {activeSection === 'structure' && isIllustratedBook && (
             <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Estructura del Libro</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Número de Páginas</label>
                      <input 
                        type="number"
                        value={formData.pageCount || ''} 
                        onChange={e => handleChange('pageCount', e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-white font-bold outline-none focus:border-indigo-500 transition-all"
                        placeholder="Ej: 32"
                      />
                   </div>
                   <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Formato / Dimensiones</label>
                       <select 
                         value={formData.format || 'Cuadrado 20x20cm'} 
                         onChange={e => handleChange('format', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all appearance-none"
                       >
                          <option value="Cuadrado 20x20cm">Cuadrado Pequeño (20x20cm)</option>
                          <option value="Cuadrado 25x25cm">Cuadrado Medio (25x25cm)</option>
                          <option value="A4 Vertical">A4 Vertical (21x29.7cm)</option>
                          <option value="A4 Horizontal">A4 Horizontal (29.7x21cm)</option>
                          <option value="Carta Vertical">Carta Vertical (US Letter)</option>
                          <option value="Carta Horizontal">Carta Horizontal (US Letter)</option>
                          <option value="Bolsillo">Bolsillo (13x20cm)</option>
                       </select>
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Distribución Texto/Imagen</label>
                   <textarea 
                      value={formData.layoutDistribution || ''} 
                      onChange={e => handleChange('layoutDistribution', e.target.value)}
                      className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[120px] outline-none focus:border-indigo-500 transition-all"
                      placeholder="Cómo se equilibrarán las ilustraciones con el texto en cada pliego..."
                   />
                </div>
             </div>
          )}

          {/* --- ILLUSTRATED/COLORING BOOK: DISTRIBUTION --- */}
          {activeSection === 'distribution' && (isIllustratedBook || isColoringBook) && (
             <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Publicación y Distribución</h2>
                
                <div className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Estrategia de Publicación</label>
                      <select 
                         value={formData.distributionStrategy || 'Autoedición'} 
                         onChange={e => handleChange('distributionStrategy', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all"
                      >
                         <option value="Autoedición">Autoedición (KDP, IngramSpark)</option>
                         <option value="Editorial Tradicional">Búsqueda de Editorial Tradicional</option>
                         <option value="Híbrido">Modelo Híbrido</option>
                         <option value="Digital">Solo Digital / E-book</option>
                      </select>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Notas de Lanzamiento</label>
                      <textarea 
                        value={formData.launchNotes || ''} 
                        onChange={e => handleChange('launchNotes', e.target.value)}
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[150px] outline-none focus:border-indigo-500 transition-all"
                        placeholder="Estrategia alineada a la misión, público objetivo, fechas clave..."
                      />
                   </div>
                </div>
             </div>
          )}

           {/* --- STORYBOOK SECTIONS --- */}

           {activeSection === 'story_identity' && isStorybook && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Propósito y Audiencia</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Mensaje o Enseñanza</label>
                       <textarea 
                         value={formData.message || ''} 
                         onChange={e => handleChange('message', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[120px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="¿Qué mensaje o enseñanza quieres transmitir? (Ej: Superar el miedo, valor de la amistad...)"
                       />
                    </div>
                    
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Audiencia Objetivo</label>
                       <select 
                          value={formData.audience || 'Niños'} 
                          onChange={e => handleChange('audience', e.target.value)}
                          className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all appearance-none"
                       >
                          <option value="Niños 3-5">Niños Pequeños (3-5 años)</option>
                          <option value="Niños 6-9">Niños (6-9 años)</option>
                          <option value="Pre-adolescentes">Pre-adolescentes (10-12 años)</option>
                          <option value="Jóvenes">Jóvenes Adultos</option>
                          <option value="Adultos">Adultos</option>
                          <option value="Terapéutico">Grupos Terapéuticos Específicos</option>
                       </select>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Tono Narrativo</label>
                       <div className="flex flex-wrap gap-2">
                          {['Emotivo', 'Divertido', 'Fantástico', 'Realista', 'Poético', 'Educativo', 'Terapéutico', 'Misterioso'].map(t => (
                             <button
                                key={t}
                                onClick={() => {
                                  const current = formData.narrativeTone ? formData.narrativeTone.split(', ').filter((x: string) => x) : [];
                                  const next = current.includes(t) ? current.filter((x: string) => x !== t) : [...current, t];
                                  handleChange('narrativeTone', next.join(', '));
                                }}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${(formData.narrativeTone || '').includes(t) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-200'}`}
                             >
                                {t}
                             </button>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'story_plot' && isStorybook && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Trama y Texto</h2>
                 
                 <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Inicio</label>
                          <textarea value={formData.plotStart || ''} onChange={e => handleChange('plotStart', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 h-32 text-xs outline-none focus:border-indigo-500" placeholder="Introducción del conflicto..." />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Desarrollo</label>
                          <textarea value={formData.plotMiddle || ''} onChange={e => handleChange('plotMiddle', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 h-32 text-xs outline-none focus:border-indigo-500" placeholder="Clímax y desafíos..." />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Desenlace</label>
                          <textarea value={formData.plotEnd || ''} onChange={e => handleChange('plotEnd', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 h-32 text-xs outline-none focus:border-indigo-500" placeholder="Resolución y mensaje final..." />
                       </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between">
                             <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Arquetipos y Metáforas</label>
                             <button onClick={() => generateAI('text', 'archetypes', `Suggest archetypes/metaphors for story about: ${formData.message}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Sugerir</button>
                        </div>
                        <textarea value={formData.archetypes || ''} onChange={e => handleChange('archetypes', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-24 outline-none focus:border-indigo-500" placeholder="Ej: El bosque como subconsciente, el lobo como miedo..." />
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between">
                             <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Borrador del Texto Completo</label>
                             <button onClick={() => generateAI('text', 'fullStoryText', `Write a full story text for audience ${formData.audience} with tone ${formData.narrativeTone} about ${formData.message}. Plot: ${formData.plotStart} -> ${formData.plotMiddle} -> ${formData.plotEnd}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Redactar Historia</button>
                        </div>
                        <textarea value={formData.fullStoryText || ''} onChange={e => handleChange('fullStoryText', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[400px] outline-none focus:border-indigo-500 font-serif leading-relaxed" placeholder="Érase una vez..." />
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'story_characters' && isStorybook && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Personajes y Escenarios</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Diseño de Personajes</label>
                       <textarea value={formData.characterDesign || ''} onChange={e => handleChange('characterDesign', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-32 outline-none focus:border-indigo-500" placeholder="Apariencia, personalidad, colores clave..." />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Escenarios / Ambientes</label>
                       <textarea value={formData.environmentDesign || ''} onChange={e => handleChange('environmentDesign', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-32 outline-none focus:border-indigo-500" placeholder="Descripción visual de los mundos o lugares..." />
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'story_visuals' && isStorybook && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Ilustraciones</h2>
                 <div className="space-y-4">
                     <p className="text-sm text-slate-500">Define el estilo artístico (acuarela, digital, collage) y genera o sube las ilustraciones para cada escena clave.</p>
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {[1,2,3,4,5,6].map(i => (
                           <div key={i} className="aspect-square bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center text-slate-500 hover:border-indigo-500 transition-all cursor-pointer shadow-inner group relative overflow-hidden">
                              <ImageIcon size={24} className="mb-2"/>
                              <span className="text-[9px] font-black uppercase">Escena {i}</span>
                              <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                 <button className="bg-white px-3 py-1 rounded-lg text-[8px] font-black uppercase shadow-sm">Editar</button>
                              </div>
                           </div>
                        ))}
                     </div>
                 </div>
              </div>
           )}

           {activeSection === 'story_layout' && isStorybook && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Maquetación y Flujo</h2>
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Estrategia de Maquetación</label>
                       <select value={formData.layoutStrategy || 'Balanceado'} onChange={e => handleChange('layoutStrategy', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 outline-none focus:border-indigo-500">
                          <option value="Balanceado">Balanceado (Texto e Imagen igual importancia)</option>
                          <option value="Imagen Dominante">Imagen Dominante (Texto breve integrado)</option>
                          <option value="Texto Dominante">Texto Dominante (Ilustraciones de apoyo)</option>
                          <option value="Dinamico">Dinámico (Varía según ritmo narrativo)</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Notas de Ritmo Visual</label>
                       <textarea value={formData.visualRhythmNotes || ''} onChange={e => handleChange('visualRhythmNotes', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-32 outline-none focus:border-indigo-500" placeholder="Cómo interactúan las páginas dobles, transiciones..." />
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'story_review' && isStorybook && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Revisión y Producción</h2>
                 <div className="space-y-4">
                    <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-4">
                       <CheckCircle2 className="text-amber-500 shrink-0" />
                       <div>
                          <h4 className="font-bold text-amber-800 text-sm">Checklist de Calidad</h4>
                          <ul className="text-xs text-amber-700 mt-2 space-y-1 list-disc pl-4">
                             <li>¿El lenguaje es adecuado para {formData.audience}?</li>
                             <li>¿La trama tiene coherencia y los arcos se cierran?</li>
                             <li>¿Las ilustraciones complementan (no solo repiten) el texto?</li>
                             <li>¿El ritmo visual mantiene el interés?</li>
                          </ul>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Feedback de Prueba</label>
                       <textarea value={formData.betaFeedback || ''} onChange={e => handleChange('betaFeedback', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-32 outline-none focus:border-indigo-500" placeholder="Resultados de pruebas con audiencia objetivo..." />
                    </div>
                 </div>
              </div>
           )}
           {/* --- MANUAL SECTIONS --- */}
           
           {activeSection === 'manual_identity' && isManual && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Propósito y Audiencia</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Objetivo del Manual</label>
                       <textarea 
                         value={formData.manualObjective || ''} 
                         onChange={e => handleChange('manualObjective', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[120px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="¿Qué competencia o valor debe adquirir el lector? (Ej: Guiar una práctica de meditación...)"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Audiencia y Contexto</label>
                       <textarea 
                         value={formData.audienceContext || ''} 
                         onChange={e => handleChange('audienceContext', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 outline-none focus:border-indigo-500 transition-all"
                         placeholder="Nivel de conocimiento, necesidades específicas, contexto de uso..."
                       />
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'manual_content' && isManual && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Investigación y Contenido Base</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Fundamentos Teóricos</label>
                          <button onClick={() => generateAI('text', 'theoreticalFoundations', `Summarize key theoretical concepts for a manual about: ${formData.manualObjective}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Sugerir Teoría</button>
                       </div>
                       <textarea 
                         value={formData.theoreticalFoundations || ''} 
                         onChange={e => handleChange('theoreticalFoundations', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[150px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="Conceptos clave, filosofía, principios..."
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Ejercicios Prácticos y Reflexiones</label>
                       <textarea 
                         value={formData.practicalExercises || ''} 
                         onChange={e => handleChange('practicalExercises', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[150px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="Actividades paso a paso, preguntas de introspección, casos de estudio..."
                       />
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'manual_structure' && isManual && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Estructura y Secuencia</h2>
                 <div className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Introducción</label>
                          <textarea value={formData.manualIntro || ''} onChange={e => handleChange('manualIntro', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 h-32 text-xs outline-none focus:border-indigo-500" placeholder="Bienvenida, objetivos, cómo usar este manual..." />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Desarrollo (Módulos/Temas)</label>
                          <textarea value={formData.manualBody || ''} onChange={e => handleChange('manualBody', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 h-32 text-xs outline-none focus:border-indigo-500" placeholder="Esquema de temas principales..." />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Cierre e Integración</label>
                          <textarea value={formData.manualClosing || ''} onChange={e => handleChange('manualClosing', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-3 text-slate-600 h-32 text-xs outline-none focus:border-indigo-500" placeholder="Conclusiones, próximos pasos, recursos..." />
                       </div>
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-xl border border-slate-700 flex gap-4 items-center">
                       <ListOrdered className="text-indigo-500 shrink-0" />
                       <div className="flex-1">
                          <h4 className="font-bold text-indigo-800 text-sm">Generador de Índice</h4>
                          <p className="text-xs text-indigo-700">Crea un índice lógico basado en el contenido base.</p>
                       </div>
                       <button onClick={() => generateAI('text', 'manualOutline', `Create a detailed outline for a manual about ${formData.manualObjective} with themes: ${formData.theoreticalFoundations}`)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase hover:bg-indigo-700">Generar Índice</button>
                    </div>
                    <textarea 
                      value={formData.manualOutline || ''} 
                      onChange={e => handleChange('manualOutline', e.target.value)}
                      className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[200px] outline-none focus:border-indigo-500 font-mono text-xs"
                      placeholder="1. Capítulo 1...&#10;  1.1 Subtema...&#10;2. Capítulo 2..."
                    />
                 </div>
              </div>
           )}

           {activeSection === 'manual_writing' && isManual && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Redacción y Lenguaje</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Tono de Voz</label>
                       <div className="flex flex-wrap gap-2">
                          {['Claro', 'Empático', 'Autoritario', 'Inspirador', 'Accesible', 'Técnico', 'Espiritual', 'Práctico'].map(t => (
                             <button
                                key={t}
                                onClick={() => {
                                  const current = formData.manualTone ? formData.manualTone.split(', ').filter((x: string) => x) : [];
                                  const next = current.includes(t) ? current.filter((x: string) => x !== t) : [...current, t];
                                  handleChange('manualTone', next.join(', '));
                                }}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${(formData.manualTone || '').includes(t) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-200'}`}
                             >
                                {t}
                             </button>
                          ))}
                       </div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                             <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Borrador de Contenido</label>
                             <button onClick={() => generateAI('text', 'fullManualText', `Draft a chapter for manual based on outline: ${formData.manualOutline}. Tone: ${formData.manualTone}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Redactar Capítulo</button>
                        </div>
                        <textarea value={formData.fullManualText || ''} onChange={e => handleChange('fullManualText', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[400px] outline-none focus:border-indigo-500 leading-relaxed" placeholder="Contenido detallado..." />
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'manual_design' && isManual && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Diseño y Formato</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Elementos Visuales</label>
                       <textarea value={formData.visualElements || ''} onChange={e => handleChange('visualElements', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-24 outline-none focus:border-indigo-500" placeholder="Iconografía, diagramas, espacios para notas..." />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       <div className="p-4 border-2 border-slate-200 rounded-xl text-center cursor-pointer hover:border-indigo-500 flex flex-col items-center gap-2">
                          <Type />
                          <span className="text-[10px] font-black uppercase">Tipografía Legible</span>
                       </div>
                       <div className="p-4 border-2 border-slate-200 rounded-xl text-center cursor-pointer hover:border-indigo-500 flex flex-col items-center gap-2">
                          <Layout />
                          <span className="text-[10px] font-black uppercase">Espacios en Blanco</span>
                       </div>
                       <div className="p-4 border-2 border-slate-200 rounded-xl text-center cursor-pointer hover:border-indigo-500 flex flex-col items-center gap-2">
                          <ImageIcon />
                          <span className="text-[10px] font-black uppercase">Imágenes de Apoyo</span>
                       </div>
                       <div className="p-4 border-2 border-slate-200 rounded-xl text-center cursor-pointer hover:border-indigo-500 flex flex-col items-center gap-2">
                          <ListOrdered />
                          <span className="text-[10px] font-black uppercase">Listas y Cajas</span>
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'manual_review' && isManual && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Pruebas y Publicación</h2>
                 <div className="space-y-6">
                    <div className="p-4 bg-teal-50 rounded-xl border border-teal-100 flex gap-4">
                       <CheckCircle2 className="text-teal-500 shrink-0" />
                       <div>
                          <h4 className="font-bold text-teal-800 text-sm">Validación de Usuario</h4>
                          <p className="text-xs text-teal-700 mt-1">Prueba el manual con un grupo pequeño. ¿Es claro? ¿Logran el objetivo?</p>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Feedback y Ajustes</label>
                       <textarea value={formData.manualFeedback || ''} onChange={e => handleChange('manualFeedback', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-32 outline-none focus:border-indigo-500" placeholder="Registro de mejoras necesarias..." />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Formato Final</label>
                       <select value={formData.finalFormat || 'Digital PDF'} onChange={e => handleChange('finalFormat', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 outline-none focus:border-indigo-500">
                          <option value="Digital PDF">Digital (PDF Interactivo)</option>
                          <option value="Impreso">Impreso (Cuaderno de trabajo)</option>
                          <option value="Web">Web / Curso Online</option>
                          <option value="App">Integrado en App</option>
                       </select>
                    </div>
                 </div>
              </div>
           )}

           {/* --- GAME SECTIONS --- */}

           {activeSection === 'game_identity' && isGame && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Propósito y Público</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Objetivo del Juego</label>
                       <textarea 
                         value={formData.gameObjective || ''} 
                         onChange={e => handleChange('gameObjective', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[120px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="¿Qué valores o habilidades fomenta? (Ej: Empatía, colaboración, memoria...)"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Público Objetivo</label>
                       <select 
                          value={formData.gameAudience || 'Familiar'} 
                          onChange={e => handleChange('gameAudience', e.target.value)}
                          className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 font-bold outline-none focus:border-indigo-500 transition-all appearance-none"
                       >
                          <option value="Niños">Niños (4-7 años)</option>
                          <option value="Preadolescentes">Preadolescentes (8-12 años)</option>
                          <option value="Adolescentes">Adolescentes (13-17 años)</option>
                          <option value="Adultos">Adultos</option>
                          <option value="Familiar">Familiar (Todas las edades)</option>
                          <option value="Terapeutico">Uso Terapéutico</option>
                       </select>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'game_concept' && isGame && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Diseño Conceptual</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Mecánicas Principales</label>
                          <button onClick={() => generateAI('text', 'gameMechanics', `Suggest game mechanics for a game about ${formData.gameObjective} for ${formData.gameAudience}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Sugerir Mecánicas</button>
                       </div>
                       <textarea 
                         value={formData.gameMechanics || ''} 
                         onChange={e => handleChange('gameMechanics', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[150px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="Cómo se juega, reglas básicas, dinámica de turnos..."
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Tipo de Juego</label>
                       <div className="flex flex-wrap gap-2">
                          {['Cartas', 'Tablero', 'Rol', 'Cooperativo', 'Competitivo', 'Puzzle', 'Narrativo', 'Digital'].map(t => (
                             <button
                                key={t}
                                onClick={() => {
                                  const current = formData.gameType ? formData.gameType.split(', ').filter((x: string) => x) : [];
                                  const next = current.includes(t) ? current.filter((x: string) => x !== t) : [...current, t];
                                  handleChange('gameType', next.join(', '));
                                }}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${(formData.gameType || '').includes(t) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-200'}`}
                             >
                                {t}
                             </button>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'game_content' && isGame && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Contenido y Componentes</h2>
                 <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Lista de Componentes</label>
                          <textarea value={formData.gameComponents || ''} onChange={e => handleChange('gameComponents', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-40 outline-none focus:border-indigo-500" placeholder="Ej: 50 cartas, 1 tablero, 2 dados, fichas..." />
                       </div>
                       <div className="space-y-2">
                          <div className="flex justify-between">
                             <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Contenido (Preguntas/Retos)</label>
                             <button onClick={() => generateAI('text', 'gameContent', `Generate sample content (questions/challenges) for a game about ${formData.gameObjective}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Generar Ejemplos</button>
                          </div>
                          <textarea value={formData.gameContent || ''} onChange={e => handleChange('gameContent', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-40 outline-none focus:border-indigo-500" placeholder="Ej: Reto 1: Di algo amable..." />
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'game_prototype' && isGame && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Prototipado y Pruebas</h2>
                 <div className="space-y-6">
                    <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 flex gap-4">
                       <CheckCircle2 className="text-purple-500 shrink-0" />
                       <div>
                          <h4 className="font-bold text-purple-800 text-sm">Playtesting (Pruebas de Juego)</h4>
                          <p className="text-xs text-purple-700 mt-1">Juega con usuarios reales. Observa sus emociones y si entienden las reglas.</p>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Feedback de Playtesting</label>
                       <textarea value={formData.gameFeedback || ''} onChange={e => handleChange('gameFeedback', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-32 outline-none focus:border-indigo-500" placeholder="¿Se divirtieron? ¿Fue confuso? ¿Duró lo esperado?" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Ajustes y Refinamiento</label>
                       <textarea value={formData.gameAdjustments || ''} onChange={e => handleChange('gameAdjustments', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-32 outline-none focus:border-indigo-500" placeholder="Cambios necesarios en reglas o componentes..." />
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'game_production' && isGame && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Producción Final</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Estilo Visual y Arte</label>
                       <textarea value={formData.gameArtStyle || ''} onChange={e => handleChange('gameArtStyle', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 h-24 outline-none focus:border-indigo-500" placeholder="Ilustraciones, paleta de colores, tipografía..." />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Formato de Entrega</label>
                       <select value={formData.gameFormat || 'Impreso'} onChange={e => handleChange('gameFormat', e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 outline-none focus:border-indigo-500">
                          <option value="Impreso">Físico (Caja, Cartas, Tablero)</option>
                          <option value="PrintAndPlay">Imprimible (PDF Print & Play)</option>
                          <option value="DigitalApp">App Interactiva</option>
                          <option value="WebGame">Juego Web</option>
                       </select>
                    </div>
                 </div>
              </div>
           )}

           {/* --- DIGITAL HEALING GAME SECTIONS --- */}

           {activeSection === 'healing_identity' && isDigitalHealing && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Propósito de Sanación</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Intención Terapéutica</label>
                       <div className="flex flex-wrap gap-2">
                          {['Reducción Estrés', 'Control Ansiedad', 'Mejora Sueño', 'Foco', 'Gestión Emocional', 'Autoestima', 'Resiliencia', 'Mindfulness'].map(t => {
                             const isSelected = (formData.healingIntention || '').includes(t);
                             return (
                               <button
                                  key={t}
                                  onClick={() => {
                                    const current = formData.healingIntention ? formData.healingIntention.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected ? current.filter((x: string) => x !== t) : [...current, t];
                                    handleChange('healingIntention', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-200'
                                  }`}
                               >
                                  {t}
                               </button>
                             );
                          })}
                          <div className="relative flex items-center">
                               <input 
                                   className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-dashed border-slate-300 text-slate-600 bg-transparent w-24 focus:w-40 transition-all outline-none focus:border-indigo-500 placeholder:text-slate-400"
                                   placeholder="+ OTRO"
                                   onKeyDown={(e) => {
                                       if(e.key === 'Enter') {
                                           const val = e.currentTarget.value.trim();
                                           if(val) {
                                               const current = formData.healingIntention ? formData.healingIntention.split(', ').filter((x: string) => x) : [];
                                               handleChange('healingIntention', [...current, val].join(', '));
                                               e.currentTarget.value = '';
                                           }
                                       }
                                   }}
                               />
                          </div>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Público y Necesidades</label>
                       <div className="flex flex-wrap gap-2">
                          {['Niños', 'Adolescentes', 'Estudiantes', 'Profesionales', 'Padres', 'Tercera Edad', 'Pacientes', 'Todo Público'].map(t => {
                             const isSelected = (formData.healingAudience || '').includes(t);
                             return (
                               <button
                                  key={t}
                                  onClick={() => {
                                    const current = formData.healingAudience ? formData.healingAudience.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected ? current.filter((x: string) => x !== t) : [...current, t];
                                    handleChange('healingAudience', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-200'
                                  }`}
                               >
                                  {t}
                               </button>
                             );
                          })}
                           <div className="relative flex items-center">
                               <input 
                                   className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-dashed border-slate-300 text-slate-600 bg-transparent w-24 focus:w-40 transition-all outline-none focus:border-indigo-500 placeholder:text-slate-400"
                                   placeholder="+ OTRO"
                                   onKeyDown={(e) => {
                                       if(e.key === 'Enter') {
                                           const val = e.currentTarget.value.trim();
                                           if(val) {
                                               const current = formData.healingAudience ? formData.healingAudience.split(', ').filter((x: string) => x) : [];
                                               handleChange('healingAudience', [...current, val].join(', '));
                                               e.currentTarget.value = '';
                                           }
                                       }
                                   }}
                               />
                           </div>
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'healing_mechanics' && isDigitalHealing && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className={`text-2xl font-black ${darkMode ? 'text-white border-slate-700' : 'text-slate-900 border-slate-100'} border-b-2 pb-4`}>Mecánicas Terapéuticas</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className={`text-[10px] font-black ${darkMode ? 'text-indigo-400' : 'text-indigo-800'} uppercase tracking-widest`}>Mecánicas de Interacción</label>
                          <button onClick={() => generateAI('text', 'healingMechanics', `Suggest gentle, therapeutic game mechanics for: ${formData.healingIntention}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Sugerir Mecánicas</button>
                       </div>
                       <div className="flex flex-wrap gap-2">
                          {['Respiración Guiada', 'Escaneo Corporal', 'Visualización', 'ASMR', 'Gratitud', 'Toque Rítmico', 'Exploración Zen', 'Puzzles Lentos', 'Jardinería Virtual', 'Arte Terapia'].map(t => {
                             const isSelected = (formData.healingMechanics || '').includes(t);
                             return (
                               <button
                                  key={t}
                                  onClick={() => {
                                    const current = formData.healingMechanics ? formData.healingMechanics.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected ? current.filter((x: string) => x !== t) : [...current, t];
                                    handleChange('healingMechanics', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected ? 'bg-teal-500 border-teal-500 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-teal-200'
                                  }`}
                               >
                                  {t}
                               </button>
                             );
                          })}
                           <div className="relative flex items-center">
                               <input 
                                   className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-dashed border-slate-300 text-slate-600 bg-transparent w-24 focus:w-40 transition-all outline-none focus:border-teal-500 placeholder:text-slate-400"
                                   placeholder="+ OTRO"
                                   onKeyDown={(e) => {
                                       if(e.key === 'Enter') {
                                           const val = e.currentTarget.value.trim();
                                           if(val) {
                                               const current = formData.healingMechanics ? formData.healingMechanics.split(', ').filter((x: string) => x) : [];
                                               handleChange('healingMechanics', [...current, val].join(', '));
                                               e.currentTarget.value = '';
                                           }
                                       }
                                   }}
                               />
                           </div>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Elementos de Progreso</label>
                       <div className="flex flex-wrap gap-2">
                          {['Crecimiento de Plantas', 'Limpieza del Entorno', 'Desbloqueo de Música', 'Colección de Recuerdos', 'Cambio de Estaciones', 'Constelaciones', 'Diario Visual'].map(t => {
                             const isSelected = (formData.healingProgress || '').includes(t);
                             return (
                               <button
                                  key={t}
                                  onClick={() => {
                                    const current = formData.healingProgress ? formData.healingProgress.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected ? current.filter((x: string) => x !== t) : [...current, t];
                                    handleChange('healingProgress', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected ? 'bg-teal-500 border-teal-500 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-teal-200'
                                  }`}
                               >
                                  {t}
                               </button>
                             );
                          })}
                           <div className="relative flex items-center">
                               <input 
                                   className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-dashed border-slate-300 text-slate-600 bg-transparent w-24 focus:w-40 transition-all outline-none focus:border-teal-500 placeholder:text-slate-400"
                                   placeholder="+ OTRO"
                                   onKeyDown={(e) => {
                                       if(e.key === 'Enter') {
                                           const val = e.currentTarget.value.trim();
                                           if(val) {
                                               const current = formData.healingProgress ? formData.healingProgress.split(', ').filter((x: string) => x) : [];
                                               handleChange('healingProgress', [...current, val].join(', '));
                                               e.currentTarget.value = '';
                                           }
                                       }
                                   }}
                               />
                           </div>
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'healing_immersion' && isDigitalHealing && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Inmersión Audiovisual</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Estética Visual</label>
                       <div className="flex flex-wrap gap-2">
                          {['Naturaleza Realista', 'Ilustración Botánica', 'Abstracto Suave', 'Geometría Sagrada', 'Low Poly Zen', 'Espacio Cósmico', 'Acuarela', 'Minimalismo', 'Tonos Pastel'].map(t => {
                             const isSelected = (formData.healingVisuals || '').includes(t);
                             return (
                               <button
                                  key={t}
                                  onClick={() => {
                                    const current = formData.healingVisuals ? formData.healingVisuals.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected ? current.filter((x: string) => x !== t) : [...current, t];
                                    handleChange('healingVisuals', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected ? 'bg-fuchsia-500 border-fuchsia-500 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-fuchsia-200'
                                  }`}
                               >
                                  {t}
                               </button>
                             );
                          })}
                           <div className="relative flex items-center">
                               <input 
                                   className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-dashed border-slate-300 text-slate-600 bg-transparent w-24 focus:w-40 transition-all outline-none focus:border-fuchsia-500 placeholder:text-slate-400"
                                   placeholder="+ OTRO"
                                   onKeyDown={(e) => {
                                       if(e.key === 'Enter') {
                                           const val = e.currentTarget.value.trim();
                                           if(val) {
                                               const current = formData.healingVisuals ? formData.healingVisuals.split(', ').filter((x: string) => x) : [];
                                               handleChange('healingVisuals', [...current, val].join(', '));
                                               e.currentTarget.value = '';
                                           }
                                       }
                                   }}
                               />
                           </div>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Diseño Sonoro (Acoustic Engine)</label>
                       <div className="flex flex-wrap gap-2">
                          {['Binaural Beats', 'Frecuencias Solfeggio', 'Lluvia', 'Oceano', 'Bosque', 'Piano', 'Cuerdas', 'Voz Guía', 'Ruido Blanco', 'Silencio Activo'].map(t => {
                             const isSelected = (formData.healingAudio || '').includes(t);
                             return (
                               <button
                                  key={t}
                                  onClick={() => {
                                    const current = formData.healingAudio ? formData.healingAudio.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected ? current.filter((x: string) => x !== t) : [...current, t];
                                    handleChange('healingAudio', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected ? 'bg-fuchsia-500 border-fuchsia-500 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-fuchsia-200'
                                  }`}
                               >
                                  {t}
                               </button>
                             );
                          })}
                           <div className="relative flex items-center">
                               <input 
                                   className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-dashed border-slate-300 text-slate-600 bg-transparent w-24 focus:w-40 transition-all outline-none focus:border-fuchsia-500 placeholder:text-slate-400"
                                   placeholder="+ OTRO"
                                   onKeyDown={(e) => {
                                       if(e.key === 'Enter') {
                                           const val = e.currentTarget.value.trim();
                                           if(val) {
                                               const current = formData.healingAudio ? formData.healingAudio.split(', ').filter((x: string) => x) : [];
                                               handleChange('healingAudio', [...current, val].join(', '));
                                               e.currentTarget.value = '';
                                           }
                                       }
                                   }}
                               />
                           </div>
                       </div>
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-xl text-center">
                       <p className="text-xs text-indigo-700 mb-2 font-bold">Usa el Acoustic Engine en el menú principal para generar el paisaje sonoro.</p>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'healing_flow' && isDigitalHealing && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Flujo Interactivo</h2>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <div className="flex justify-between">
                          <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Viaje del Usuario</label>
                          <button onClick={() => generateAI('text', 'healingFlow', `Describe a user journey flow for a digital healing game centered on: ${formData.healingIntention}`)} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Generar Flujo</button>
                       </div>
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-wrap gap-4 items-center">
                                {(formData.healingFlow ? formData.healingFlow.split(' -> ') : []).map((step: string, idx: number) => (
                                    <div key={idx} className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300">
                                        <div className="bg-indigo-50 border-2 border-slate-700 px-4 py-2 rounded-xl text-indigo-700 font-bold text-xs relative group">
                                            {step}
                                            <button 
                                                onClick={() => {
                                                    const current = formData.healingFlow.split(' -> ');
                                                    current.splice(idx, 1);
                                                    handleChange('healingFlow', current.join(' -> '));
                                                }}
                                                className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X size={10} />
                                            </button>
                                        </div>
                                        {idx < (formData.healingFlow ? formData.healingFlow.split(' -> ').length - 1 : 0) && (
                                            <ArrowRight size={16} className="text-indigo-300" />
                                        )}
                                    </div>
                                ))}
                                <div className="flex items-center gap-2">
                                    {formData.healingFlow && formData.healingFlow.length > 0 && <ArrowRight size={16} className="text-indigo-300" />}
                                    <div className="flex items-center gap-2">
                                        <input 
                                            id="new-step-input"
                                            placeholder="Nuevo paso..." 
                                            className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-600 w-32 focus:w-48 transition-all outline-none focus:border-indigo-500"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    const val = e.currentTarget.value.trim();
                                                    if (val) {
                                                        const current = formData.healingFlow ? formData.healingFlow.split(' -> ') : [];
                                                        handleChange('healingFlow', [...current, val].join(' -> '));
                                                        e.currentTarget.value = '';
                                                    }
                                                }
                                            }}
                                        />
                                        <button 
                                            onClick={() => {
                                                const input = document.getElementById('new-step-input') as HTMLInputElement;
                                                const val = input.value.trim();
                                                if (val) {
                                                    const current = formData.healingFlow ? formData.healingFlow.split(' -> ') : [];
                                                    handleChange('healingFlow', [...current, val].join(' -> '));
                                                    input.value = '';
                                                }
                                            }}
                                            className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                                * Escribe y presiona Enter para añadir pasos al viaje
                            </p>
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeSection === 'healing_impact' && isDigitalHealing && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                 <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Impacto y Feedback</h2>
                 <div className="space-y-6">
                    <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 flex gap-4">
                       <Heart className="text-rose-500 shrink-0" />
                       <div>
                          <h4 className="font-bold text-rose-800 text-sm">Validación Emocional</h4>
                          <p className="text-xs text-rose-700 mt-1">¿Cómo se siente el usuario después de la sesión? ¿Se cumplió la intención?</p>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Métricas de Bienestar</label>
                       <div className="flex flex-wrap gap-2">
                          {['Escala de Ánimo', 'Heart Rate (Simulado)', 'Tiempo en Calma', 'Frecuencia de Uso', 'Diario de Gratitud', 'Nivel de Ansiedad', 'Calidad de Sueño'].map(t => {
                             const isSelected = (formData.healingMetrics || '').includes(t);
                             return (
                               <button
                                  key={t}
                                  onClick={() => {
                                    const current = formData.healingMetrics ? formData.healingMetrics.split(', ').filter((x: string) => x) : [];
                                    const next = isSelected ? current.filter((x: string) => x !== t) : [...current, t];
                                    handleChange('healingMetrics', next.join(', '));
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    isSelected ? 'bg-rose-500 border-rose-500 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-rose-200'
                                  }`}
                               >
                                  {t}
                               </button>
                             );
                          })}
                           <div className="relative flex items-center">
                               <input 
                                   className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-dashed border-slate-300 text-slate-600 bg-transparent w-24 focus:w-40 transition-all outline-none focus:border-rose-500 placeholder:text-slate-400"
                                   placeholder="+ OTRO"
                                   onKeyDown={(e) => {
                                       if(e.key === 'Enter') {
                                           const val = e.currentTarget.value.trim();
                                           if(val) {
                                               const current = formData.healingMetrics ? formData.healingMetrics.split(', ').filter((x: string) => x) : [];
                                               handleChange('healingMetrics', [...current, val].join(', '));
                                               e.currentTarget.value = '';
                                           }
                                       }
                                   }}
                               />
                           </div>
                       </div>
                    </div>
                 </div>
              </div>
           )}


          {/* --- GENERIC EBOOK SECTIONS: STRUCTURE (Chapters & Front/Back Matter) --- */}
          {!isIllustratedBook && !isColoringBook && !isStorybook && !isManual && !isGame && !isDigitalHealing && activeSection === 'structure' && (
             <div className="h-full w-full animate-in fade-in duration-300 flex flex-col">
                {activeChapterIndex !== -1 && formData.chapters && formData.chapters[activeChapterIndex] ? (
                   <div className="flex-1 flex flex-col bg-slate-50 relative overflow-hidden">
                       <div className={`p-4 border-b ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} flex justify-between items-center shrink-0`}>
                          <div className="flex-1">
                              <input 
                                 value={formData.chapters[activeChapterIndex].title} 
                                 onChange={(e) => handleChapterChange(activeChapterIndex, 'title', e.target.value)}
                                 className={`bg-transparent font-black ${darkMode ? 'text-white' : 'text-slate-900'} outline-none w-full text-xl`}
                                 placeholder={`Título Capítulo ${activeChapterIndex + 1}`}
                                 onFocus={(e) => e.target.select()}
                              />
                          </div>
                          <button 
                              onClick={() => {
                                  if (confirm('¿Eliminar este capítulo?')) {
                                      removeChapter(activeChapterIndex);
                                      setActiveChapterIndex(Math.max(0, activeChapterIndex - 1));
                                  }
                              }} 
                              className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                              <Trash2 size={16}/>
                          </button>
                       </div>
                       <RichTextEditor 
                           value={formData.chapters[activeChapterIndex].content}
                           onChange={(val: string) => handleChapterChange(activeChapterIndex, 'content', val)}
                           className="flex-1 overflow-hidden" 
                           darkMode={darkMode}
                           onGenerateAI={() => generateAI('text', `chapter-${activeChapterIndex}`, `Chapter Title: ${formData.chapters[activeChapterIndex].title}`, activeChapterIndex)}
                           isGeneratingAI={isGenerating === `chapter-${activeChapterIndex}`}
                           placeholder="Escribe el contenido del capítulo aquí..."
                        />
                   </div>
                ) : ['synopsis', 'rightsReserved', 'acknowledgments', 'disclaimer', 'tableOfContents', 'introduction', 'epilogue', 'conclusion'].includes(contentView) ? (
                    <div className="flex-1 flex flex-col bg-slate-50 relative overflow-hidden">
                        <div className={`p-4 border-b ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} flex justify-between items-center shrink-0`}>
                            <h2 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} uppercase tracking-tight`}>
                                {(() => {
                                    const labels: Record<string, string> = {
                                        synopsis: 'Sinopsis',
                                        rightsReserved: 'Derechos Reservados',
                                        acknowledgments: 'Agradecimientos',
                                        disclaimer: 'Descargo de Responsabilidad',
                                        tableOfContents: 'Índice',
                                        introduction: 'Introducción',
                                        epilogue: 'Epílogo',
                                        conclusion: 'Conclusión'
                                    };
                                    return labels[contentView] || contentView;
                                })()}
                            </h2>
                        </div>
                        <RichTextEditor 
                            value={formData[contentView] || ''} 
                            onChange={(val: string) => handleChange(contentView, val)}
                            className="flex-1 overflow-hidden"
                            darkMode={darkMode}
                            onGenerateAI={() => generateAI('text', contentView, `${contentView} for the book`)}
                            isGeneratingAI={isGenerating === contentView}
                            placeholder={`Escribe el contenido de ${contentView} aquí...`}
                        />
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center p-12 opacity-50">
                        <Layers size={48} className={`text-slate-300 ${darkMode ? 'opacity-20' : ''} mb-4`} />
                        <p className={`text-slate-400 font-bold mb-4 ${darkMode ? 'text-slate-600' : ''}`}>Selecciona o crea un capítulo</p>
                    </div>
                )}
             </div>
          )}



          {!isIllustratedBook && !isColoringBook && !isStorybook && !isManual && !isGame && !isDigitalHealing && activeSection === 'media' && (
             <div className="space-y-8 max-w-2xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Portada & Contraportada</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
                   {/* Front Cover */}
                   <div className="space-y-4 w-60">
                      <h4 className="text-sm font-black text-slate-400 uppercase text-center">Portada</h4>
                      <div className="aspect-2/3 bg-slate-950 rounded-2xl overflow-hidden border-2 border-dashed border-slate-700 flex items-center justify-center relative group shadow-sm hover:shadow-md transition-all">
                         {formData.frontCover ? (
                           <img src={formData.frontCover} alt="Front Cover" className="w-full h-full object-cover" />
                         ) : (
                           <div className="text-slate-400 flex flex-col items-center">
                             <ImageIcon size={32} className="mb-2 opacity-50" />
                             <span className="text-[9px] uppercase font-bold">Sin Imagen</span>
                           </div>
                         )}
                         <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-3">
                            <label className="cursor-pointer px-4 py-2 bg-white text-slate-900 rounded-lg text-[10px] font-black uppercase hover:bg-slate-100 shadow-lg scale-90 hover:scale-100 transition-all">
                               <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'frontCover')} />
                               <Upload size={14} className="inline mr-1" /> Subir
                            </label>
                            <button onClick={() => generateAI('image', 'frontCover')} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase hover:bg-indigo-500 shadow-lg scale-90 hover:scale-100 transition-all">
                               <Sparkles size={14} className="inline mr-1" /> Generar IA
                            </button>
                         </div>
                      </div>
                   </div>
                      
                   {/* Back Cover */}
                   <div className="space-y-4 w-60">
                      <h4 className="text-sm font-black text-slate-400 uppercase text-center">Contraportada</h4>
                      <div className="aspect-2/3 bg-slate-950 rounded-2xl overflow-hidden border-2 border-dashed border-slate-700 flex items-center justify-center relative group shadow-sm hover:shadow-md transition-all">
                         {formData.backCover ? (
                           <img src={formData.backCover} alt="Back Cover" className="w-full h-full object-cover" />
                         ) : (
                           <div className="text-slate-400 flex flex-col items-center">
                             <ImageIcon size={32} className="mb-2 opacity-50" />
                             <span className="text-[9px] uppercase font-bold">Sin Imagen</span>
                           </div>
                         )}
                         <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-3">
                            <label className="cursor-pointer px-4 py-2 bg-white text-slate-900 rounded-lg text-[10px] font-black uppercase hover:bg-slate-100 shadow-lg scale-90 hover:scale-100 transition-all">
                               <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'backCover')} />
                               <Upload size={14} className="inline mr-1" /> Subir
                            </label>
                            <button onClick={() => generateAI('image', 'backCover')} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase hover:bg-indigo-500 shadow-lg scale-90 hover:scale-100 transition-all">
                               <Sparkles size={14} className="inline mr-1" /> Generar IA
                            </button>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}
           {!isIllustratedBook && !isColoringBook && !isStorybook && !isManual && !isGame && !isDigitalHealing && activeSection === 'extras' && (
             <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Contenido Extra y Legal</h2>
                
                <div className="space-y-2">
                   <div className="flex justify-between">
                      <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Extras / Bonus</label>
                      <button onClick={() => generateAI('text', 'extras', 'Bonus content for the book')} className="text-indigo-500 hover:underline text-[9px] font-bold uppercase flex items-center gap-1"><Wand2 size={10}/> Generar</button>
                   </div>
                   <textarea 
                     value={formData.extras} 
                     onChange={e => handleChange('extras', e.target.value)}
                     className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[150px] outline-none focus:border-indigo-500 transition-all"
                     placeholder="Material adicional, enlaces, recursos..."
                   />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Créditos</label>
                       <textarea 
                         value={formData.credits} 
                         onChange={e => handleChange('credits', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[150px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="Autores, editores, colaboradores..."
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Información Legal</label>
                       <textarea 
                         value={formData.legal} 
                         onChange={e => handleChange('legal', e.target.value)}
                         className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-slate-600 min-h-[150px] outline-none focus:border-indigo-500 transition-all"
                         placeholder="ISBN, Depósito legal, advertencias..."
                       />
                    </div>
                </div>
             </div>
          )}


          {activeSection === 'export' && (
            <div className="space-y-8 max-w-3xl mx-auto animate-in slide-in-from-right-4 duration-300">
               <h2 className="text-2xl font-black text-white border-b-2 border-slate-700 pb-4">Exportar Proyecto</h2>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-2xl border-2 hover:border-indigo-500 transition-all cursor-pointer group`}>
                     <div className="flex items-center justify-between mb-4">
                        <FileText size={32} className={`${darkMode ? 'text-slate-600' : 'text-slate-300'} group-hover:text-red-500 transition-colors`} />
                        <div className={`w-5 h-5 rounded-full border-2 ${darkMode ? 'border-slate-700' : 'border-slate-300'} group-hover:border-indigo-500`} />
                     </div>
                     <h3 className={`font-black ${darkMode ? 'text-white' : 'text-slate-900'} text-lg`}>Formato PDF</h3>
                     <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} mt-1`}>Ideal para impresión y distribución digital fija. Mantiene el diseño exacto.</p>
                  </div>

                  <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-2xl border-2 hover:border-indigo-500 transition-all cursor-pointer group`}>
                     <div className="flex items-center justify-between mb-4">
                        <BookOpen size={32} className={`${darkMode ? 'text-slate-600' : 'text-slate-300'} group-hover:text-emerald-500 transition-colors`} />
                        <div className={`w-5 h-5 rounded-full border-2 ${darkMode ? 'border-slate-700' : 'border-slate-300'} group-hover:border-indigo-500`} />
                     </div>
                     <h3 className={`font-black ${darkMode ? 'text-white' : 'text-slate-900'} text-lg`}>Formato EPUB</h3>
                     <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} mt-1`}>Estándar para e-readers (Kindle, Apple Books). Texto reflowable.</p>
                  </div>

                  <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-2xl border-2 hover:border-indigo-500 transition-all cursor-pointer group`}>
                     <div className="flex items-center justify-between mb-4">
                        <Target size={32} className={`${darkMode ? 'text-slate-600' : 'text-slate-300'} group-hover:text-amber-500 transition-colors`} />
                        <div className={`w-5 h-5 rounded-full border-2 ${darkMode ? 'border-slate-700' : 'border-slate-300'} group-hover:border-indigo-500`} />
                     </div>
                     <h3 className={`font-black ${darkMode ? 'text-white' : 'text-slate-900'} text-lg`}>Formato MOBI</h3>
                     <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} mt-1`}>Compatible con dispositivos Amazon Kindle antiguos.</p>
                  </div>

                  <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-2xl border-2 hover:border-indigo-500 transition-all cursor-pointer group`}>
                     <div className="flex items-center justify-between mb-4">
                        <Layout size={32} className={`${darkMode ? 'text-slate-600' : 'text-slate-300'} group-hover:text-blue-500 transition-colors`} />
                        <div className={`w-5 h-5 rounded-full border-2 ${darkMode ? 'border-slate-700' : 'border-slate-300'} group-hover:border-indigo-500`} />
                     </div>
                     <h3 className={`font-black ${darkMode ? 'text-white' : 'text-slate-900'} text-lg`}>HTML5 / Web</h3>
                     <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} mt-1`}>Versión interactiva para publicar en la web.</p>
                  </div>
                </div>

                 <div className={`pt-6 border-t ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                    <div className="flex justify-end gap-4">
                       <button className={`px-6 py-3 ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'} border-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all`}>Vista Previa</button>
                       <button className={`px-8 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg ${darkMode ? 'shadow-indigo-900/40' : 'shadow-indigo-200'} hover:bg-indigo-700 flex items-center gap-2 transition-all`}>
                          <Upload size={16} /> Exportar Ahora
                       </button>
                    </div>
                 </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
