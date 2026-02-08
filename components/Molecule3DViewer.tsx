
import React, { useEffect, useRef, useState } from 'react';
import { getRDKit } from '../services/rdkitService';

declare global {
  interface Window {
    $3Dmol: any;
  }
}

interface Molecule3DViewerProps {
  smiles: string;
}

const Molecule3DViewer: React.FC<Molecule3DViewerProps> = ({ smiles }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);
  const [measureMode, setMeasureMode] = useState(false);
  const [selectedAtoms, setSelectedAtoms] = useState<any[]>([]);
  const [distance, setDistance] = useState<number | null>(null);

  useEffect(() => {
    const rdkit = getRDKit();
    if (!rdkit || !smiles || !containerRef.current) return;

    try {
      const mol = rdkit.get_mol(smiles);
      if (!mol) return;
      
      const sdf = mol.get_new_coords ? mol.get_new_coords() : mol.get_molblock();
      
      containerRef.current.innerHTML = '';
      const viewer = window.$3Dmol.createViewer(containerRef.current, {
        backgroundColor: 'transparent'
      });
      viewerRef.current = viewer;
      
      viewer.addModel(sdf, "sdf");
      viewer.setStyle({}, { stick: { radius: 0.15, colorscheme: 'Jmol' }, sphere: { scale: 0.25 } });
      
      // Enable atom picking for measurements
      viewer.setClickable({}, true, (atom: any) => {
        if (measureMode) {
          setSelectedAtoms(prev => {
            const next = [...prev, atom];
            if (next.length === 2) {
              const d = Math.sqrt(
                Math.pow(next[0].x - next[1].x, 2) +
                Math.pow(next[0].y - next[1].y, 2) +
                Math.pow(next[0].z - next[1].z, 2)
              );
              setDistance(d);
              
              // Draw measurement line
              viewer.addLine({
                start: { x: next[0].x, y: next[0].y, z: next[0].z },
                end: { x: next[1].x, y: next[1].y, z: next[1].z },
                color: 'yellow',
                linewidth: 2
              });
              
              viewer.addLabel(`${d.toFixed(2)}Å`, {
                position: { 
                  x: (next[0].x + next[1].x) / 2, 
                  y: (next[0].y + next[1].y) / 2, 
                  z: (next[0].z + next[1].z) / 2 
                },
                backgroundColor: 'black',
                fontColor: 'white',
                fontSize: 12
              });
              viewer.render();
              return [];
            }
            return next;
          });
        }
      });

      viewer.zoomTo();
      viewer.render();
      mol.delete();
    } catch (e) {
      console.error("3D Render error", e);
    }
  }, [smiles, measureMode]);

  const resetCamera = () => {
    if (viewerRef.current) {
      viewerRef.current.zoomTo();
      viewerRef.current.render();
    }
  };

  const clearMeasurements = () => {
    setDistance(null);
    setSelectedAtoms([]);
    if (viewerRef.current) {
      viewerRef.current.removeAllLabels();
      viewerRef.current.removeAllShapes();
      viewerRef.current.render();
    }
  };

  return (
    <div className="w-full h-full bg-slate-900 rounded-xl border border-slate-700 overflow-hidden shadow-2xl relative group">
      <div ref={containerRef} className="w-full h-full min-h-[400px]" />
      
      {/* HUD & Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button 
          onClick={() => setMeasureMode(!measureMode)}
          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all border ${measureMode ? 'bg-amber-500 border-amber-400 text-black' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'}`}
        >
          {measureMode ? 'Measure: ON' : 'Measure: OFF'}
        </button>
        {measureMode && (
          <button 
            onClick={clearMeasurements}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-[10px] font-bold uppercase rounded-lg text-slate-400 hover:text-white transition-all"
          >
            Clear Data
          </button>
        )}
        <button 
          onClick={resetCamera}
          className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-[10px] font-bold uppercase rounded-lg text-slate-400 hover:text-white transition-all"
        >
          Reset View
        </button>
      </div>

      <div className="absolute bottom-4 left-4 flex flex-col gap-1">
        <div className="bg-slate-800/80 px-2 py-1 rounded text-[10px] text-slate-400 border border-slate-700">
          INTERACTIVE 3D • GL_ACCELERATED
        </div>
        {measureMode && (
           <div className="bg-amber-500/10 px-2 py-1 rounded text-[10px] text-amber-400 border border-amber-500/20">
            {selectedAtoms.length === 1 ? 'Select second atom...' : 'Click atoms to measure distance'}
          </div>
        )}
      </div>

      {distance !== null && (
        <div className="absolute top-4 left-4 bg-indigo-600 px-3 py-1.5 rounded-lg text-sm font-mono font-bold shadow-lg animate-in zoom-in-75">
          {distance.toFixed(3)} Å
        </div>
      )}
    </div>
  );
};

export default Molecule3DViewer;
