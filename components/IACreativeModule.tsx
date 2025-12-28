
import React, { useState } from 'react';
import { FlaskConical, Cpu, Sparkles, BrainCircuit, Activity, Info, Image as ImageIcon } from 'lucide-react';
import { IALabsModule } from './IALabsModule';
import { IAAgentsModule } from './IAAgentsModule';
import { IAImageStudioModule } from './IAImageStudioModule';
import { Agent } from '../types';

interface IACreativeModuleProps {
  agents: Agent[];
  theme: any;
  darkMode?: boolean;
}

export const IACreativeModule: React.FC<IACreativeModuleProps> = ({ agents, theme, darkMode }) => {
  const [subTab, setSubTab] = useState<'labs' | 'agents' | 'studio'>('labs');

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500">
      {/* Sub-Navigation Header */}
      <div className={`flex flex-col md:flex-row items-center justify-between gap-4 ${darkMode ? 'bg-slate-900/40 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-100'} backdrop-blur-md p-2 rounded-[2.5rem] border`}>
        <div className="flex gap-1">
          <button 
            onClick={() => setSubTab('labs')}
            className={`flex items-center gap-3 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
              subTab === 'labs' 
                ? (darkMode ? 'bg-slate-800 shadow-xl text-fuchsia-400 border-slate-700' : 'bg-fuchsia-50 shadow-lg text-fuchsia-600 border-fuchsia-100') + ' scale-105 border'
                : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')
            }`}
          >
            <FlaskConical size={16} /> Neural Labs
          </button>
          <button 
            onClick={() => setSubTab('agents')}
            className={`flex items-center gap-3 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
              subTab === 'agents' 
                ? (darkMode ? 'bg-slate-800 shadow-xl text-indigo-400 border-slate-700' : 'bg-indigo-50 shadow-lg text-indigo-600 border-indigo-100') + ' scale-105 border'
                : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')
            }`}
          >
            <Cpu size={16} /> Autonomous Fleet
          </button>
          <button 
            onClick={() => setSubTab('studio')}
            className={`flex items-center gap-3 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
              subTab === 'studio' 
                ? (darkMode ? 'bg-slate-800 shadow-xl text-cyan-400 border-slate-700' : 'bg-cyan-50 shadow-lg text-cyan-600 border-cyan-100') + ' scale-105 border'
                : (darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')
            }`}
          >
            <ImageIcon size={16} /> Image Studio
          </button>
        </div>

        <div className="flex items-center gap-4 px-6">
           <div className="flex items-center gap-2">
              <Activity size={14} className="text-emerald-500 animate-pulse" />
              <span className={`text-[9px] font-black ${darkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest`}>Sistemas Operativos</span>
           </div>
            <div className={`h-4 w-px ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
            <Info size={14} className={`${darkMode ? 'text-slate-500 hover:text-indigo-400' : 'text-slate-400 hover:text-indigo-600'} cursor-help transition-colors`} />
        </div>
      </div>

      {/* Dynamic Content */}
      <div className="flex-1 min-h-0">
        {subTab === 'labs' ? (
          <IALabsModule theme={theme} darkMode={darkMode} />
        ) : subTab === 'agents' ? (
          <IAAgentsModule agents={agents} theme={theme} darkMode={darkMode} />
        ) : (
          <IAImageStudioModule theme={theme} darkMode={darkMode} />
        )}
      </div>

      {/* Footer Branding */}
      <footer className="flex justify-center items-center py-2 opacity-30">
        <div className="flex items-center gap-2">
          <BrainCircuit size={12} className={theme.text} />
          <span className={`text-[8px] font-black uppercase tracking-[0.3em] ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Nexus Intelligence Architecture v4.0</span>
        </div>
      </footer>
    </div>
  );
};
