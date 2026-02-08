
import React, { useEffect } from 'react';
import { getRDKit } from '../services/rdkitService';

interface MoleculeViewerProps {
  smiles: string;
}

const MoleculeViewer: React.FC<MoleculeViewerProps> = ({ smiles }) => {
  useEffect(() => {
    const rdkit = getRDKit();
    if (!rdkit || !smiles) return;

    const div = document.getElementById('molecule-container');
    if (!div) return;

    try {
      const mol = rdkit.get_mol(smiles);
      if (mol) {
        div.innerHTML = mol.get_svg();
        mol.delete();
      } else {
        div.innerHTML = '<div class="text-red-500 p-4">Invalid SMILES Structure</div>';
      }
    } catch (e) {
      div.innerHTML = '<div class="text-red-500 p-4">Error Rendering Molecule</div>';
    }
  }, [smiles]);

  return (
    <div className="w-full h-full bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-center overflow-hidden shadow-2xl relative">
      <div id="molecule-container" className="w-full h-full flex items-center justify-center p-4">
        {!smiles && <p className="text-slate-500 italic">No structure defined...</p>}
      </div>
      <div className="absolute bottom-4 left-4 bg-slate-800/80 px-3 py-1 rounded-full text-xs font-mono text-slate-400 border border-slate-700">
        RDKit 2D Render
      </div>
    </div>
  );
};

export default MoleculeViewer;
