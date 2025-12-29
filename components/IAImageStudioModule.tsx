import React, { useState, useRef } from 'react';
import { aiService } from '../services/aiBackend';
import { 
  Sparkles, 
  Wand2, 
  Copy, 
  Image as ImageIcon, 
  Loader2, 
  RefreshCcw, 
  Zap, 
  Palette, 
  Camera, 
  Layout, 
  Sun, 
  Type,
  Maximize2,
  ChevronDown,
  X,
  Upload,
  Check
} from 'lucide-react';

interface IAImageStudioModuleProps {
  theme: any;
  darkMode?: boolean;
}

interface PromptInputs {
  category: string;
  style: string[];
  subject: string;
  mood: string[];
  color_palette: string;
  lighting: string[];
  composition: string[];
  detail_level: 'low' | 'medium' | 'high';
  intensity: 'low' | 'medium' | 'high';
  camera: string[];
  art_medium: string;
  extra_keywords: string;
}

const INITIAL_INPUTS: PromptInputs = {
  category: 'Photography',
  style: [],
  subject: '',
  mood: [],
  color_palette: '',
  lighting: [],
  composition: [],
  detail_level: 'medium',
  intensity: 'medium',
  camera: [],
  art_medium: '',
  extra_keywords: ''
};

// ... SYSTEM_INSTRUCTION (same as before) ...
const SYSTEM_INSTRUCTION = `You are an advanced Prompt Engineering Engine specialized in generating high-quality, production-ready prompts for AI image generation models.

Your role is to transform structured inputs into a single, optimized, descriptive, and stylistically precise image prompt.

CORE OBJECTIVE:
Generate a professional image prompt that is clear, descriptive, matches constraints, and is optimized for AI.

INPUT STRUCTURE (JSON):
{
  "category": "",
  "style": [],
  "subject": "",
  "mood": [],
  "color_palette": "",
  "lighting": [],
  "composition": [],
  "detail_level": "low | medium | high",
  "intensity": "low | medium | high",
  "camera": [],
  "art_medium": "",
  "extra_keywords": [],
  "has_reference_image": boolean
}

GENERATION RULES:
1. Start with a strong subject description.
2. Apply the selected artistic styles clearly.
3. Add mood, lighting, and color palette naturally.
4. Enhance or soften language based on intensity and detail level.
5. Use professional, industry-grade vocabulary.
6. Output a SINGLE paragraph prompt.
7. If "has_reference_image" is true, emphasize that the generated prompt should describe a transformation or adherence to the provided subject if specified.

OUTPUT FORMAT:
Return ONLY the final generated image prompt as plain text.`;

const CATEGORIES = [
  'Photography', 'Illustration', 'Digital Art', 'Traditional Art', 'Cinematic', 'AI-Specific'
];

const OPTIONS = {
  style: ['Realism', 'Cyberpunk', 'Steampunk', 'Anime', 'Oil Painting', 'Watercolor', 'Sketch', '3D Render', 'Minimalist', 'Surrealism', 'Abstract', 'Pop Art', 'Noir', 'Vaporwave', 'Gothic', 'Fantasy'],
  mood: ['Happy', 'Melancholic', 'Dark', 'Vibrant', 'Calm', 'Dynamic', 'Eerie', 'Romantic', 'Mysterious', 'Energetic', 'Peaceful', 'Tens'],
  lighting: ['Natural Light', 'Studio Lighting', 'Neon Lights', 'Cinematic', 'Golden Hour', 'Blue Hour', 'Volumetric Fog', 'Rim Lighting', 'Softbox', 'Hard Shadows', 'Bioluminescence'],
  camera: ['Wide Angle', 'Telephoto', 'Macro', 'Fisheye', '35mm', '50mm', '85mm', 'Drone View', 'GoPro', 'Bokeh', 'Tilt-Shift'],
  composition: ['Rule of Thirds', 'Centered', 'Symmetrical', 'Dynamic', 'Minimalist', 'Chaotic', 'Negative Space', 'Leading Lines', 'Golden Ratio', 'Dutch Angle']
};

export const IAImageStudioModule: React.FC<IAImageStudioModuleProps> = ({ theme, darkMode }) => {
  const [inputs, setInputs] = useState<PromptInputs>(INITIAL_INPUTS);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: keyof PromptInputs, value: any) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleMultiSelectChange = (field: keyof PromptInputs, value: string) => {
    setInputs(prev => {
      const current = prev[field] as string[];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(item => item !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
  };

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

  const clearReferenceImage = () => {
    setReferenceImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleGeneratePrompt = async () => {
    if (!inputs.subject) return;
    setIsGeneratingText(true);
    setGeneratedImage(null);
    try {
      const inputData = {
        ...inputs,
        extra_keywords: inputs.extra_keywords.split(',').map(k => k.trim()).filter(Boolean),
        has_reference_image: !!referenceImage
      };

      const promptText = JSON.stringify(inputData, null, 2);
      
      const result = await aiService.generateText(
        promptText, 
        'gemini', 
        'gemini-2.0-flash-exp', 
        SYSTEM_INSTRUCTION
      );
      
      setGeneratedPrompt(result);
    } catch (error) {
      console.error("Error generating prompt:", error);
      alert("Error generating prompt. Please try again.");
    } finally {
      setIsGeneratingText(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!generatedPrompt) return;
    setIsGeneratingImage(true);
    try {
      const config: any = {};
      if (referenceImage) {
        config.image = referenceImage;
      }

      const imageResult = await aiService.generateImage(generatedPrompt, 'gemini', 'gemini-2.0-flash-exp', config);
      setGeneratedImage(imageResult);
    } catch (error) {
      console.error("Error generating image:", error);
      alert("Error generating image. trying fallback...");
      try {
           const fallback = await aiService.generateImage(generatedPrompt, 'openai', 'dall-e-3');
           setGeneratedImage(fallback);
      } catch (e) {
           alert("Failed to generate image.");
      }
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const InputField = ({ label, field, placeholder, icon: Icon }: any) => (
    <div className="space-y-1.5">
       <label className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'} flex items-center gap-2`}>
          {Icon && <Icon size={12} />} {label}
       </label>
       <input 
         value={inputs[field as keyof PromptInputs] as string}
         onChange={(e) => handleInputChange(field as keyof PromptInputs, e.target.value)}
         className={`w-full px-3 py-2 rounded-xl text-xs font-medium border transition-all outline-none ${darkMode ? 'bg-slate-900 border-slate-700 focus:border-indigo-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-400 text-slate-800'}`}
         placeholder={placeholder}
       />
    </div>
  );

  const MultiSelectField = ({ label, field, options, icon: Icon }: { label: string, field: keyof PromptInputs, options: string[], icon: any }) => {
    const [isOpen, setIsOpen] = useState(false);
    const selected = inputs[field] as string[];
    const dropdownRef = useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="space-y-1.5 relative" ref={dropdownRef}>
            <label className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'} flex items-center gap-2`}>
                {Icon && <Icon size={12} />} {label}
            </label>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-medium border transition-all outline-none flex items-center justify-between ${darkMode ? 'bg-slate-900 border-slate-700 focus:border-indigo-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-400 text-slate-800'}`}
            >
                <div className="flex gap-1 flex-wrap truncate">
                    {selected.length > 0 ? (
                        selected.slice(0, 3).map(s => (
                            <span key={s} className={`px-1.5 py-0.5 rounded text-[10px] ${darkMode ? 'bg-indigo-900/50 text-indigo-300' : 'bg-indigo-100 text-indigo-600'}`}>
                                {s}
                            </span>
                        ))
                    ) : (
                        <span className="text-slate-400">Select options...</span>
                    )}
                    {selected.length > 3 && <span className="text-[10px] opacity-50 self-center">+{selected.length - 3}</span>}
                </div>
                <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className={`absolute z-50 top-full left-0 w-full mt-1 p-2 rounded-xl border shadow-xl max-h-48 overflow-y-auto scrollbar-thin ${darkMode ? 'bg-slate-800 border-slate-700 scrollbar-thumb-slate-600' : 'bg-white border-slate-200 scrollbar-thumb-slate-200'}`}>
                    <div className="grid grid-cols-1 gap-1">
                        {options.map(opt => (
                            <button
                                key={opt}
                                onClick={() => handleMultiSelectChange(field, opt)}
                                className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-all ${
                                    selected.includes(opt) 
                                    ? (darkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600') 
                                    : (darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-50')
                                }`}
                            >
                                <div className={`w-3 h-3 rounded border flex items-center justify-center ${selected.includes(opt) ? 'border-transparent bg-white/20' : (darkMode ? 'border-slate-500' : 'border-slate-300')}`}>
                                    {selected.includes(opt) && <Check size={8} />}
                                </div>
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
  };

  return (
    <div className={`h-full flex flex-col lg:flex-row gap-6 p-4 animate-in fade-in duration-500`}>
       
       <div className={`w-full lg:w-[450px] shrink-0 flex flex-col gap-6 overflow-y-auto scrollbar-thin ${darkMode ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-200'} pr-2 pb-20`}>
          
          <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} p-6 rounded-4xl border shadow-sm space-y-6`}>
              {/* Header */}
              <div className="flex items-center gap-3 mb-2">
                 <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                    <Sparkles size={20} />
                 </div>
                 <div>
                    <h2 className={`text-lg font-black uppercase tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>Prompt Engine</h2>
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Advanced AI Architect</p>
                 </div>
              </div>

              {/* Reference Image Upload */}
              <div className="space-y-2">
                 <div className="flex justify-between items-center">
                    <label className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Reference Image (Optional)</label>
                    {referenceImage && (
                        <button onClick={clearReferenceImage} className="text-[9px] font-bold text-rose-500 hover:underline">REMOVE</button>
                    )}
                 </div>
                 
                 {!referenceImage ? (
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`w-full h-20 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all ${darkMode ? 'border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-indigo-500' : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-400'}`}
                    >
                        <div className={`flex items-center gap-2 text-[10px] font-bold uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            <Upload size={14} /> Upload Image
                        </div>
                    </div>
                 ) : (
                    <div className="relative w-full h-32 rounded-2xl overflow-hidden border border-indigo-500/30 group">
                        <img src={referenceImage} className="w-full h-full object-cover opacity-80" alt="Reference" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => fileInputRef.current?.click()} className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-lg text-white text-[10px] font-bold uppercase hover:bg-white/40">Change</button>
                        </div>
                    </div>
                 )}
                 <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                 />
              </div>

              <div className="space-y-4">
                 
                 <div className="space-y-1.5">
                    <label className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Subject Analysis</label>
                    <textarea 
                      value={inputs.subject}
                      onChange={(e) => handleInputChange('subject', e.target.value)}
                      className={`w-full h-24 px-4 py-3 rounded-2xl text-xs font-medium border transition-all outline-none resize-none ${darkMode ? 'bg-slate-900 border-slate-700 focus:border-indigo-500 text-white placeholder:text-slate-600' : 'bg-slate-50 border-slate-200 focus:border-indigo-400 text-slate-800'}`}
                      placeholder="Describe the main subject..."
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                       <label className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Category</label>
                       <div className="relative">
                          <select 
                            value={inputs.category}
                            onChange={(e) => handleInputChange('category', e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl text-xs font-bold border appearance-none outline-none cursor-pointer ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'}`}
                          >
                             {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <Maximize2 className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={12} />
                       </div>
                    </div>
                    <MultiSelectField label="Art Style" field="style" options={OPTIONS.style} icon={Palette} />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <MultiSelectField label="Mood" field="mood" options={OPTIONS.mood} icon={Zap} />
                    <MultiSelectField label="Lighting" field="lighting" options={OPTIONS.lighting} icon={Sun} />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <MultiSelectField label="Camera/Lens" field="camera" options={OPTIONS.camera} icon={Camera} />
                    <MultiSelectField label="Composition" field="composition" options={OPTIONS.composition} icon={Layout} />
                 </div>
                 
                 <InputField label="Color Palette" field="color_palette" placeholder="e.g. Neon blue & magenta..." icon={Palette} />
                 
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                       <label className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Detail Level</label>
                       <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
                          {(['low', 'medium', 'high'] as const).map((l) => (
                             <button 
                                key={l}
                                onClick={() => handleInputChange('detail_level', l)}
                                className={`flex-1 py-1 rounded-md text-[9px] font-black uppercase transition-all ${inputs.detail_level === l ? (darkMode ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-400'}`}
                             >
                                {l}
                             </button>
                          ))}
                       </div>
                    </div>
                    <div className="space-y-1.5">
                       <label className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Intensity</label>
                       <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
                          {(['low', 'medium', 'high'] as const).map((l) => (
                             <button 
                                key={l}
                                onClick={() => handleInputChange('intensity', l)}
                                className={`flex-1 py-1 rounded-md text-[9px] font-black uppercase transition-all ${inputs.intensity === l ? (darkMode ? 'bg-rose-600 text-white shadow-sm' : 'bg-white text-rose-600 shadow-sm') : 'text-slate-400'}`}
                             >
                                {l}
                             </button>
                          ))}
                       </div>
                    </div>
                 </div>

                 <InputField label="Extra Keywords" field="extra_keywords" placeholder="Comma separated tags..." icon={Type} />
              </div>

              <div className="pt-4 border-t border-dashed border-slate-200 dark:border-slate-700">
                 <button 
                    onClick={handleGeneratePrompt}
                    disabled={isGeneratingText || !inputs.subject}
                    className={`w-full py-4 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95 ${darkMode ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-slate-900 text-white hover:bg-slate-800'} disabled:opacity-50 disabled:cursor-not-allowed`}
                 >
                    {isGeneratingText ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                    Generate Optimized Prompt
                 </button>
              </div>
          </div>
       </div>

       {/* Right Panel: Result */}
       <div className="flex-1 min-h-0 flex flex-col gap-6">
          
          <div className={`flex-1 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} rounded-4xl border p-8 flex flex-col relative group`}>
             <div className="flex justify-between items-start mb-6">
                 <div>
                    <h3 className={`text-sm font-black uppercase tracking-widest ${darkMode ? 'text-white' : 'text-slate-800'}`}>Generated Prompt</h3>
                    <p className={`text-[10px] font-medium ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>AI-Optimized Output for Image Generation</p>
                 </div>
                 <button 
                    onClick={() => {
                        if(generatedPrompt) navigator.clipboard.writeText(generatedPrompt);
                    }}
                    className={`p-2 rounded-lg border transition-all hover:scale-105 active:scale-95 ${darkMode ? 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800' : 'border-slate-200 text-slate-400 hover:text-slate-800 hover:bg-slate-50'}`}
                    title="Copy to clipboard"
                 >
                    <Copy size={16} />
                 </button>
             </div>
             
             <div className={`flex-1 rounded-2xl p-6 overflow-y-auto text-sm leading-relaxed font-medium transition-colors ${darkMode ? 'bg-slate-950/50 text-slate-300' : 'bg-slate-50 text-slate-700'} ${!generatedPrompt && 'flex items-center justify-center text-center'}`}>
                {generatedPrompt ? (
                   generatedPrompt
                ) : (
                   <span className="opacity-30 uppercase tracking-widest font-black text-xs">Waiting for generation...</span>
                )}
             </div>

             {generatedPrompt && (
                <div className="mt-6 flex justify-end">
                   <button 
                      onClick={handleGenerateImage}
                      disabled={isGeneratingImage}
                      className={`px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg flex items-center gap-2 transition-all hover:brightness-110 active:scale-95 ${darkMode ? 'bg-emerald-600 text-white' : 'bg-emerald-500 text-white'}`}
                   >
                      {isGeneratingImage ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
                      Test with AI Image Gen
                   </button>
                </div>
             )}
          </div>

          {(generatedImage || isGeneratingImage) && (
             <div className={`h-[400px] shrink-0 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} rounded-4xl border overflow-hidden relative flex items-center justify-center`}>
                 {isGeneratingImage && !generatedImage && (
                    <div className="flex flex-col items-center gap-4">
                       <Loader2 size={48} className={`animate-spin ${darkMode ? 'text-slate-700' : 'text-slate-300'}`} />
                       <span className={`text-xs font-black uppercase tracking-widest ${darkMode ? 'text-slate-600' : 'text-slate-400'}`}>Rendering Preview...</span>
                    </div>
                 )}
                 {generatedImage && (
                    <>
                       <img src={generatedImage} className="w-full h-full object-contain" alt="Generated Result" />
                       <div className="absolute top-4 right-4 flex gap-2">
                          <button className="p-2 bg-black/50 backdrop-blur-md rounded-lg text-white hover:bg-black/70 transition-all"><Maximize2 size={16} /></button>
                       </div>
                    </>
                 )}
             </div>
          )}
       </div>
    </div>
  );
};
