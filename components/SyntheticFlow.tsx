
import React from 'react';
import { SyntheticStep } from '../types';

interface SyntheticFlowProps {
  steps: SyntheticStep[];
}

const SyntheticFlow: React.FC<SyntheticFlowProps> = ({ steps }) => {
  return (
    <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-lg">
       <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
        Synthetic Optimization Pathway
      </h3>
      <div className="flex flex-col gap-6">
        {steps.map((step, idx) => (
          <div key={idx} className="flex gap-4 items-start">
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-sm">
                {step.step}
              </div>
              {idx < steps.length - 1 && <div className="w-0.5 h-16 bg-gradient-to-b from-emerald-500/30 to-transparent"></div>}
            </div>
            <div className="flex-1 group">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 group-hover:border-emerald-500/50 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-slate-200">{step.reaction}</h4>
                  <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-widest">Efficiency Optimized</span>
                </div>
                <p className="text-sm text-slate-400 mb-3">{step.description}</p>
                <div className="flex flex-wrap gap-2">
                  {step.reagents.map((r, i) => (
                    <span key={i} className="px-2 py-0.5 bg-emerald-500/5 text-emerald-300 text-[10px] rounded border border-emerald-500/20">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SyntheticFlow;
