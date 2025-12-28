import React from 'react';
import { GeneratedContentProps } from '../types';

export const GeneratedImage: React.FC<GeneratedContentProps> = ({ contentUrl, contentType, isLoading, error, mode }) => {
  
  const handleDownload = () => {
    if (contentUrl) {
      const link = document.createElement('a');
      link.href = contentUrl;
      link.download = `nexus-${mode}-${Date.now()}.${contentType === 'video' ? 'mp4' : 'png'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getLoadingMessage = () => {
    if (mode === 'animation') return "Rendering 4D Manifold...";
    if (mode === 'icons') return "Forging Glyphs...";
    return "Synthesizing...";
  };

  return (
    <div className="relative w-full aspect-square lg:aspect-auto lg:h-full min-h-[400px] rounded-2xl overflow-hidden bg-nexus-dark border border-white/10 shadow-2xl shadow-nexus-black group">
      
      {/* Background Grid Effect */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      </div>

      {/* Content Container */}
      <div className="absolute inset-0 flex items-center justify-center p-8">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center text-center z-10 space-y-6">
             <div className="relative">
               <div className="w-24 h-24 rounded-full border-t-2 border-b-2 border-nexus-accent animate-spin"></div>
               <div className="absolute inset-0 w-24 h-24 rounded-full border-r-2 border-l-2 border-nexus-purple animate-spin-slow opacity-70"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-16 h-16 bg-nexus-primary/20 rounded-full animate-pulse-slow blur-md"></div>
               </div>
             </div>
             <div className="space-y-2">
               <h3 className="text-lg font-display font-bold text-white animate-pulse">{getLoadingMessage()}</h3>
               <p className="text-sm text-slate-400">Consulting the neural lattice</p>
             </div>
          </div>
        ) : error ? (
          <div className="text-center max-w-md mx-auto p-6 rounded-xl bg-red-500/10 border border-red-500/20">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6 text-red-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
            </div>
            <h3 className="text-red-400 font-bold mb-2">Generation Failed</h3>
            <p className="text-slate-400 text-sm">{error}</p>
          </div>
        ) : contentUrl ? (
          <div className="relative w-full h-full flex items-center justify-center">
            {contentType === 'video' ? (
              <video 
                src={contentUrl} 
                autoPlay 
                loop 
                controls
                muted
                className="max-w-full max-h-full object-contain rounded-lg shadow-[0_0_40px_rgba(99,102,241,0.3)] border border-white/5"
              />
            ) : (
              <img 
                src={contentUrl} 
                alt="Generated Nexus Content" 
                className="max-w-full max-h-full object-contain rounded-lg shadow-[0_0_40px_rgba(99,102,241,0.3)] transition-transform duration-700 hover:scale-[1.02]"
              />
            )}
            
            {/* Hover Overlay Actions */}
            <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button 
                onClick={handleDownload}
                className="bg-nexus-black/80 backdrop-blur-md hover:bg-white text-white hover:text-nexus-black border border-white/20 p-3 rounded-xl transition-all duration-200 shadow-lg"
                title="Download"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center opacity-40">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full border-2 border-dashed border-slate-500 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-10 h-10 text-slate-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
            </div>
            <p className="text-lg font-display text-slate-300">Ready to Materialize</p>
            <p className="text-sm text-slate-500 mt-2">Configure the parameters on the left and initiate sequence.</p>
          </div>
        )}
      </div>
    </div>
  );
};
