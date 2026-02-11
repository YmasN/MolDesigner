
import React from 'react';
import { ChemicalAnalysis } from '../types';

interface ResearchPanelProps {
  analysis: ChemicalAnalysis | null;
}

const ResearchPanel: React.FC<ResearchPanelProps> = ({ analysis }) => {
  if (!analysis) return null;

  const getSourceType = (uri: string) => {
    if (uri.includes('pubmed')) return 'PubMed';
    if (uri.includes('chembl')) return 'ChEMBL';
    if (uri.includes('clinicaltrials')) return 'ClinicalTrials';
    if (uri.includes('uniprot')) return 'UniProt';
    if (uri.includes('pubchem')) return 'PubChem';
    if (uri.includes('wiley')) return 'Wiley';
    if (uri.includes('elsevier')) return 'Elsevier';
    return 'Scientific Source';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700 shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
           <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
        </div>

        <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
          <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          Intellectual Property & Literature Grounding
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
           <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800">
              <p className="text-[10px] uppercase font-bold text-indigo-400 mb-1">Mechanism of Action (MOA)</p>
              <p className="text-sm text-slate-300 leading-relaxed">{analysis.mechanismOfAction || 'Not explicitly identified in indexed datasets.'}</p>
           </div>
           <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800">
              <p className="text-[10px] uppercase font-bold text-emerald-400 mb-1">Clinical Investigation Status</p>
              <p className="text-sm text-slate-300 leading-relaxed">{analysis.clinicalStatus || 'Pre-clinical / Discovery Phase'}</p>
           </div>
        </div>

        <div className="space-y-3">
           <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-[0.2em] mb-4">Referenced Data Chunks (External Validation)</h4>
           {analysis.sources && analysis.sources.length > 0 ? (
             <div className="grid gap-2">
               {analysis.sources.map((source, idx) => (
                 <a 
                   key={idx} 
                   href={source.uri} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="flex items-center justify-between p-3 bg-slate-800/30 hover:bg-slate-800 transition-colors border border-slate-700/50 rounded-xl group"
                 >
                   <div className="flex items-center gap-3 min-w-0">
                     <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded font-bold uppercase whitespace-nowrap">
                       {getSourceType(source.uri)}
                     </span>
                     <p className="text-xs text-slate-300 truncate font-medium group-hover:text-white transition-colors">{source.title}</p>
                   </div>
                   <svg className="w-4 h-4 text-slate-500 group-hover:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 012-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                 </a>
               ))}
             </div>
           ) : (
             <div className="p-8 text-center bg-slate-950/30 border border-dashed border-slate-800 rounded-xl">
               <p className="text-xs text-slate-600 italic">Initiating deep web crawling for scientific grounding...</p>
             </div>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ResourceCard icon="🧬" title="STRING DB" desc="Protein Network Analysis" uri="https://string-db.org/" />
        <ResourceCard icon="🧪" title="PubChem GHS" desc="Safety & Toxicity Data" uri="https://pubchem.ncbi.nlm.nih.gov/" />
        <ResourceCard icon="📋" title="Open Targets" desc="Evidence Platform" uri="https://platform.opentargets.org/" />
      </div>
    </div>
  );
};

const ResourceCard = ({ icon, title, desc, uri }: { icon: string; title: string; desc: string; uri: string }) => (
  <a href={uri} target="_blank" className="p-4 bg-slate-900 border border-slate-700 rounded-xl hover:border-indigo-500/50 transition-all group flex items-center gap-4">
    <span className="text-2xl">{icon}</span>
    <div>
      <h4 className="text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">{title}</h4>
      <p className="text-[10px] text-slate-500 uppercase">{desc}</p>
    </div>
  </a>
);

export default ResearchPanel;
