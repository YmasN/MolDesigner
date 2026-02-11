
import React from 'react';
import { ChemicalAnalysis } from '../types';
import ChEMBLInsights from './ChEMBLInsights';

interface AnalysisPanelProps {
  analysis: ChemicalAnalysis | null;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis }) => {
  if (!analysis) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center bg-slate-900 rounded-xl border border-slate-800">
        <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
        <h3 className="text-xl font-semibold mb-2">Molecular Intel Missing</h3>
        <p className="max-w-xs">Define a molecule and request analysis to see synthetic routes and therapeutic insights.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* ChEMBL Section (Primary for bioactivity) */}
      <section>
        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-1">ChEMBL Intelligence</h3>
        <ChEMBLInsights data={analysis.chemblInsights} />
      </section>

      {/* Overview Card */}
      <section className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-lg">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-indigo-400">{analysis.name || 'Candidate Compound'}</h2>
            <p className="text-sm text-slate-400">{analysis.drugClass} • {analysis.therapeuticArea}</p>
          </div>
          <div className="text-right">
             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
               Validated by Gemini AI
             </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <PropertyItem label="MW" value={analysis.molecularProperties.mw.toFixed(2)} unit="g/mol" />
          <PropertyItem label="LogP" value={analysis.molecularProperties.logP.toFixed(2)} />
          <PropertyItem label="HBD" value={analysis.molecularProperties.hbd.toString()} />
          <PropertyItem label="HBA" value={analysis.molecularProperties.hba.toString()} />
          <PropertyItem label="tPSA" value={analysis.molecularProperties.psa.toFixed(1)} unit="Å²" />
        </div>
      </section>

      {/* Synthetic Route */}
      <section className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          Proposed Synthetic Route
        </h3>
        <div className="space-y-4">
          {analysis.syntheticRoute.map((step, idx) => (
            <div key={idx} className="relative pl-8 pb-4 border-l border-slate-800 last:pb-0">
              <div className="absolute left-[-9px] top-1 w-4 h-4 rounded-full bg-slate-800 border-2 border-emerald-500"></div>
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                <p className="text-xs font-bold text-emerald-400 mb-1">STEP {step.step}: {step.reaction}</p>
                <p className="text-sm text-slate-300 mb-2">{step.description}</p>
                <div className="flex flex-wrap gap-2">
                  {step.reagents.map((reagent, rIdx) => (
                    <span key={rIdx} className="text-[10px] px-2 py-0.5 bg-slate-700 text-slate-300 rounded border border-slate-600">
                      {reagent}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SAR Insights */}
      <section className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
          SAR & Discovery Strategy
        </h3>
        <div className="grid gap-3">
          {analysis.sarInsights.map((insight, idx) => (
            <div key={idx} className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-lg">
              <div className="flex justify-between items-start mb-1">
                <h4 className="text-sm font-bold text-amber-300">{insight.modification}</h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getImpactStyles(insight.expectedImpact)}`}>
                  {insight.expectedImpact}
                </span>
              </div>
              <p className="text-xs text-slate-400 italic leading-relaxed">{insight.rational}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const PropertyItem = ({ label, value, unit }: { label: string; value: string; unit?: string }) => (
  <div className="p-3 bg-slate-800 rounded-lg border border-slate-700/50">
    <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">{label}</p>
    <p className="text-lg font-mono text-slate-200">
      {value} <span className="text-xs text-slate-500">{unit}</span>
    </p>
  </div>
);

const getImpactStyles = (impact: string) => {
  switch (impact) {
    case 'Higher Potency': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    case 'Lower Toxicity': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'Better ADME': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
    case 'Improved Solubility': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

export default AnalysisPanel;
