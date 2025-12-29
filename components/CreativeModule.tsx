
import React, { useState, useMemo } from 'react';
import { 
  Book, 
  Palette, 
  Sparkles, 
  Gamepad2, 
  BookOpen, 
  FileText, 
  ChevronRight, 
  Wand2,
  Layers,
  ArrowLeft,
  Plus,
  Trash2,
  Edit3,
  X,
  Target,
  Layout,
  CheckCircle2,
  Zap,
  Info,
  Clock,
  ArrowRight,
  Image as ImageIcon,
  ShieldCheck,
  Heart,
  AlertTriangle,
  AlignLeft,
  ListOrdered,
  Loader2,
  Type,
  Maximize2,
  Save,
  PenLine,
  FileEdit,
  Check,
  Bold,
  Italic,
  List as ListIcon,
  Quote,
  Heading1,
  Heading2,
  Eye,
  Wand,
  Music
} from 'lucide-react';
import { Project, ProjectType, Task, TaskStatus, Priority } from '../types';
import { CreativeStudioModal } from './CreativeStudioModal';

import { aiService } from '../services/aiBackend';

interface Chapter {
  title: string;
  content: string;
}

interface CreativeModuleProps {
  projects: Project[];
  onStartProject: (type: ProjectType) => void;
  onDeleteProject: (id: string) => void;
  onEditProject: (p: Partial<Project>) => void;
  onSelectProject: (p: Project) => void;
  onCreateManualProject: (p: Partial<Project>) => void;
  theme: any;
  onUpdateManualProject?: (id: string, p: Partial<Project>) => void;
  darkMode?: boolean;
}

const CREATIVE_SUBMODULES = [
  {
    id: ProjectType.EBOOK,
    title: 'Ebooks',
    description: 'Libros digitales estructurados.',
    icon: Book,
    color: 'bg-blue-500',
    lightColor: 'bg-blue-50',
    textColor: 'text-blue-600',
    workflow: ['Investigación', 'Estructura de Capítulos', 'Redacción de Borrador', 'Revisión Editorial', 'Maquetación Digital']
  },
  {
    id: ProjectType.ILLUSTRATED_BOOK,
    title: 'Libros Ilustrados',
    description: 'Diseño conceptual visual.',
    icon: Palette,
    color: 'bg-purple-500',
    lightColor: 'bg-purple-50',
    textColor: 'text-purple-600',
    workflow: ['Moodboard Visual', 'Bocetos Iniciales', 'Arte Final', 'Diseño de Portada', 'Exportación de Archivos']
  },
  {
    id: ProjectType.COLORING_BOOK,
    title: 'Para Colorear',
    description: 'Prompts line-art y estructura.',
    icon: Sparkles,
    color: 'bg-amber-500',
    lightColor: 'bg-amber-50',
    textColor: 'text-amber-600',
    workflow: ['Selección de Temática', 'Generación de Line-Art', 'Numeración de Páginas', 'Diseño de Portada', 'Compilación PDF']
  },
  {
    id: ProjectType.STORYBOOK,
    title: 'Storybooks',
    description: 'Cuentos con arcos definidos.',
    icon: BookOpen,
    color: 'bg-rose-500',
    lightColor: 'bg-rose-50',
    textColor: 'text-rose-600',
    workflow: ['Diseño de Personajes', 'Arcos Narrativos', 'Escaleta de Escenas', 'Narrativa Final', 'Pulido Literario']
  },
  {
    id: ProjectType.MANUAL,
    title: 'Manuales',
    description: 'Guías técnicas paso a paso.',
    icon: FileText,
    color: 'bg-emerald-500',
    lightColor: 'bg-emerald-50',
    textColor: 'text-emerald-600',
    workflow: ['Definición de Alcance', 'Recolección de Datos', 'Borrador Paso a Paso', 'Revisión Técnica', 'Diagramación Visual']
  },
  {
    id: ProjectType.GAME,
    title: 'Juegos',
    description: 'Mecánicas lúdicas y gamificación.',
    icon: Gamepad2,
    color: 'bg-indigo-500',
    lightColor: 'bg-indigo-50',
    textColor: 'text-indigo-600',
    workflow: ['Concepto de Juego', 'Mecánicas Base', 'Diseño de Niveles', 'Prototipado', 'QA y Balanceo']
  },
  {
    id: ProjectType.DIGITAL_HEALING_GAME,
    title: 'Sanación Digital',
    description: 'Experiencias interactivas terapéuticas.',
    icon: Heart,
    color: 'bg-rose-600',
    lightColor: 'bg-rose-50',
    textColor: 'text-rose-600',
    workflow: ['Intención Terapéutica', 'Diseño de Flujo', 'Inmersión Audiovisual', 'Interacción Consciente', 'Pruebas de Impacto']
  }
];

const AI_ENGINES = [
  {
    id: 'reasoning',
    title: 'Reasoning Forge',
    description: 'Motor de lógica, narrativa compleja y estructuración de ideas.',
    icon: Zap,
    color: 'bg-indigo-600',
    lightColor: 'bg-indigo-50',
    textColor: 'text-indigo-600'
  },
  {
    id: 'visual',
    title: 'Visual Studio',
    description: 'Generación de arte conceptual, portadas y assets visuales.',
    icon: ImageIcon,
    color: 'bg-purple-600',
    lightColor: 'bg-purple-50',
    textColor: 'text-purple-600'
  },
  {
    id: 'acoustic',
    title: 'Acoustic Engine',
    description: 'Composición de paisajes sonoros, voces y música ambiental.',
    icon: Music,
    color: 'bg-emerald-600',
    lightColor: 'bg-emerald-50',
    textColor: 'text-emerald-600'
  }
];

const ProjectPreviewModal = ({ project, onClose, onEdit, darkMode }: any) => {
  if (!project) return null;
  const meta = project.metadata || {};

  return (
    <div className={`fixed inset-0 z-100 flex items-center justify-center ${darkMode ? 'bg-slate-950/60' : 'bg-slate-900/60'} backdrop-blur-sm p-4 animate-in fade-in duration-200`}>
       <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border w-full max-w-5xl h-[85vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl relative`}>
          
          <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md transition-all">
             <X size={20} />
          </button>

          {/* Header with Cover Background if available */}
          <div className="relative h-64 bg-slate-900 shrink-0 group">
             {meta.frontCover ? (
                <img src={meta.frontCover} className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity duration-700" />
             ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-800">
                   <BookOpen size={64} className="text-slate-700" />
                </div>
             )}
             <div className={`absolute inset-0 bg-linear-to-t ${darkMode ? 'from-slate-900' : 'from-white'} via-transparent to-transparent opacity-90`} />
             <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col justify-end">
                <div className="flex justify-between items-end">
                   <div>
                      <div className="flex items-center gap-2 mb-3">
                         <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-indigo-500/30">
                           {project.type}
                         </span>
                         <span className="px-3 py-1 bg-slate-800/80 backdrop-blur-sm text-white text-[10px] font-black uppercase tracking-widest rounded-full border border-slate-600">
                           {project.status === 'Active' ? 'En Producción' : project.status}
                         </span>
                      </div>
                      <h2 className={`text-4xl md:text-5xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tight leading-none mb-2 drop-shadow-sm`}>{project.title}</h2>
                      <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'} max-w-2xl text-shadow`}>{meta.description || project.description}</p>
                   </div>
                   
                   <button 
                     onClick={onEdit}
                     className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-200 transition-all flex items-center gap-3 transform hover:-translate-y-1"
                   >
                      <Edit3 size={16} /> Abrir Studio
                   </button>
                </div>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto relative">
            <div className={`max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-12 ${darkMode ? 'bg-slate-900' : 'bg-transparent'}`}>
               
               {/* Main Content: Chapters & Preview */}
               <div className="lg:col-span-8 space-y-10">
                  
                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-4">
                     <div className={`p-5 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} rounded-2xl border flex flex-col items-center justify-center text-center`}>
                        <span className={`text-3xl font-black ${darkMode ? 'text-white' : 'text-slate-800'}`}>{meta.chapters?.length || 0}</span>
                        <span className={`text-[9px] font-black uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'} tracking-widest`}>Capítulos</span>
                     </div>
                     <div className={`p-5 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} rounded-2xl border flex flex-col items-center justify-center text-center`}>
                        <span className={`text-3xl font-black ${darkMode ? 'text-white' : 'text-slate-800'}`}>{meta.pageCount || 'N/A'}</span>
                        <span className={`text-[9px] font-black uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'} tracking-widest`}>Páginas Est.</span>
                     </div>
                     <div className={`p-5 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} rounded-2xl border flex flex-col items-center justify-center text-center`}>
                        <span className={`text-3xl font-black ${darkMode ? 'text-white' : 'text-slate-800'}`}>{project.progress}%</span>
                        <span className={`text-[9px] font-black uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'} tracking-widest`}>Completado</span>
                     </div>
                  </div>

                  {meta.chapters && meta.chapters.length > 0 ? (
                     <div>
                       <div className="flex items-center gap-3 mb-2">
                          <ListOrdered size={20} className="text-indigo-600" />
                          <h3 className={`text-lg font-black ${darkMode ? 'text-white' : 'text-slate-800'} uppercase tracking-tight`}>Índice de Contenidos</h3>
                       </div>
                       <div className="space-y-1">
                           {meta.chapters.map((c: any, i: number) => (
                             <div key={i} className={`group ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-xl border px-3 py-1.5 hover:border-blue-500 hover:shadow-md transition-all cursor-default`}>
                                <div className="flex justify-between items-center">
                                   <div className="flex items-center gap-2">
                                      <span className={`w-5 h-5 rounded-md ${darkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'} font-black flex items-center justify-center text-[10px]`}>{i + 1}</span>
                                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-800'} text-sm leading-none`}>{c.title}</h4>
                                   </div>
                                </div>
                             </div>
                          ))}
                       </div>
                     </div>
                  ) : (
                     <div className={`p-12 text-center ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'} rounded-3xl border-2 border-dashed`}>
                        <Layers className={`mx-auto ${darkMode ? 'text-slate-700' : 'text-slate-300'} mb-4`} size={48} />
                        <h3 className={`${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold`}>Sin capítulos definidos</h3>
                        <p className={`text-xs ${darkMode ? 'text-slate-600' : 'text-slate-400'} mt-1`}>Abre el estudio para comenzar a escribir.</p>
                     </div>
                  )}
               </div>

               {/* Sidebar Info */}
               <div className="lg:col-span-4 space-y-8">
                   {meta.frontCover && (
                      <div className="aspect-2/3 w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-white transform rotate-1 hover:rotate-0 transition-transform duration-500">
                         <img src={meta.frontCover} className="w-full h-full object-cover" />
                      </div>
                   )}
                                      <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} p-6 rounded-3xl border space-y-6`}>
                      <h4 className={`font-black ${darkMode ? 'text-slate-300' : 'text-slate-800'} uppercase tracking-widest text-xs border-b ${darkMode ? 'border-slate-700' : 'border-slate-200'} pb-2`}>Ficha Técnica</h4>
                      
                      <div className="space-y-4">
                         <div>
                            <span className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest block mb-1`}>Audiencia Objetivo</span>
                            <p className={`font-bold ${darkMode ? 'text-slate-300' : 'text-slate-700'} flex items-center gap-2`}><Target size={14} className="text-indigo-500"/> {meta.audience || 'No definida'}</p>
                         </div>
                         <div>
                            <span className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest block mb-1`}>Estrategia</span>
                            <p className={`font-bold ${darkMode ? 'text-slate-300' : 'text-slate-700'} flex items-center gap-2`}><Zap size={14} className="text-amber-500"/> {meta.distributionStrategy || 'No definida'}</p>
                         </div>
                         <div>
                             <span className={`text-[9px] font-black ${darkMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest block mb-1`}>Derechos</span>
                             <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-500'} leading-snug`}>{meta.rightsReserved}</p>
                         </div>
                      </div>
                   </div>

                   <div className="bg-indigo-900 p-6 rounded-3xl text-white relative overflow-hidden">
                       <Sparkles className="absolute top-4 right-4 text-indigo-700 opacity-20" size={120} />
                       <h4 className="font-black uppercase tracking-widest text-xs mb-4 relative z-10">IA Assistant</h4>
                       <p className="text-xs font-medium text-indigo-200 mb-4 relative z-10"> Usa los motores de IA para expandir este proyecto.</p>
                       <div className="flex flex-wrap gap-2 relative z-10">
                          {AI_ENGINES.map(e => (
                             <div key={e.id} className="px-2 py-1 bg-indigo-800/50 rounded-lg text-[9px] font-bold uppercase border border-indigo-700/50">
                                {e.title}
                             </div>
                          ))}
                       </div>
                   </div>
               </div>
            </div>
          </div>
       </div>
    </div>
  );
};

export const CreativeModule: React.FC<CreativeModuleProps> = ({ 
  projects, onStartProject, onDeleteProject, onEditProject, onSelectProject, onCreateManualProject, onUpdateManualProject, theme, darkMode
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProjectType | null>(null);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('identity');
  const [isAIGenerating, setIsAIGenerating] = useState<string | null>(null);
  const [activeEngine, setActiveEngine] = useState<string | null>(null);
  const [engineInput, setEngineInput] = useState('');
  const [engineOutput, setEngineOutput] = useState('');
  const [isEngineProcessing, setIsEngineProcessing] = useState(false);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  const [manualProjectData, setManualProjectData] = useState({
    id: undefined as string | undefined,
    title: '',
    subtitle: '',
    description: '',
    type: ProjectType.GENERIC,
    workflow: [] as string[],
    frontCover: '',
    backCover: '',
    // Technical Sheet
    author: '',
    publisher: '',
    language: 'Español',
    publicationDate: '',
    isbn: '',
    keywords: '',
    style: '',
    rights: '© 2025 Todos los derechos reservados.',
    rightsReserved: '© 2025 Todos los derechos reservados.',
    
    acknowledgments: '',
    disclaimer: '',
    introduction: '',
    chapters: [] as Chapter[],
    epilogue: '',
    conclusion: ''
  });

  const filteredProjects = useMemo(() => {
    return projects.filter(p => p.type === selectedCategory);
  }, [projects, selectedCategory]);

  const activeSubmodule = useMemo(() => 
    CREATIVE_SUBMODULES.find(s => s.id === (selectedCategory || manualProjectData.type)), [selectedCategory, manualProjectData.type]
  );

  const handleOpenStudio = (type: ProjectType, existingProject?: Project) => {
    const submodule = CREATIVE_SUBMODULES.find(s => s.id === type);
    if (existingProject) {
      const meta = existingProject.metadata || {};
      setManualProjectData({
        id: existingProject.id,
        title: existingProject.title,
        subtitle: meta.subtitle || '',
        description: existingProject.description,
        type: existingProject.type,
        workflow: submodule ? [...submodule.workflow] : [],
        frontCover: meta.frontCover || '',
        backCover: meta.backCover || '',
        
        // Technical Sheet Mapping
        author: meta.author || '',
        publisher: meta.publisher || '',
        language: meta.language || 'Español',
        publicationDate: meta.publicationDate || '',
        isbn: meta.isbn || '',
        keywords: meta.keywords || '',
        style: meta.style || '',
        rights: meta.rights || meta.rightsReserved || '© 2025 Todos los derechos reservados.',
        rightsReserved: meta.rightsReserved || '© 2025 Todos los derechos reservados.',
        
        acknowledgments: meta.acknowledgments || '',
        disclaimer: meta.disclaimer || '',
        introduction: meta.introduction || '',
        chapters: meta.chapters || [{ title: 'Capítulo 1', content: '' }],
        epilogue: meta.epilogue || '',
        conclusion: meta.conclusion || '',
        
        // Illustrated Book specific
        purpose: meta.purpose || 'Entretenimiento',
        audience: meta.audience || 'Niños',
        narrativeScript: meta.narrativeScript || '',
        values: meta.values || '',
        tone: meta.tone || '',
        finalText: meta.finalText || '',
        artStyle: meta.artStyle || '',
        palette: meta.palette || '',
        characters: meta.characters || '',
        pageCount: meta.pageCount || 32,
        format: meta.format || '',
        layoutDistribution: meta.layoutDistribution || '',
        distributionStrategy: meta.distributionStrategy || 'Autoedición',
        launchNotes: meta.launchNotes || '',
        // Coloring Book specific
        themes: meta.themes || 'Mandalas',
        lineStyle: meta.lineStyle || '',
        complexity: meta.complexity || 'Media',
        technique: meta.technique || '',
        layoutType: meta.layoutType || 'Individual',
        includeIntro: meta.includeIntro || false
      } as any);
    } else {
      setManualProjectData({
        id: undefined,
        title: '',
        subtitle: '',
        description: '',
        type: type,
        workflow: submodule ? [...submodule.workflow] : [],
        frontCover: '',
        backCover: '',
        
        // Defaults
        author: '',
        publisher: '',
        language: 'Español',
        publicationDate: '',
        isbn: '',
        keywords: '',
        style: '',
        rights: '© 2025 Todos los derechos reservados.',
        rightsReserved: '© 2025 Todos los derechos reservados.',

        acknowledgments: '',
        disclaimer: '',
        introduction: '',
        chapters: [{ title: 'Capítulo 1', content: '' }],
        epilogue: '',
        conclusion: '',
        
        // Illustrated Book specific
        purpose: 'Entretenimiento',
        audience: 'Niños',
        narrativeScript: '',
        values: '',
        tone: '',
        finalText: '',
        artStyle: '',
        palette: '',
        characters: '',
        pageCount: 32,
        format: '',
        layoutDistribution: '',
        distributionStrategy: 'Autoedición',
        launchNotes: '',
        // Coloring Book specific
        themes: 'Mandalas',
        lineStyle: '',
        complexity: 'Media',
        technique: '',
        layoutType: 'Individual',
        includeIntro: false
      } as any);
    }
    setActiveSection('identity');
    setIsManualModalOpen(true);
  };

  const generateAIImage = async (field: 'frontCover' | 'backCover') => {
    if (!manualProjectData.title) return;
    setIsAIGenerating(field);
    try {
      const prompt = `Cover design for a "${manualProjectData.type}" titled "${manualProjectData.title}". Description: ${manualProjectData.description}. High quality, artistic style.`;
      const imageData = await aiService.generateImage(prompt, 'gemini', 'gemini-2.5-flash-image');
      if (imageData) {
         setManualProjectData(prev => ({ ...prev, [field]: imageData }));
      }
    } catch (e) { console.error(e); } finally { setIsAIGenerating(null); }
  };

  const generateAIContent = async (context: string, targetField: string, index?: number) => {
    setIsAIGenerating(targetField + (index !== undefined ? index : ''));
    try {
      const prompt = `Write a professional ${context} for a ${manualProjectData.type} titled "${manualProjectData.title}". Context/Theme: ${manualProjectData.description}. Output only the content.`;
      const text = await aiService.generateText(prompt, 'gemini', 'gemini-2.0-flash-exp'); 
      if (index !== undefined) {
        const nc = [...manualProjectData.chapters];
        nc[index].content = text;
        setManualProjectData({ ...manualProjectData, chapters: nc });
      } else {
        setManualProjectData(prev => ({ ...prev, [targetField]: text }));
      }
    } catch (e) { console.error(e); } finally { setIsAIGenerating(null); }
  };

  const persistProjectData = (data: any, isDraft: boolean = false) => {
    let tasks: Task[] = (data.workflow || []).map((w: string, i: number) => ({
      id: `task-${Date.now()}-${i}`,
      title: w,
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      subtasks: []
    }));

    if (data.id && onUpdateManualProject) {
      onUpdateManualProject(data.id, {
        title: data.title || (isDraft ? 'Borrador sin título' : 'Proyecto Actualizado'),
        description: data.description,
        type: data.type,
        tasks: tasks.length > 0 ? tasks : undefined,
        status: isDraft ? 'Planned' : 'Active',
        metadata: { ...data }
      });
    } else {
      onCreateManualProject({
        id: data.id, // Should be undefined for new
        title: data.title || (isDraft ? 'Borrador sin título' : 'Nuevo Proyecto'),
        description: data.description,
        type: data.type,
        tasks,
        status: isDraft ? 'Planned' : 'Active',
        metadata: { ...data }
      });
    }
    setIsManualModalOpen(false);
  };

  const SidebarItem = ({ id, label, icon: Icon, isComplete }: any) => (
    <button 
      onClick={() => setActiveSection(id)}
      className={`w-full flex items-center justify-between p-5 rounded-2xl transition-all ${
        activeSection === id ? 'bg-white shadow-xl scale-105 border border-slate-100' : 'hover:bg-white/50 text-slate-500'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-2.5 rounded-xl ${activeSection === id ? activeSubmodule?.lightColor + ' ' + activeSubmodule?.textColor : 'bg-slate-100 text-slate-400'}`}>
          <Icon size={18} />
        </div>
        <span className={`text-[10px] font-black uppercase tracking-widest ${activeSection === id ? 'text-slate-800' : ''}`}>{label}</span>
      </div>
      {isComplete && <CheckCircle2 size={14} className="text-emerald-500" />}
    </button>
  );

  const MagicWandBtn = ({ onClick, isGenerating, label = "Generar con IA" }: any) => (
    <button 
      onClick={onClick}
      disabled={isGenerating}
      className={`flex items-center gap-2 px-3 py-1.5 ${darkMode ? 'bg-indigo-900/40 text-indigo-400 hover:bg-indigo-900/60' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'} rounded-lg text-[9px] font-black uppercase tracking-widest transition-all disabled:opacity-50`}
    >
      {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
      {label}
    </button>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {selectedCategory ? (
        <>
          <header className={`flex items-center justify-between p-4 rounded-3xl border backdrop-blur-sm transition-all duration-500 ${darkMode ? 'bg-[#131823]/50 border-slate-700' : 'bg-white/50 border-slate-200'}`}>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedCategory(null)} 
                className={`p-2.5 ${darkMode ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-400' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-500'} border rounded-xl hover:text-indigo-400 transition-all shadow-sm`}
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                 <h2 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-800'} tracking-tight flex items-center gap-2 uppercase`}>
                  {activeSubmodule && React.createElement(activeSubmodule.icon, { size: 20, className: activeSubmodule.textColor })}
                  {activeSubmodule?.title}
                </h2>
                <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'} font-black uppercase tracking-widest`}>Estudio de Producción • {filteredProjects.length} Ítems</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <button 
                onClick={() => handleOpenStudio(selectedCategory)} 
                className={`px-6 py-2.5 ${darkMode ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'} border rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center gap-2`}
              >
                <Plus size={14} /> Crear Nuevo
              </button>
              <button 
                onClick={() => onStartProject(selectedCategory)} 
                className={`px-6 py-2.5 ${activeSubmodule?.color || 'bg-indigo-600'} text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2 transition-all hover:brightness-110 active:scale-95`}
              >
                <Sparkles size={14} /> Forja IA
              </button>
            </div>
          </header>

          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProjects.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => {
                     // For Ebooks (and potentially others), open preview. Otherwise default select behavior
                     if (selectedCategory === ProjectType.EBOOK) {
                        setPreviewProject(p);
                     } else {
                        onSelectProject(p);
                     }
                  }}
                  className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-3xl border hover:shadow-xl hover:border-indigo-500 transition-all duration-300 group cursor-pointer overflow-hidden flex flex-col h-full shadow-sm`}
                >
                  {p.metadata?.frontCover ? (
                    <img src={p.metadata.frontCover} className="h-32 w-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Cover" />
                  ) : (
                    <div className={`h-20 ${activeSubmodule?.lightColor} flex items-center justify-center`}>
                      {activeSubmodule && React.createElement(activeSubmodule.icon, { size: 24, className: "opacity-20" })}
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                         <div className={`px-1.5 py-0.5 rounded-md text-[7px] font-black uppercase tracking-widest ${activeSubmodule?.lightColor} ${activeSubmodule?.textColor}`}>{p.type}</div>
                         <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                           <button onClick={(e) => { e.stopPropagation(); handleOpenStudio(p.type, p); }} className={`p-1.5 ${darkMode ? 'bg-slate-700 text-slate-300 hover:text-indigo-400 border-slate-600' : 'bg-white text-slate-400 hover:text-indigo-600 border-slate-100'} rounded-lg border shadow-sm`}><Edit3 size={12}/></button>
                           <button onClick={(e) => { e.stopPropagation(); onDeleteProject(p.id); }} className={`p-1.5 ${darkMode ? 'bg-slate-700 text-slate-300 hover:text-rose-400 border-slate-600' : 'bg-white text-slate-400 hover:text-rose-500 border-slate-100'} rounded-lg border shadow-sm`}><Trash2 size={12}/></button>
                         </div>
                      </div>
                       <h3 className={`text-[10px] font-black ${darkMode ? 'text-white' : 'text-slate-800'} leading-tight mb-1 uppercase`}>{p.title}</h3>
                       <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'} line-clamp-2 font-medium`}>{p.description}</p>
                    </div>
                     <div className={`pt-3 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'}`}>
                        <div className={`w-full h-1 ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} rounded-full overflow-hidden`}><div className={`h-full ${activeSubmodule?.color || 'bg-indigo-600'}`} style={{ width: `${p.progress}%` }} /></div>
                     </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={`py-40 flex flex-col items-center justify-center ${darkMode ? 'text-slate-500 bg-slate-800/50 border-slate-700' : 'text-slate-300 bg-slate-50 border-slate-200'} rounded-[3rem] border-2 border-dashed`}>
               <div className={`p-6 rounded-full mb-6 ${darkMode ? (activeSubmodule?.color.replace('bg-', 'bg-opacity-10 bg-') + ' ' + activeSubmodule?.textColor.replace('600', '400')) : (activeSubmodule?.lightColor + ' ' + activeSubmodule?.textColor)}`}>
                  {activeSubmodule && React.createElement(activeSubmodule.icon, { size: 48 })}
               </div>
               <p className={`text-xs font-black uppercase tracking-[0.2em] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>No hay {activeSubmodule?.title} en producción</p>
               <div className="mt-8 flex gap-4">
                  <button 
                    onClick={() => handleOpenStudio(selectedCategory)} 
                    className={`px-8 py-3 ${darkMode ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'} border rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all`}
                  >
                    Crear Manualmente
                  </button>
                  <button onClick={() => onStartProject(selectedCategory)} className={`px-10 py-3 ${activeSubmodule?.color || 'bg-indigo-600'} text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:brightness-110 transition-all flex items-center gap-2`}>
                    <Sparkles size={14} /> Usar Forja IA
                  </button>
               </div>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-8">
           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CREATIVE_SUBMODULES.map((module) => (
              <div 
                key={module.id} 
                onClick={() => setSelectedCategory(module.id)} 
                className={`group ${darkMode ? 'bg-slate-800 border-slate-700 hover:border-indigo-500' : 'bg-white border-slate-200 hover:border-blue-500'} rounded-2xl border p-4 transition-all cursor-pointer shadow-sm min-h-[160px] flex flex-col justify-between`}
              >
                <div>
                  <div className={`p-2.5 ${darkMode ? (module.color.replace('bg-', 'bg-opacity-10 bg-') + ' ' + module.textColor.replace('600', '400')) : (module.lightColor + ' ' + module.textColor)} rounded-xl w-fit mb-3 group-hover:${module.color} group-hover:text-white transition-all`}>{React.createElement(module.icon, { size: 20 })}</div>
                   <h3 className={`text-sm font-black ${darkMode ? 'text-white' : 'text-slate-800'} mb-1 uppercase tracking-tight`}>{module.title}</h3>
                   <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'} line-clamp-2 font-medium`}>{module.description}</p>
                </div>
                <span className={`text-[8px] font-black uppercase tracking-widest ${darkMode ? module.textColor.replace('600', '400') : module.textColor} flex items-center gap-1 group-hover:translate-x-1 transition-transform`}>Acceder <ChevronRight size={10} /></span>
              </div>
            ))}
           </div>
        </div>
      )}


      {/* studio modal rendering */}
      <CreativeStudioModal 
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSave={persistProjectData}
        initialData={manualProjectData}
        theme={theme}
        darkMode={darkMode}
      />
      
      {/* Preview Modal */}
      <ProjectPreviewModal 
         project={previewProject}
         onClose={() => setPreviewProject(null)}
         onEdit={() => {
            if (previewProject) {
               setPreviewProject(null);
               handleOpenStudio(previewProject.type, previewProject);
            }
         }}
         darkMode={darkMode}
      />
    </div>
  );
};
