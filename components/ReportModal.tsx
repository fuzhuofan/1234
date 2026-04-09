
import React, { useState, useEffect } from 'react';
import { ReportData } from '../types';

interface ReportModalProps {
  report: ReportData;
  onClose: () => void;
}

const ReportModal: React.FC<ReportModalProps> = ({ report, onClose }) => {
  const [displayedContent, setDisplayedContent] = useState('');
  
  // Typewriter effect
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < report.content.length) {
        setDisplayedContent(prev => prev + report.content.charAt(index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 10); // Speed

    return () => clearInterval(interval);
  }, [report.content]);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-surface w-full max-w-4xl h-[90vh] rounded-xl shadow-2xl border border-border flex flex-col overflow-hidden animate-slide-up" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-elevated">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
               <i className="fa-solid fa-file-contract text-xl"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-main">{report.title}</h2>
              <p className="text-xs text-muted">ID: {report.id} | Generated: {report.generatedAt}</p>
            </div>
          </div>
          <div className="flex gap-2">
             <button className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-primary/30 transition-all flex items-center gap-2">
               <i className="fa-solid fa-download"></i> 下载 PDF
             </button>
             <button onClick={onClose} className="bg-elevated hover:bg-border text-body px-4 py-2 rounded-lg text-sm transition-colors">
               <i className="fa-solid fa-xmark"></i>
             </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-base">
           <div className="max-w-3xl mx-auto bg-white text-slate-900 p-12 rounded shadow-xl min-h-full font-serif leading-relaxed whitespace-pre-wrap">
              {displayedContent}
              <span className="inline-block w-2 h-5 bg-slate-900 ml-1 animate-pulse"></span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
