
import { ChEMBLData, ChEMBLActivity } from '../types';

const BASE_URL = 'https://www.ebi.ac.uk/chembl/api/data';

/**
 * Fetches bioactivity data from ChEMBL using a SMILES string.
 * Uses the ChEMBL API to find a molecule and its associated bioactivities.
 */
export const fetchChEMBLData = async (smiles: string): Promise<ChEMBLData | null> => {
  try {
    // 1. Find the molecule by SMILES (similarity search 100% or exact)
    // ChEMBL API expects encoded SMILES
    const encodedSmiles = encodeURIComponent(smiles);
    const molResponse = await fetch(`${BASE_URL}/molecule.json?molecule_structures__canonical_smiles=${encodedSmiles}&limit=1`);
    
    if (!molResponse.ok) return null;
    const molData = await molResponse.json();

    if (!molData.molecules || molData.molecules.length === 0) return null;

    const molecule = molData.molecules[0];
    const chemblId = molecule.molecule_chembl_id;

    // 2. Fetch activities for this ChEMBL ID
    const actResponse = await fetch(`${BASE_URL}/activity.json?molecule_chembl_id=${chemblId}&limit=10&order_by=-pchembl_value`);
    
    let activities: ChEMBLActivity[] = [];
    if (actResponse.ok) {
      const actData = await actResponse.json();
      activities = actData.activities.map((act: any) => ({
        target: act.target_pref_name || 'Unknown Target',
        type: act.standard_type || 'Activity',
        value: act.standard_value || act.value,
        units: act.standard_units || act.units,
        relation: act.standard_relation || '='
      }));
    }

    return {
      chemblId,
      prefName: molecule.pref_name,
      moleculeType: molecule.molecule_type,
      maxPhase: molecule.max_phase,
      activities
    };
  } catch (error) {
    console.error('Error fetching ChEMBL data:', error);
    return null;
  }
};
