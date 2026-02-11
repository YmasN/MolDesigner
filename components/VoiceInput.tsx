
import React, { useState, useCallback, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';

interface VoiceInputProps {
  currentSmiles: string;
  onUpdateMolecule: (smiles: string) => void;
  isProcessing: boolean;
}

// Decoding/Encoding Utils
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const modifyMoleculeTool: FunctionDeclaration = {
  name: 'modifyMolecule',
  parameters: {
    type: Type.OBJECT,
    description: 'Update the SMILES string of the current molecule based on user request.',
    properties: {
      newSmiles: {
        type: Type.STRING,
        description: 'The updated valid SMILES string.',
      },
      reason: {
        type: Type.STRING,
        description: 'A brief explanation of the change performed.',
      }
    },
    required: ['newSmiles', 'reason'],
  },
};

const VoiceInput: React.FC<VoiceInputProps> = ({ currentSmiles, onUpdateMolecule, isProcessing }) => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }
    setIsActive(false);
    setTranscription('');
  }, []);

  const startSession = useCallback(async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      audioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      // Ensure contexts are resumed for browser security
      await inputCtx.resume();
      await outputCtx.resume();
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              // Only send if session is valid
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              }).catch(err => console.error("Realtime send failed", err));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Tool Calls
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'modifyMolecule') {
                  const args = fc.args as any;
                  onUpdateMolecule(args.newSmiles);
                  
                  sessionPromise.then(s => s.sendToolResponse({
                    functionResponses: {
                      id: fc.id,
                      name: fc.name,
                      response: { result: "Molecular structure successfully updated to " + args.newSmiles },
                    }
                  }));
                }
              }
            }

            // Handle Audio Playback
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const sourceNode = ctx.createBufferSource();
              sourceNode.buffer = buffer;
              sourceNode.connect(ctx.destination);
              sourceNode.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(sourceNode);
              sourceNode.onended = () => sourcesRef.current.delete(sourceNode);
            }

            // Handle Transcriptions
            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => prev + ' ' + message.serverContent?.inputTranscription?.text);
            }

            if (message.serverContent?.interrupted) {
              for (const s of sourcesRef.current) {
                try { s.stop(); } catch(e) {}
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error("Gemini Live session network error:", e);
            stopSession();
          },
          onclose: () => {
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `You are an active organic chemistry assistant. The current molecule SMILES is: ${currentSmiles}. 
          Listen to the user's instructions to modify the molecule (e.g., 'add a hydroxyl group', 'change the methyl to an ethyl'). 
          Use the 'modifyMolecule' tool to execute changes. Speak clearly and helpfully. Do not provide code blocks, just speak and use the tools.`,
          tools: [{ functionDeclarations: [modifyMoleculeTool] }],
          inputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          }
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Could not initialize active chemical intelligence session:", err);
      setIsActive(false);
    }
  }, [currentSmiles, onUpdateMolecule, stopSession]);

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={isActive ? stopSession : startSession}
        disabled={isProcessing}
        className={`relative p-8 rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-2xl ${
          isActive 
            ? 'bg-rose-500 shadow-rose-500/50' 
            : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/50'
        }`}
      >
        {isActive ? (
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-6 bg-white animate-[bounce_1s_infinite_0s] rounded-full"></div>
            <div className="w-1.5 h-10 bg-white animate-[bounce_1s_infinite_0.1s] rounded-full"></div>
            <div className="w-1.5 h-8 bg-white animate-[bounce_1s_infinite_0.2s] rounded-full"></div>
            <div className="w-1.5 h-10 bg-white animate-[bounce_1s_infinite_0.3s] rounded-full"></div>
            <div className="w-1.5 h-6 bg-white animate-[bounce_1s_infinite_0.4s] rounded-full"></div>
          </div>
        ) : (
          <Mic className="w-10 h-10 text-white" />
        )}
        
        {isActive && (
          <span className="absolute inset-0 rounded-full bg-rose-400 animate-ping opacity-25"></span>
        )}
      </button>

      <div className="text-center px-4">
        {isActive ? (
          <div className="space-y-1">
            <p className="text-sm font-bold text-rose-400 uppercase tracking-widest animate-pulse">Active Listening Mode</p>
            <p className="text-xs text-slate-400 italic line-clamp-2 max-w-xs">{transcription || "Say 'Add a nitro group'..."}</p>
          </div>
        ) : isProcessing ? (
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <p className="text-sm font-medium text-indigo-400">Updating structure...</p>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-200 uppercase tracking-tight">Active Chemical AI Architect</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Powered by Gemini 2.5 Live</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Mic = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
);

const Loader2 = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);

export default VoiceInput;
