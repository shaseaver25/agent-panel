"use client";

import { useState, useRef } from "react";

interface Thought {
  topic: string;
  content: string;
  color: string;
}

interface VoiceToolbarProps {
  onThoughts: (thoughts: Thought[]) => void;
}

export function VoiceToolbar({ onThoughts }: VoiceToolbarProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or error occurred.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processAudio = async (blob: Blob) => {
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append("audio", blob, "brainstorm.webm");

      const response = await fetch("/api/brainstorm", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to process audio");

      const data = await response.json();
      if (data.thoughts) {
        onThoughts(data.thoughts);
      }
    } catch (err) {
      console.error("Brainstorming process error:", err);
      alert("Failed to process brainstorming audio.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{
      position: "fixed",
      bottom: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: 1000,
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "10px 20px",
      background: "rgba(30, 30, 50, 0.9)",
      borderRadius: "50px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
      border: "1px solid rgba(255,255,255,0.1)",
      color: "white"
    }}>
      {isRecording ? (
        <button 
          onClick={stopRecording}
          style={{
            background: "#ff4444",
            border: "none",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <div style={{ width: "15px", height: "15px", background: "white", borderRadius: "2px" }} />
        </button>
      ) : (
        <button 
          onClick={startRecording}
          disabled={isProcessing}
          style={{
            background: isProcessing ? "#555" : "#7c6af7",
            border: "none",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            cursor: isProcessing ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <div style={{ width: "15px", height: "15px", background: "white", borderRadius: "50%" }} />
        </button>
      )}
      
      <span style={{ fontSize: "0.9rem", fontWeight: 500 }}>
        {isRecording ? "Recording Live Session..." : isProcessing ? "AI is Organizing Topics..." : "Click to Record Brainstorm"}
      </span>
      
      {isProcessing && (
        <div style={{
          width: "20px",
          height: "20px",
          border: "2px solid rgba(255,255,255,0.1)",
          borderTopColor: "#7c6af7",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite"
        }} />
      )}
    </div>
  );
}
