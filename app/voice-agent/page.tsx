'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import type { Session } from "@google/genai";
import { decode, decodeAudioData, createBlob } from '@/lib/audio-utils';
import { Mic, Square } from 'lucide-react';

enum AgentStatus {
  Idle = "Idle",
  Listening = "Listening...",
  Thinking = "Thinking...",
  Speaking = "Speaking...",
  Error = "Error",
}

/* ------------------ Audio Waveform ------------------ */
const AudioWaveform = ({
  analyserNode,
  isActive,
}: {
  analyserNode: AnalyserNode | null;
  isActive: boolean;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive || !analyserNode || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      analyserNode.getByteFrequencyData(dataArray);

      ctx.fillStyle = 'rgb(17 24 39)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = dataArray[i];
        ctx.fillStyle = `rgb(50, ${250 * (i / bufferLength)}, ${barHeight})`;
        ctx.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight / 2);
        x += barWidth + 1;
      }
    };

    draw();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isActive, analyserNode]);

  return <canvas ref={canvasRef} width={800} height={400} className="w-full h-full" />;
};

/* ------------------ Main Page ------------------ */
export default function VoiceAgentPage() {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [agentStatus, setAgentStatus] = useState<AgentStatus>(AgentStatus.Idle);

  const sessionRef = useRef<Session | null>(null);
  const isSendingAudioRef = useRef(false);

  const micStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef(0);

  const systemInstruction = `
You are an expert bilingual AI assistant, fluent in English and Urdu.
- Reply in the user's language
- If mixed, reply in Urdu (Perso-Arabic script only)
- Friendly and helpful tone
`;

  /* ------------------ Stop Conversation ------------------ */
  const stopConversation = useCallback(() => {
    isSendingAudioRef.current = false;

    sessionRef.current?.close();
    sessionRef.current = null;

    micStreamRef.current?.getTracks().forEach(t => t.stop());
    micStreamRef.current = null;

    scriptProcessorRef.current?.disconnect();
    scriptProcessorRef.current = null;

    mediaStreamSourceRef.current?.disconnect();
    mediaStreamSourceRef.current = null;

    audioContextRef.current?.close();
    outputAudioContextRef.current?.close();

    audioContextRef.current = null;
    outputAudioContextRef.current = null;

    nextStartTimeRef.current = 0;
    setIsSessionActive(false);
    setAgentStatus(AgentStatus.Idle);
  }, []);

  useEffect(() => () => stopConversation(), [stopConversation]);

  /* ------------------ Start Conversation ------------------ */
  const startConversation = async () => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        alert("Missing NEXT_PUBLIC_GEMINI_API_KEY");
        return;
      }

      setIsSessionActive(true);
      setAgentStatus(AgentStatus.Listening);

      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = micStream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;
      await audioContext.resume();

      const outputContext = new AudioContextClass();
      outputAudioContextRef.current = outputContext;

      const analyser = outputContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(outputContext.destination);
      analyserNodeRef.current = analyser;

      // Manual WebSocket connection to bypass SDK issues with API Key in browser
      const host = "generativelanguage.googleapis.com";
      const uri = `wss://${host}/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`;
      
      const ws = new WebSocket(uri);
      
      ws.onopen = () => {
        console.log("WebSocket connected");
        isSendingAudioRef.current = true;
        
        // Initial Setup Message
        const setupMsg = {
            setup: {
                model: "models/gemini-2.0-flash-exp",
                generationConfig: {
                    responseModalities: ["AUDIO"],
                },
                systemInstruction: {
                    parts: [{ text: systemInstruction }]
                }
            }
        };
        ws.send(JSON.stringify(setupMsg));

        const source = audioContext.createMediaStreamSource(micStream);
        mediaStreamSourceRef.current = source;

        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        scriptProcessorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (!isSendingAudioRef.current || ws.readyState !== WebSocket.OPEN) return;

          const input = e.inputBuffer.getChannelData(0);
          const rate = audioContext.sampleRate;

          let data = input;
          if (rate !== 16000) {
            const ratio = rate / 16000;
            const len = Math.round(input.length / ratio);
            const down = new Float32Array(len);
            for (let i = 0; i < len; i++) down[i] = input[Math.round(i * ratio)];
            data = down;
          }

          try {
            // Convert Float32 PCM to Base64 PCM16
            const pcm16 = new Int16Array(data.length);
            for(let i=0; i<data.length; i++) {
                pcm16[i] = data[i] * 32768;
            }
            const base64Audio = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)));
            
            ws.send(JSON.stringify({
                realtimeInput: {
                    mediaChunks: [{
                        mimeType: "audio/pcm",
                        data: base64Audio
                    }]
                }
            }));
          } catch (err) {
            console.warn("Error sending audio data:", err);
          }
        };

        source.connect(processor);
        processor.connect(audioContext.destination);
      };

      ws.onmessage = async (event) => {
        let msg;
        try {
            if (event.data instanceof Blob) {
                msg = JSON.parse(await event.data.text());
            } else {
                msg = JSON.parse(event.data);
            }
        } catch (e) {
            console.error("Failed to parse message", e);
            return;
        }

        if (msg.serverContent?.turnComplete) {
           setAgentStatus(AgentStatus.Listening);
        }

        const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
        if (audioData && outputAudioContextRef.current && analyserNodeRef.current) {
            setAgentStatus(AgentStatus.Speaking);
            
            // The audio comes as base64 PCM (usually 24kHz for output)
            // But verify format. Assuming standard PCM output.
            const decoded = decode(audioData); // Reuse our helper
            
            // Note: The API usually returns 24kHz audio. 
            const buffer = await decodeAudioData(decoded, outputAudioContextRef.current, 24000, 1);

            const now = outputAudioContextRef.current.currentTime;
            const start = Math.max(now, nextStartTimeRef.current);

            const src = outputAudioContextRef.current.createBufferSource();
            src.buffer = buffer;
            src.connect(analyserNodeRef.current);
            src.start(start);

            nextStartTimeRef.current = start + buffer.duration;
        }
      };

      ws.onclose = (e) => {
        console.log("WebSocket closed", e.code, e.reason);
        stopConversation();
      };

      ws.onerror = (e) => {
        console.error("WebSocket error", e);
        setAgentStatus(AgentStatus.Error);
        stopConversation();
      };
      
      // Store ws in a way we can close it
      // We can reuse sessionRef or create a new ref. 
      // Since sessionRef expects a Session object, let's cast or change logic slightly.
      // For now, let's use a temporary property or simply not assign to sessionRef (since we handle close manually)
      // But we need to close it in stopConversation. 
      // Let's attach it to sessionRef as any to keep cleanup logic working.
      (sessionRef.current as any) = {
          close: () => ws.close()
      };

    } catch (e) {
      console.error(e);
      setAgentStatus(AgentStatus.Error);
      setIsSessionActive(false);
    }
  };

  const toggleSession = () => {
    isSessionActive ? stopConversation() : startConversation();
  };

  /* ------------------ UI ------------------ */
  return (
    <div className="bg-gray-900 text-white min-h-screen flex flex-col">
      <header className="p-4 border-b border-gray-700 text-center">
        <h1 className="text-2xl font-bold">Bilingual Voice AI Agent</h1>
        <p className="text-gray-400 text-sm">English & اردو</p>
      </header>

      <main className="flex-grow flex items-center justify-center">
        {agentStatus === AgentStatus.Speaking ? (
          <AudioWaveform analyserNode={analyserNodeRef.current} isActive />
        ) : (
          <Mic className="w-48 h-48 text-gray-700" />
        )}
      </main>

      <footer className="p-6 border-t border-gray-700 flex flex-col items-center gap-4">
        <p className="text-lg">{agentStatus}</p>
        <button
          onClick={toggleSession}
          className={`w-20 h-20 rounded-full flex items-center justify-center ${
            isSessionActive ? 'bg-red-600' : 'bg-blue-600'
          }`}
        >
          {isSessionActive ? <Square /> : <Mic />}
        </button>
      </footer>
    </div>
  );
}
