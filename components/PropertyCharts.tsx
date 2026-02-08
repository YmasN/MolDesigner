
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChemicalAnalysis } from '../types';

interface PropertyChartsProps {
  analysis: ChemicalAnalysis | null;
}

const PropertyCharts: React.FC<PropertyChartsProps> = ({ analysis }) => {
  if (!analysis) {
    return (
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-lg h-64 flex items-center justify-center">
        <p className="text-slate-500 italic">No property data available for rendering charts.</p>
      </div>
    );
  }

  const data = [
    { name: 'MW', value: analysis.molecularProperties.mw, fill: '#6366f1', limit: 500 },
    { name: 'LogP', value: analysis.molecularProperties.logP, fill: '#8b5cf6', limit: 5 },
    { name: 'HBD', value: analysis.molecularProperties.hbd, fill: '#ec4899', limit: 5 },
    { name: 'HBA', value: analysis.molecularProperties.hba, fill: '#f43f5e', limit: 10 },
    { name: 'PSA', value: analysis.molecularProperties.psa, fill: '#14b8a6', limit: 140 },
  ];

  return (
    <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-lg">
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
        Property Relationship Profile
      </h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip 
              cursor={{ fill: '#1e293b' }}
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={entry.value > entry.limit ? 1 : 0.7} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[10px] text-slate-500 mt-4 text-center italic">Lipinski's Rule of Five compliance indicated by opacity levels.</p>
    </div>
  );
};

export default PropertyCharts;
