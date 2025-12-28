import React, { useRef, useState } from 'react';
import { PromptControlsProps, GenerationMode } from '../types';
import { analyzeImageStyle } from '../services/geminiService';
import { aiService } from '../services/aiBackend';
import { GeneratedImage } from './GeneratedImage';
import { Loader2, Zap, Image as ImageIcon, Sparkles, RefreshCcw, Download, Share2, Square, RectangleHorizontal, RectangleVertical } from 'lucide-react';

interface IAImageStudioModuleProps {
    theme: any;
    darkMode?: boolean;
}

export const IAImageStudioModule: React.FC<IAImageStudioModuleProps> = ({ theme, darkMode }) => {
    const [prompt, setPrompt] = useState<string>('');
    const [referenceImage, setReferenceImage] = useState<string | null>(null);
    const [styleImage, setStyleImage] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [mode, setMode] = useState<GenerationMode>('art');
    const [aspectRatio, setAspectRatio] = useState<string>('1:1');
    const [needsApiKey, setNeedsApiKey] = useState<boolean>(false); // Assuming key management logic exists elsewhere or we mock it
    
    // Internal state for components
    const fileInputRef = useRef<HTMLInputElement>(null);
    const styleInputRef = useRef<HTMLInputElement>(null);
    const selectRef = useRef<HTMLSelectElement>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const onGenerate = async () => {
        setIsLoading(true);
        setGeneratedImage(null);
        try {
            // Logic to call AI Backend
            const result = await aiService.generateImage(prompt, 'gemini', 'imagen-3.0-generate-001', { aspectRatio });
            if (result) {
                setGeneratedImage(result);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const onReset = () => {
        setPrompt('');
        setReferenceImage(null);
        setStyleImage(null);
        setGeneratedImage(null);
        // Clear file inputs
        if(fileInputRef.current) fileInputRef.current.value = "";
        if(styleInputRef.current) styleInputRef.current.value = "";
    };

    const modes: { id: GenerationMode; label: string; icon: React.ReactNode }[] = [
        {
          id: 'logo',
          label: 'Logo',
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          )
        },
        {
          id: 'icons',
          label: 'Icons',
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          )
        },
        {
          id: 'art',
          label: 'Image',
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )
        },
        {
          id: 'style-transfer',
          label: 'Style',
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
            </svg>
          )
        },
        {
          id: 'animation',
          label: 'Animate',
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          )
        }
      ];
    
      const STYLE_PRESETS = [
        { id: 'cinematic', label: 'Cinematic Lighting', value: ', cinematic lighting, dramatic shadows, rim lighting, volumetric fog, studio quality' },
        { id: 'ethereal', label: 'Ethereal Glow', value: ', ethereal glow, radiant, mystical aura, soft luminescence, heavenly light, bloom effect' },
        { id: 'vaporwave', label: 'Vaporwave Aesthetic', value: ', vaporwave aesthetic, neon pink and blue, retro 80s, glitch art, nostalgic, surreal' },
        { id: 'photorealistic', label: 'Photorealistic / Fotorrealismo', value: ', photorealistic, fotorrealismo, 8k, cinematic lighting, realistic textures' },
        { id: 'hyperrealistic', label: 'Hyperrealistic', value: ', hyperrealistic, ultra-detailed, sharp focus, 8k' },
        { id: 'detailed', label: 'Ultra-detailed', value: ', ultra-detailed, intricate details, complex, sharp' },
        { id: '3d', label: '3D Render (Blender/Octane)', value: ', 3D render, Blender, Octane render, Unreal Engine 5, raytracing, physically based rendering' },
        { id: 'fantasy', label: 'Fantasy Art', value: ', fantasy art, ethereal, mystical, digital painting, concept art' },
        { id: 'cyberpunk', label: 'Cyberpunk', value: ', cyberpunk, neon lights, high tech low life, futuristic city, dark atmosphere, glowing circuits' },
        { id: 'anime', label: 'Anime AI', value: ', anime style, vibrant, cel shaded, clean lines, studio ghibli inspired' },
        { id: 'lineart', label: 'Line Art / Ink', value: ', line art, ink drawing, black and white, sketch, minimalist, high contrast' },
        { id: 'isometric', label: 'Isometric', value: ', isometric view, 3D orthographic, diorama, miniature' },
        { id: 'lowpoly', label: 'Low Poly', value: ', low poly, geometric, flat shading, minimalist' },
        { id: 'highpoly', label: 'High Poly', value: ', high poly, smooth curves, detailed mesh, sub-surf scattering' },
        { id: 'noir', label: 'Noir / B&W', value: ', film noir, black and white, high contrast, dramatic shadows, moody, mystery' },
        { id: 'watercolor', label: 'Watercolor', value: ', watercolor painting, wet on wet, splashes, soft edges, artistic' },
        { id: 'impressionist', label: 'Impressionist', value: ', impressionist style, oil painting, visible brushstrokes, vibrant light' },
        { id: 'vintage', label: 'Vintage Photo', value: ', vintage photography, sepia, film grain, vignette, old camera' },
        { id: 'abstract', label: 'Abstract Expressionism', value: ', abstract expressionism, chaotic, splatters, bold colors, emotional' },
      ];
    
      const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          const reader = new FileReader();
          reader.onloadend = () => {
            setReferenceImage(reader.result as string);
          };
          reader.readAsDataURL(file);
        }
      };
    
      const handleStyleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && setStyleImage) {
          const file = e.target.files[0];
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64 = reader.result as string;
            setStyleImage(base64);
    
            // Auto-analyze style if in Style Transfer mode
            if (mode === 'style-transfer') {
              setIsAnalyzing(true);
              try {
                const styleKeywords = await analyzeImageStyle(base64);
                if (styleKeywords) {
                  setPrompt((prev) => {
                    const trimmed = prev.trim();
                    if (!trimmed) return styleKeywords;
                    // Add comma only if not present and previous text is not empty
                    const separator = trimmed.endsWith(',') ? ' ' : ', ';
                    return trimmed + separator + styleKeywords;
                  });
                }
              } catch (err) {
                console.error("Failed to analyze style automatically", err);
              } finally {
                setIsAnalyzing(false);
              }
            }
          };
          reader.readAsDataURL(file);
        }
      };
    
      const clearImage = () => {
        setReferenceImage(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      };
    
      const clearStyleImage = () => {
        if (setStyleImage) setStyleImage(null);
        if (styleInputRef.current) styleInputRef.current.value = "";
      };
    
      const generateStylePresetImage = (presetId: string) => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
    
        // Use a type assertion to allow 'filter' property access
        const ctxAny = ctx as any;
    
        // Reset filter
        if (ctxAny.filter) ctxAny.filter = 'none';
    
        if (presetId === 'cyberpunk' || presetId === 'vaporwave') {
          // Dark background with neon lines
          ctx.fillStyle = presetId === 'vaporwave' ? '#2b0f3a' : '#050505';
          ctx.fillRect(0, 0, 512, 512);
          ctx.lineWidth = 5;
          for(let i=0; i<30; i++) {
            ctx.beginPath();
            ctx.strokeStyle = Math.random() > 0.5 ? '#00ffff' : '#ff00ff';
            ctx.shadowBlur = 10;
            ctx.shadowColor = ctx.strokeStyle;
            ctx.moveTo(Math.random()*512, Math.random()*512);
            ctx.lineTo(Math.random()*512, Math.random()*512);
            ctx.stroke();
          }
          ctx.globalCompositeOperation = 'screen';
          const grad = ctx.createLinearGradient(0,0,512,512);
          grad.addColorStop(0, 'rgba(255,0,255,0.3)');
          grad.addColorStop(1, 'rgba(0,255,255,0.3)');
          ctx.fillStyle = grad;
          ctx.fillRect(0,0,512,512);
    
        } else if (presetId === 'impressionist' || presetId === 'photorealistic' || presetId === 'hyperrealistic') {
          // White background, lots of small colorful strokes
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, 512, 512);
          for(let i=0; i<600; i++) {
            ctx.fillStyle = `hsl(${Math.random()*360}, 70%, 60%)`;
            ctx.beginPath();
            ctx.arc(Math.random()*512, Math.random()*512, 8 + Math.random()*15, 0, Math.PI*2);
            ctx.fill();
          }
    
        } else if (presetId === 'watercolor') {
           // White background, large blurry splotches
           ctx.fillStyle = '#fff';
           ctx.fillRect(0, 0, 512, 512);
           if (ctxAny.filter) ctxAny.filter = 'blur(25px)';
           for(let i=0; i<25; i++) {
             ctx.fillStyle = `hsla(${Math.random()*360}, 60%, 70%, 0.4)`;
             ctx.beginPath();
             ctx.arc(Math.random()*512, Math.random()*512, 60 + Math.random()*100, 0, Math.PI*2);
             ctx.fill();
           }
           if (ctxAny.filter) ctxAny.filter = 'none';
    
        } else if (presetId === 'vintage' || presetId === 'noir') {
          // Sepia or B&W tone with grain
          ctx.fillStyle = presetId === 'noir' ? '#222' : '#e6d8ad';
          ctx.fillRect(0, 0, 512, 512);
          ctx.fillStyle = 'rgba(0,0,0,0.15)';
          for(let i=0; i<8000; i++) {
            ctx.fillRect(Math.random()*512, Math.random()*512, 2, 2);
          }
          // Vignette
          const grad = ctx.createRadialGradient(256,256, 150, 256,256, 450);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(1, presetId === 'noir' ? 'rgba(0,0,0,0.9)' : 'rgba(60,40,20,0.7)');
          ctx.fillStyle = grad;
          ctx.fillRect(0,0,512,512);
    
        } else if (presetId === 'abstract' || presetId === 'isometric' || presetId === 'lowpoly') {
          // Chaos or Geometry
          ctx.fillStyle = '#f0f0f0';
          ctx.fillRect(0,0,512,512);
          if (presetId === 'lowpoly') {
             // Triangles
             for(let i=0; i<50; i++) {
                ctx.fillStyle = `hsl(${Math.random()*360}, 70%, 50%)`;
                ctx.beginPath();
                ctx.moveTo(Math.random()*512, Math.random()*512);
                ctx.lineTo(Math.random()*512, Math.random()*512);
                ctx.lineTo(Math.random()*512, Math.random()*512);
                ctx.fill();
             }
          } else {
             // Lines
             ctx.lineWidth = 15;
             for(let i=0; i<20; i++) {
               ctx.strokeStyle = '#111';
               ctx.beginPath();
               ctx.moveTo(Math.random()*512, Math.random()*512);
               ctx.bezierCurveTo(Math.random()*512, Math.random()*512, Math.random()*512, Math.random()*512, Math.random()*512, Math.random()*512);
               ctx.stroke();
             }
             for(let i=0; i<15; i++) {
               ctx.fillStyle = ['#e63946', '#457b9d', '#e9c46a'][Math.floor(Math.random()*3)];
               ctx.beginPath();
               ctx.arc(Math.random()*512, Math.random()*512, Math.random()*60, 0, Math.PI*2);
               ctx.fill();
             }
          }
    
        } else if (presetId === 'ethereal' || presetId === 'fantasy') {
            // Soft Glows
            const grad = ctx.createLinearGradient(0,0,0,512);
            grad.addColorStop(0, '#1a0b2e');
            grad.addColorStop(1, '#431259');
            ctx.fillStyle = grad;
            ctx.fillRect(0,0,512,512);
            
            if (ctxAny.filter) ctxAny.filter = 'blur(40px)';
            ctx.globalCompositeOperation = 'lighter';
            for(let i=0; i<10; i++) {
                ctx.fillStyle = `hsla(${180 + Math.random()*100}, 80%, 60%, 0.5)`;
                ctx.beginPath();
                ctx.arc(Math.random()*512, Math.random()*512, 100, 0, Math.PI*2);
                ctx.fill();
            }
            if (ctxAny.filter) ctxAny.filter = 'none';
    
        } else if (presetId === 'anime' || presetId === 'lineart') {
           ctx.fillStyle = '#fff';
           ctx.fillRect(0,0,512,512);
           
           if (presetId === 'anime') {
               // Sky blue gradient
               const sky = ctx.createLinearGradient(0,0,0,512);
               sky.addColorStop(0, '#87CEEB');
               sky.addColorStop(1, '#E0F7FA');
               ctx.fillStyle = sky;
               ctx.fillRect(0,0,512,512);
               // Cloud blobs
               ctx.fillStyle = '#fff';
               for(let i=0; i<5; i++) {
                   ctx.beginPath();
                   ctx.arc(100 + Math.random()*300, 100 + Math.random()*200, 60, 0, Math.PI*2);
                   ctx.fill();
               }
           }
           
           // Lines
           ctx.strokeStyle = '#000';
           ctx.lineWidth = 2;
           ctx.beginPath();
           for(let i=0; i<10; i++) {
               ctx.moveTo(Math.random()*512, Math.random()*512);
               ctx.lineTo(Math.random()*512, Math.random()*512);
           }
           ctx.stroke();
        } else {
            // Fallback default noise
            ctx.fillStyle = '#888';
            ctx.fillRect(0,0,512,512);
            for(let i=0; i<1000; i++) {
                ctx.fillStyle = Math.random() > 0.5 ? '#fff' : '#000';
                ctx.fillRect(Math.random()*512, Math.random()*512, 2, 2);
            }
        }
    
        const dataUrl = canvas.toDataURL('image/png');
        if (setStyleImage) setStyleImage(dataUrl);
      };
    
      const handleStyleAdd = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (value) {
          // Find the preset object to get the ID
          const preset = STYLE_PRESETS.find(p => p.value === value);
          
          // Append text description to prompt
          setPrompt(prompt.trim() + " " + value);
          
          // If we are in Style Transfer mode and the preset has an ID, generate a style image automatically
          if (mode === 'style-transfer' && preset && setStyleImage) {
            generateStylePresetImage(preset.id);
          }
          
          // Reset select
          e.target.value = ""; 
        }
      };

    return (
        <div className="flex h-full gap-8">
            {/* LEFT CONTROL PANEL */}
            <div className={`w-[450px] shrink-0 border rounded-[3rem] p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 flex flex-col gap-6 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                
                {/* Header title for control panel */}
                <div>
                  <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tight flex items-center gap-2 uppercase`}>
                    <Sparkles size={20} className={theme.text} /> Image Studio
                  </h3>
                  <p className={`text-[10px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-black uppercase tracking-widest mt-1`}>Generación Visual Avanzada</p>
                </div>

                <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <h2 className={`text-xs font-black uppercase tracking-widest ${darkMode ? 'text-white' : 'text-slate-800'}`}>Parámetros de Diseño</h2>
                    <div className="h-px flex-1 bg-linear-to-r from-slate-200 to-transparent ml-4 dark:from-slate-700"></div>
                </div>

                {/* Mode Selector */}
                <div className={`grid grid-cols-5 gap-2 p-1 rounded-xl border ${darkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-100/50 border-slate-200'}`}>
                    {modes.map((m) => (
                    <button
                        key={m.id}
                        onClick={() => !isLoading && setMode(m.id)}
                        disabled={isLoading}
                        className={`flex flex-col items-center justify-center gap-1 py-3 px-1 rounded-lg text-[9px] font-bold uppercase tracking-wide transition-all ${
                        mode === m.id 
                            ? (darkMode ? 'bg-slate-800 text-cyan-400 shadow-lg' : 'bg-white text-cyan-600 shadow-md')
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                        title={m.label}
                    >
                        <div className={`${mode === m.id ? 'scale-110' : ''} transition-transform`}>
                            {m.icon}
                        </div>
                        <span className="hidden sm:inline">{m.label}</span>
                    </button>
                    ))}
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between items-end">
                    <div className="flex items-center gap-4">
                        <label htmlFor="prompt-input" className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                            <span>Prompt Visual</span>
                        </label>
                         {/* Aspect Ratio Selector */}
                         <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
                            {[
                                { id: '1:1', icon: Square, label: '1:1' },
                                { id: '16:9', icon: RectangleHorizontal, label: '16:9' },
                                { id: '9:16', icon: RectangleVertical, label: '9:16' }
                            ].map((ratio) => (
                                <button
                                    key={ratio.id}
                                    onClick={() => setAspectRatio(ratio.id)}
                                    className={`p-1.5 rounded-md transition-all ${aspectRatio === ratio.id ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-500' : 'text-slate-400 hover:text-slate-600'}`}
                                    title={ratio.label}
                                >
                                    <ratio.icon size={12} />
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    {/* Style Preset Text Dropdown */}
                    <div className="relative group">
                        <select 
                        ref={selectRef}
                        onChange={handleStyleAdd}
                        className={`border rounded-lg text-[9px] font-bold py-1.5 px-3 focus:outline-none appearance-none pr-8 cursor-pointer transition-colors uppercase tracking-wider ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                        defaultValue=""
                        >
                        <option value="" disabled>+ Añadir Estilo</option>
                        {STYLE_PRESETS.map((s) => (
                            <option key={s.id} value={s.value}>{s.label}</option>
                        ))}
                        </select>
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                            <Zap size={10} className="text-slate-400" />
                        </div>
                    </div>
                    </div>

                    <textarea
                    id="prompt-input"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={isLoading}
                    className={`w-full h-32 border-2 rounded-3xl p-5 text-sm font-medium leading-relaxed resize-none focus:outline-none transition-all placeholder:text-slate-400 ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-200 focus:border-cyan-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-cyan-400'}`}
                    placeholder="Describe tu concepto visual en detalle..."
                    />
                </div>

                {/* Upload Area Grid */}
                <div className={`grid gap-4 ${mode === 'style-transfer' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    
                    {/* Content Image Upload */}
                    <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 truncate pr-2">
                        {mode === 'style-transfer' ? 'Img Contenido' : 'Referencia (Opcional)'}
                        </label>
                        {referenceImage && (
                        <button 
                            onClick={clearImage} 
                            className="text-[9px] font-bold text-rose-400 hover:text-rose-500 hover:underline uppercase tracking-wide"
                        >
                            Borrar
                        </button>
                        )}
                    </div>
                    
                    {!referenceImage ? (
                        <div 
                        onClick={() => !isLoading && fileInputRef.current?.click()}
                        className={`w-full h-24 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors group ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} ${darkMode ? 'border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-cyan-500/50' : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-cyan-400'}`}
                        >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${darkMode ? 'bg-slate-800 text-slate-400 group-hover:bg-cyan-900/30 group-hover:text-cyan-400' : 'bg-white text-slate-400 group-hover:text-cyan-600 shadow-sm'}`}>
                             <ImageIcon size={14} />
                        </div>
                        <span className={`text-[9px] font-bold uppercase tracking-wide ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            {mode === 'style-transfer' ? 'Subir Contenido' : 'Subir Imagen'}
                        </span>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleFileChange}
                            disabled={isLoading}
                        />
                        </div>
                    ) : (
                        <div className={`relative w-full h-24 rounded-2xl overflow-hidden border group ${darkMode ? 'border-indigo-500/30 bg-slate-900' : 'border-indigo-200 bg-slate-100'}`}>
                        <img src={referenceImage} alt="Reference" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent flex items-end p-3">
                            <span className="text-[9px] text-white font-black uppercase tracking-widest flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            Listo
                            </span>
                        </div>
                        </div>
                    )}
                    </div>

                    {/* Style Image Upload (Only in Style Transfer Mode) */}
                    {mode === 'style-transfer' && (
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 truncate pr-2 flex items-center gap-2">
                            Img Estilo
                            {isAnalyzing && (
                            <span className="text-[8px] text-cyan-500 animate-pulse flex items-center gap-1 bg-cyan-500/10 px-1.5 py-0.5 rounded-full border border-cyan-500/20">
                                <Loader2 size={8} className="animate-spin" />
                                SCAN
                            </span>
                            )}
                        </label>
                        <div className="flex gap-2 items-center">
                            {styleImage && (
                            <button 
                                onClick={clearStyleImage} 
                                className="text-[9px] font-bold text-rose-400 hover:text-rose-500 hover:underline uppercase tracking-wide"
                            >
                                Borrar
                            </button>
                            )}
                        </div>
                        </div>
                        
                        {!styleImage ? (
                        <div 
                            onClick={() => !isLoading && styleInputRef.current?.click()}
                            className={`w-full h-24 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors group ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} ${darkMode ? 'border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-fuchsia-500/50' : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-fuchsia-400'}`}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${darkMode ? 'bg-slate-800 text-slate-400 group-hover:bg-fuchsia-900/30 group-hover:text-fuchsia-400' : 'bg-white text-slate-400 group-hover:text-fuchsia-600 shadow-sm'}`}>
                                <Sparkles size={14} />
                            </div>
                            <span className={`text-[9px] font-bold uppercase tracking-wide ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Subir Estilo</span>
                            <input 
                            type="file" 
                            ref={styleInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleStyleFileChange}
                            disabled={isLoading}
                            />
                        </div>
                        ) : (
                        <div className={`relative w-full h-24 rounded-2xl overflow-hidden border group ${darkMode ? 'border-fuchsia-500/30 bg-slate-900' : 'border-fuchsia-200 bg-slate-100'}`}>
                            <img src={styleImage} alt="Style" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent flex items-end p-3">
                            <span className="text-[9px] text-white font-black uppercase tracking-widest flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse"></span>
                                Listo
                            </span>
                            </div>
                        </div>
                        )}
                    </div>
                    )}
                </div>

                <div className="flex gap-3 pt-4 border-t border-dashed border-slate-200/50 dark:border-slate-700/50 mt-auto">
                    <button
                        onClick={onGenerate}
                        disabled={isLoading || !prompt.trim() || isAnalyzing}
                        className={`flex-1 py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all ${
                            isLoading 
                            ? (darkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-200 text-slate-400') 
                            : (darkMode ? 'bg-white text-slate-900 hover:bg-slate-200' : 'bg-slate-900 text-white hover:bg-slate-800 hover:shadow-2xl hover:scale-[1.02]')
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {isLoading ? (
                        <>
                             <Loader2 size={16} className="animate-spin" /> PROCESANDO...
                        </>
                        ) : isAnalyzing ? (
                             'ANALIZANDO ESTILO...'
                        ) : (
                        <>
                            <Zap size={16} fill="currentColor" /> INICIAR GENERACIÓN
                        </>
                        )}
                    </button>

                    <button
                        onClick={onReset}
                        disabled={isLoading || isAnalyzing}
                        className={`aspect-square w-14 rounded-2xl flex items-center justify-center border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${darkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-400' : 'border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-rose-500'}`}
                        title="Reset"
                    >
                       <RefreshCcw size={18} />
                    </button>
                </div>

                <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-3 justify-center pt-2">
                    <div className="flex items-center gap-1.5">
                         <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                         <span>ESTADO: {isLoading ? 'OCUPADO' : isAnalyzing ? 'ESCANEO' : 'LISTO'}</span>
                    </div>
                    <span className="opacity-30">•</span>
                    <span>MODO: {mode}</span>
                </div>
                </div>
            </div>

            {/* RIGHT PREVIEW PANEL */}
            <div className={`flex-1 rounded-[3rem] p-8 border flex flex-col items-center justify-center relative overflow-hidden ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                 
                 <GeneratedImage 
                    contentUrl={generatedImage} 
                    contentType="image" 
                    isLoading={isLoading} 
                    error={null} 
                    mode={mode} 
                 />
            </div>
        </div>
    );
};
