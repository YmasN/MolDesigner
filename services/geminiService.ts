
import { GoogleGenAI, Type } from "@google/genai";
import { ChemicalAnalysis, VoiceCommandResult, GroundingSource } from "../types";

const SYSTEM_PROMPT_ANALYSIS = `You are an elite PhD Medicinal Chemist and Computational Biologist.
Analyze molecules by cross-referencing:
1. Literature: PubMed, bioRxiv, Google Scholar, Wiley, Elsevier, Springer.
2. Bio-Data: PubChem, DrugBank, UniProt, STRING, Open Targets.
3. Clinical: EU Clinical Trials Register.
4. Repositories: Zenodo, Dryad, Figshare.

Provide a high-fidelity drug discovery profile in JSON.
Include MOA (Mechanism of Action), clinical status, and detailed synthetic routes.`;

export const analyzeMolecule = async (smiles: string): Promise<ChemicalAnalysis & { sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Exhaustive analysis for compound: ${smiles}. Cross-reference with PubMed, PubChem, DrugBank, and UniProt.`,
    config: {
      systemInstruction: SYSTEM_PROMPT_ANALYSIS,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          drugClass: { type: Type.STRING },
          therapeuticArea: { type: Type.STRING },
          mechanismOfAction: { type: Type.STRING },
          clinicalStatus: { type: Type.STRING },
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

  const analysis = JSON.parse(response.text);
  
  // Extract URLs from grounding metadata
  const sources: GroundingSource[] = [];
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (groundingChunks) {
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web?.uri && chunk.web?.title) {
        sources.push({ title: chunk.web.title, uri: chunk.web.uri });
      }
    });
  }

  // Remove duplicates
  const uniqueSources = Array.from(new Set(sources.map(s => s.uri)))
    .map(uri => sources.find(s => s.uri === uri)!);

  return { ...analysis, sources: uniqueSources };
};

export const processVoiceCommand = async (smiles: string, command: string): Promise<VoiceCommandResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Current Molecule SMILES: ${smiles}\nUser Command: ${command}`,
    config: {
      systemInstruction: "Update the SMILES correctly. Return JSON: {updatedSmiles, actionTaken, explanation}",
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
