
export interface SyntheticStep {
  step: number;
  reaction: string;
  reagents: string[];
  yield?: string;
  description: string;
}

export interface SARSuggestion {
  modification: string;
  rational: string;
  expectedImpact: 'Higher Potency' | 'Lower Toxicity' | 'Better ADME' | 'Improved Solubility';
}

export interface ChemicalAnalysis {
  name?: string;
  drugClass?: string;
  therapeuticArea?: string;
  syntheticRoute: SyntheticStep[];
  sarInsights: SARSuggestion[];
  molecularProperties: {
    mw: number;
    logP: number;
    hbd: number;
    hba: number;
    psa: number;
  };
}

export interface VoiceCommandResult {
  updatedSmiles: string;
  actionTaken: string;
  explanation: string;
}

export interface Project {
  id: string;
  name: string;
  smiles: string;
  analysis: ChemicalAnalysis | null;
  createdAt: number;
  similarityScore?: number;
}

export interface MoleculeState {
  smiles: string;
  analysis: ChemicalAnalysis | null;
  loading: boolean;
  error: string | null;
}

export interface FeedbackEntry {
  id: string;
  type: 'error' | 'suggestion' | 'general';
  content: string;
  smiles: string;
  timestamp: number;
}

export interface SearchState {
  query: string;
  results: Project[];
  isSubstructure: boolean;
}

// Added User interface to fix import error in AuthOverlay.tsx
export interface User {
  id: string;
  username: string;
  projects: Project[];
}
