
import React, { useState, useEffect, useCallback } from 'react';
import MoleculeViewer from './components/MoleculeViewer';
import Molecule3DViewer from './components/Molecule3DViewer';
import VoiceInput from './components/VoiceInput';
import AnalysisPanel from './components/AnalysisPanel';
import SyntheticFlow from './components/SyntheticFlow';
import PropertyCharts from './components/PropertyCharts';
import AuthOverlay from './components/AuthOverlay';
import FeedbackModal from './components/FeedbackModal';
import SearchPanel from './components/SearchPanel';
import { initRDKit } from './services/rdkitService';
import { analyzeMolecule, processVoiceCommand } from './services/geminiService';
import { MoleculeState, User, Project } from './types';
import { saveUser } from './services/storageService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [molecule, setMolecule] = useState<MoleculeState>({
    smiles: 'CC(=O)Oc1ccccc1C(=O)O', // Aspirin
    analysis: null,
    loading: false,
    error: null,
  });
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [tab, setTab] = useState<'analysis' | 'pathway' | 'charts' | 'search'>('analysis');
  const [isProcessing, setIsProcessing] = useState(false);
  const [rdkitReady, setRdkitReady] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  useEffect(() => {
    initRDKit().then((rd) => {
      if (rd) setRdkitReady(true);
    });
  }, []);

  const handleAnalysis = useCallback(async (smiles: string) => {
    if (!smiles) return;
    setMolecule(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await analyzeMolecule(smiles);
      setMolecule(prev => ({ ...prev, analysis: result, loading: false }));
      
      if (currentUser) {
        const updatedUser = { ...currentUser };
        const existingProj = updatedUser.projects.find(p => p.smiles === smiles);
        if (!existingProj) {
          updatedUser.projects.unshift({
            id: crypto.randomUUID(),
            name: result.name || 'Untitled Compound',
            smiles,
            analysis: result,
            createdAt: Date.now()
          });
          setCurrentUser(updatedUser);
          saveUser(updatedUser);
        }
      }
    } catch (e: any) {
      setMolecule(prev => ({ ...prev, error: "Failed to analyze molecular structure.", loading: false }));
    }
  }, [currentUser]);

  const handleVoiceCommand = useCallback(async (command: string) => {
    setIsProcessing(true);
    try {
      const result = await processVoiceCommand(molecule.smiles, command);
      setMolecule(prev => ({ 
        ...prev, 
        smiles: result.updatedSmiles, 
        error: null,
        analysis: null
      }));
      handleAnalysis(result.updatedSmiles);
    } catch (e: any) {
      setMolecule(prev => ({ ...prev, error: "Failed to process voice command." }));
    } finally {
      setIsProcessing(false);
    }
  }, [molecule.smiles, handleAnalysis]);

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const loadProject = (proj: Project) => {
    setMolecule({
      smiles: proj.smiles,
      analysis: proj.analysis,
      loading: false,
      error: null
    });
    setTab('analysis');
  };

  const generateReport = () => {
    window.print();
  };

  if (!currentUser) {
    return <AuthOverlay onLogin={setCurrentUser} />;
  }

  if (!rdkitReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 font-medium">Initializing Chemical Intelligence Engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md z-50 flex-shrink-0 no-print">
        <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">ChemiVoice</h1>
              <p className="text-[10px] uppercase tracking-[0.3em] text-indigo-400 font-bold">Molecular Architect v5.0</p>
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            <button 
              onClick={generateReport}
              disabled={!molecule.analysis}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 text-xs font-bold uppercase tracking-widest rounded-lg border border-indigo-500/30 transition-all disabled:opacity-30"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Intelligence Report
            </button>
            <div className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <button onClick={() => setIsFeedbackOpen(true)} className="hover:text-white transition-colors flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                Feedback
              </button>
              <div className="h-4 w-px bg-slate-800"></div>
              <div className="flex items-center gap-3 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-slate-200">@{currentUser.username}</span>
                <button onClick={handleLogout} className="text-slate-500 hover:text-rose-400 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: Projects */}
        <aside className="w-80 border-r border-slate-800 bg-slate-900/30 overflow-y-auto custom-scrollbar hidden xl:block p-6 no-print">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Archive & Discovery</h3>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">{currentUser.projects.length} Items</span>
          </div>
          <div className="space-y-3">
            {currentUser.projects.length === 0 ? (
              <p className="text-xs text-slate-600 italic">No saved investigations yet.</p>
            ) : (
              currentUser.projects.map(proj => (
                <button
                  key={proj.id}
                  onClick={() => loadProject(proj)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${molecule.smiles === proj.smiles ? 'bg-indigo-600/10 border-indigo-500/50 shadow-lg shadow-indigo-600/5' : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'}`}
                >
                  <p className="text-xs font-bold text-slate-200 truncate mb-1">{proj.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono truncate">{proj.smiles}</p>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Content Grid */}
        <main className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 overflow-y-auto custom-scrollbar">
            
            {/* Editor & Visualization */}
            <div className="lg:col-span-5 flex flex-col gap-6 no-print">
              <div className="flex-1 relative min-h-[450px]">
                {viewMode === '2d' ? (
                  <MoleculeViewer smiles={molecule.smiles} />
                ) : (
                  <Molecule3DViewer smiles={molecule.smiles} />
                )}
                
                {/* View Toggles */}
                <div className="absolute top-4 left-4 flex gap-2 p-1 bg-slate-950/80 backdrop-blur rounded-lg border border-slate-700">
                  <button onClick={() => setViewMode('2d')} className={`px-4 py-1 text-[10px] font-bold uppercase rounded ${viewMode === '2d' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>2D Render</button>
                  <button onClick={() => setViewMode('3d')} className={`px-4 py-1 text-[10px] font-bold uppercase rounded ${viewMode === '3d' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>3D Model</button>
                </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-700 shadow-xl space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                    <span>Target Molecular String</span>
                    <span className="text-indigo-400">Lipinski-Validated</span>
                  </label>
                  <input 
                    type="text" 
                    value={molecule.smiles}
                    onChange={(e) => setMolecule(prev => ({ ...prev, smiles: e.target.value, analysis: null }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 font-mono text-sm text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all border-l-4 border-l-indigo-600"
                    placeholder="Input SMILES/SDF block..."
                  />
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => handleAnalysis(molecule.smiles)}
                    disabled={molecule.loading || !molecule.smiles}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-all flex items-center justify-center gap-3 transform active:scale-95"
                  >
                    {molecule.loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    )}
                    Probe Intelligence
                  </button>
                </div>

                <div className="pt-6 border-t border-slate-800">
                  <VoiceInput onCommand={handleVoiceCommand} isProcessing={isProcessing} />
                </div>
              </div>
            </div>

            {/* Analysis & Advanced Visualization */}
            <div className="lg:col-span-7 flex flex-col gap-6 overflow-hidden">
              <div className="flex gap-4 p-1 bg-slate-900 border border-slate-800 rounded-xl flex-shrink-0 no-print">
                {(['analysis', 'pathway', 'charts', 'search'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${tab === t ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    {t === 'analysis' ? 'Report' : t === 'pathway' ? 'Synthesis' : t === 'charts' ? 'Profiling' : 'Search'}
                  </button>
                ))}
              </div>

              {/* Print Only Header */}
              <div className="print-only mb-12 border-b-2 border-slate-200 pb-6">
                <h1 className="text-4xl font-black text-slate-900">ChemiVoice Molecular Intelligence Report</h1>
                <p className="text-slate-500 mt-2 font-mono uppercase tracking-widest">Candidate ID: {molecule.analysis?.name || 'GEN-CHEM-ARCH-001'}</p>
                <div className="mt-8">
                  <MoleculeViewer smiles={molecule.smiles} />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 min-h-0">
                {molecule.loading ? (
                   <div className="h-full flex flex-col items-center justify-center space-y-6 bg-slate-900 rounded-2xl border border-slate-800">
                      <div className="relative">
                        <div className="w-24 h-24 border-4 border-indigo-500/10 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <div className="text-center">
                        <h3 className="text-xl font-bold text-slate-100">Synchronizing with AI Nodes</h3>
                        <p className="text-sm text-slate-500">Mapping synthetic topologies and docking simulations...</p>
                      </div>
                   </div>
                ) : (
                  <>
                    <div className={tab === 'analysis' ? 'block' : 'hidden md:print:block'}>
                      <AnalysisPanel analysis={molecule.analysis} />
                    </div>
                    {tab === 'pathway' && (
                      molecule.analysis ? <div className="report-card"><SyntheticFlow steps={molecule.analysis.syntheticRoute} /></div> : <div className="h-64 flex items-center justify-center text-slate-600 italic">No pathway data available.</div>
                    )}
                    {tab === 'charts' && (
                      molecule.analysis ? <div className="report-card"><PropertyCharts analysis={molecule.analysis} /></div> : <div className="h-64 flex items-center justify-center text-slate-600 italic">No profiling data available.</div>
                    )}
                    {tab === 'search' && (
                      <div className="no-print animate-in fade-in duration-500">
                         <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                          <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                          Library Query Engine
                        </h3>
                        <SearchPanel currentUser={currentUser} onSelect={loadProject} />
                      </div>
                    )}
                    {/* Ensure all major sections are included in print regardless of tab */}
                    <div className="print-only">
                       <SyntheticFlow steps={molecule.analysis?.syntheticRoute || []} />
                       <div className="mt-8">
                         <PropertyCharts analysis={molecule.analysis!} />
                       </div>
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>
        </main>
      </div>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} smiles={molecule.smiles} />
    </div>
  );
};

export default App;
