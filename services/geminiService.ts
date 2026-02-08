
import { GoogleGenAI, Type } from "@google/genai";
import { ChemicalAnalysis, VoiceCommandResult } from "../types";

const SYSTEM_PROMPT_ANALYSIS = `You are a world-class PhD Medicinal Chemist and Synthetic Organic Chemist. 
Your task is to analyze molecular structures provided in SMILES format for drug discovery.
You must provide:
1. A realistic, shortest-path synthetic route with reagents and named reactions.
2. SAR (Structure-Activity Relationship) suggestions to enhance clinical applications (potency, selectivity, ADME).
3. Molecular properties calculations (MW, LogP, HBD, HBA, PSA).
4. Potential therapeutic area and drug class.
Return the result strictly in JSON format.`;

const SYSTEM_PROMPT_VOICE = `You are a molecular structure editor. 
You receive the current SMILES and a natural language voice command (e.g., 'add a methyl group to the phenyl ring' or 'change the amide to an ester').
Update the SMILES to reflect the requested chemical modification correctly.
Return JSON with fields: updatedSmiles, actionTaken, explanation.
Be scientifically precise. Ensure the resulting SMILES is chemically valid.`;

export const analyzeMolecule = async (smiles: string): Promise<ChemicalAnalysis> => {
  // Create a new instance right before making an API call to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze this molecule for drug discovery: ${smiles}`,
    config: {
      systemInstruction: SYSTEM_PROMPT_ANALYSIS,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          drugClass: { type: Type.STRING },
          therapeuticArea: { type: Type.STRING },
          syntheticRoute: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.NUMBER },
                reaction: { type: Type.STRING },
                reagents: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING },
              },
            },
          },
          sarInsights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                modification: { type: Type.STRING },
                rational: { type: Type.STRING },
                expectedImpact: { type: Type.STRING },
              },
            },
          },
          molecularProperties: {
            type: Type.OBJECT,
            properties: {
              mw: { type: Type.NUMBER },
              logP: { type: Type.NUMBER },
              hbd: { type: Type.NUMBER },
              hba: { type: Type.NUMBER },
              psa: { type: Type.NUMBER },
            },
          },
        },
      },
    },
  });

  return JSON.parse(response.text);
};

export const processVoiceCommand = async (smiles: string, command: string): Promise<VoiceCommandResult> => {
  // Create a new instance right before making an API call to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Current Molecule SMILES: ${smiles}\nUser Command: ${command}`,
    config: {
      systemInstruction: SYSTEM_PROMPT_VOICE,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          updatedSmiles: { type: Type.STRING },
          actionTaken: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
      },
    },
  });

  return JSON.parse(response.text);
};
