
import React from 'react';
import { ChEMBLData } from '../types';

interface ChEMBLInsightsProps {
  data: ChEMBLData | null | undefined;
}

const ChEMBLInsights: React.FC<ChEMBLInsightsProps> = ({ data }) => {
  if (!data) {
    return (
      <div className="p-6 bg-slate-900 rounded-xl border border-slate-700/50 text-center">
        <p className="text-slate-500 italic text-sm">No exact match found in ChEMBL Database.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="bg-slate-900 p-6 rounded-xl border border-indigo-500/30 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2">
           <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 uppercase">
             ChEMBL Verified
           </span>
        </div>
        
        <div className="mb-6">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
            Bioactivity Profile
          </h3>
          <p className="text-sm font-mono text-indigo-300 mt-1">{data.chemblId} {data.prefName && `• ${data.prefName}`}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Max Clinical Phase</p>
            <p className="text-lg font-mono text-slate-200">{data.maxPhase || 'Discovery'}</p>
          </div>
          <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Molecule Type</p>
            <p className="text-lg font-mono text-slate-200 capitalize">{data.moleculeType || 'Small Molecule'}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-2">Key Assay Results</h4>
          {data.activities.length > 0 ? (
            <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2 pr-2">
              {data.activities.map((act, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-800/30 border border-slate-700/50 rounded-lg text-xs">
                  <span className="text-slate-300 font-medium truncate max-w-[150px]">{act.target}</span>
                  <div className="text-right">
                    <span className="text-indigo-400 font-mono font-bold">{act.type} {act.relation} {act.value}</span>
                    <span className="text-slate-500 ml-1">{act.units}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-600 italic">No specific bioactivity records found.</p>
          )}
        </div>
      </div>
      
      <div className="text-[10px] text-slate-600 flex items-center justify-center gap-2">
        <span>Source: EMBL-EBI ChEMBL Open Data</span>
        <div className="w-1 h-1 rounded-full bg-slate-700"></div>
        <a href={`https://www.ebi.ac.uk/chembl/compound_report_card/${data.chemblId}/`} target="_blank" className="text-indigo-500 hover:underline">View Report Card</a>
      </div>
    </div>
  );
};

export default ChEMBLInsights;
