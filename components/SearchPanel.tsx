
import React, { useState } from 'react';
import { Project, User } from '../types';
import { checkSubstructure, calculateSimilarity } from '../services/rdkitService';

interface SearchPanelProps {
  currentUser: User;
  onSelect: (project: Project) => void;
}

const SearchPanel: React.FC<SearchPanelProps> = ({ currentUser, onSelect }) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'substructure' | 'similarity'>('substructure');
  const [results, setResults] = useState<Project[]>([]);

  const handleSearch = () => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    let filtered = currentUser.projects.map(p => {
      if (mode === 'substructure') {
        const isMatch = checkSubstructure(p.smiles, query);
        return isMatch ? p : null;
      } else {
        const score = calculateSimilarity(p.smiles, query);
        return score > 0.5 ? { ...p, similarityScore: score } : null;
      }
    }).filter((p): p is Project => p !== null);

    if (mode === 'similarity') {
      filtered.sort((a, b) => (b.similarityScore || 0) - (a.similarityScore || 0));
    }

    setResults(filtered);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 p-4 bg-slate-950/50 rounded-xl border border-slate-800">
        <div className="flex gap-2 p-1 bg-slate-900 rounded-lg border border-slate-800">
          <button 
            onClick={() => setMode('substructure')}
            className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded transition-all ${mode === 'substructure' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Substructure
          </button>
          <button 
            onClick={() => setMode('similarity')}
            className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded transition-all ${mode === 'similarity' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Similarity
          </button>
        </div>
        <div className="flex gap-2">
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Query SMILES..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-indigo-300 outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button 
            onClick={handleSearch}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
        {results.length === 0 && query && (
          <p className="text-[10px] text-slate-600 text-center italic py-4">No matches found in library.</p>
        )}
        {results.map(proj => (
          <button
            key={proj.id}
            onClick={() => onSelect(proj)}
            className="w-full flex items-center justify-between p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-all text-left group"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-200 truncate">{proj.name}</p>
              <p className="text-[10px] text-slate-500 font-mono truncate">{proj.smiles}</p>
            </div>
            {mode === 'similarity' && proj.similarityScore && (
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded border border-emerald-400/20">
                {(proj.similarityScore * 100).toFixed(0)}%
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchPanel;
