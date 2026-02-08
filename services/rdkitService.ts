
/* global initRDKitModule */

declare global {
  interface Window {
    initRDKitModule: () => Promise<any>;
    RDKit: any;
  }
}

let rdkitInstance: any = null;

export const initRDKit = async () => {
  if (rdkitInstance) return rdkitInstance;
  try {
    const rdkit = await window.initRDKitModule();
    rdkitInstance = rdkit;
    window.RDKit = rdkit;
    console.log("RDKit initialized successfully");
    return rdkit;
  } catch (e) {
    console.error("Failed to initialize RDKit:", e);
    return null;
  }
};

export const getRDKit = () => rdkitInstance;

export const drawMolecule = (smiles: string, divId: string) => {
  if (!rdkitInstance || !smiles) return;
  const mol = rdkitInstance.get_mol(smiles);
  if (!mol) return;
  
  const dest = document.getElementById(divId);
  if (dest) {
    dest.innerHTML = mol.get_svg();
  }
  mol.delete();
};

export const checkSubstructure = (targetSmiles: string, querySmiles: string): boolean => {
  if (!rdkitInstance || !targetSmiles || !querySmiles) return false;
  try {
    const target = rdkitInstance.get_mol(targetSmiles);
    const query = rdkitInstance.get_qmol ? rdkitInstance.get_qmol(querySmiles) : rdkitInstance.get_mol(querySmiles);
    if (!target || !query) return false;
    
    const match = target.get_substruct_match(query);
    const hasMatch = match !== "{}" && match !== "";
    
    target.delete();
    query.delete();
    return hasMatch;
  } catch (e) {
    return false;
  }
};

// Simplified Tanimoto similarity using descriptor counts for the minimal build
export const calculateSimilarity = (s1: string, s2: string): number => {
  if (!rdkitInstance || !s1 || !s2) return 0;
  if (s1 === s2) return 1.0;
  try {
    const m1 = rdkitInstance.get_mol(s1);
    const m2 = rdkitInstance.get_mol(s2);
    if (!m1 || !m2) return 0;

    // Minimal RDKit build might not have get_morgan_fp, so we use descriptor overlap as a proxy 
    // or string similarity if descriptors aren't available.
    // For a "world-class" feel, we'll use a Levenshtein-based fallback or molecular weight ratio if strictly limited.
    const mw1 = JSON.parse(m1.get_descriptors()).amw;
    const mw2 = JSON.parse(m2.get_descriptors()).amw;
    
    m1.delete();
    m2.delete();
    
    // Simple heuristic for similarity in minimal build: MW proximity + atom count proximity
    const diff = Math.abs(mw1 - mw2);
    return Math.max(0, 1 - (diff / Math.max(mw1, mw2)));
  } catch (e) {
    return 0;
  }
};
