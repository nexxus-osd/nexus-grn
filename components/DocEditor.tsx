import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DocItem } from '../types';

interface DocEditorProps {
  doc: DocItem;
  onClose: () => void;
  onUpdateContent: (id: string, content: string) => void;
  onRenameItem: (id: string, newName: string) => void;
  theme: any;
  darkMode?: boolean;
}

export const DocEditor: React.FC<DocEditorProps> = ({ doc, onClose, onUpdateContent, onRenameItem, theme, darkMode }) => {
  const [content, setContent] = useState(doc.content || '');
  const [name, setName] = useState(doc.name);

  // Sync local state when external doc changes (e.g. initial load)
  useEffect(() => {
    // Only update if the doc ID actually changes, preserving current edits for the active doc
    // But since `DocEditor` is likely remounted or `doc` prop changes, we need to be careful.
    // Given the parent logic: if editingDocId changes, a new DocEditor is rendered if we key it or simply re-renders.
    // We should safely update local state if the doc.id changes.
    setContent(doc.content || '');
    setName(doc.name);
  }, [doc.id]);

  // Debounce content updates
  useEffect(() => {
    const handler = setTimeout(() => {
      // Only call update if content actually differs from prop to avoid redundant potential loops
      if (content !== (doc.content || '')) {
        onUpdateContent(doc.id, content);
      }
    }, 1000); // 1 second debounce

    return () => clearTimeout(handler);
  }, [content, doc.id, onUpdateContent]); // Removed doc.content dependency to avoid resetting timer on prop update from self

  // Debounce name updates
  useEffect(() => {
    const handler = setTimeout(() => {
       if (name !== doc.name && name.trim()) {
         onRenameItem(doc.id, name);
       }
    }, 1000);
    return () => clearTimeout(handler);
  }, [name, doc.id, onRenameItem]);

  return (
    <div className={`h-full flex flex-col ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} rounded-3xl border shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-300`}>
      <header className={`px-6 py-3 border-b ${darkMode ? 'border-slate-700 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'} flex items-center justify-between`}>
        <div className="flex items-center gap-3 flex-1">
          <button onClick={onClose} className={`p-2 hover:bg-slate-900 rounded-lg text-slate-500 hover:${theme.text} transition-all border border-transparent hover:border-slate-700`}>
            <ArrowLeft size={16} />
          </button>
          <div className="flex-1 max-w-md">
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`bg-transparent text-base font-black ${darkMode ? 'text-white' : 'text-slate-900'} tracking-tight outline-none w-full`}
              placeholder="Título del documento..."
            />
            <p className={`text-[8px] ${darkMode ? 'text-slate-500' : 'text-slate-400'} font-bold uppercase tracking-widest px-1`}>
                {content !== (doc.content || '') ? 'Guardando...' : `Guardado • ${doc.updatedAt || 'Reciente'}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <button onClick={onClose} className={`px-5 py-2 ${theme.primary} text-white rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg transition-all hover:brightness-110`}>
             Cerrar
           </button>
        </div>
      </header>
      <div className="flex-1 relative">
          <textarea
            autoFocus
            className={`absolute inset-0 p-8 ${darkMode ? 'text-slate-300' : 'text-slate-700'} text-sm font-medium focus:outline-none resize-none leading-relaxed bg-transparent`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Comienza a redactar..."
          />
      </div>
    </div>
  );
};
