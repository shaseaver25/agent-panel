"use client";

import { useState, useRef, useCallback } from "react";
import styles from "@/app/panel/panel.module.css";

interface QuestionBarProps {
  onSubmit: (question: string) => void;
  disabled: boolean;
}

export function QuestionBar({ onSubmit, disabled }: QuestionBarProps) {
  const [text, setText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const supportsVoice =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const toggleVoice = useCallback(() => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results as SpeechRecognitionResultList)
        .map((r: SpeechRecognitionResult) => r[0].transcript)
        .join("");
      setText(transcript);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [isListening]);

  function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    recognitionRef.current?.stop();
    setIsListening(false);
    onSubmit(trimmed);
    setText("");
  }

  return (
    <div className={styles.questionBar}>
      <input
        className={styles.questionInput}
        placeholder="Ask your panel a question..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        disabled={disabled}
      />
      {supportsVoice && (
        <button
          className={`${styles.micButton} ${isListening ? styles.micActive : ""}`}
          onClick={toggleVoice}
          disabled={disabled}
          title={isListening ? "Stop listening" : "Voice input"}
        >
          {isListening ? "⏹" : "🎤"}
        </button>
      )}
      <button
        className={styles.submitButton}
        onClick={handleSubmit}
        disabled={disabled || !text.trim()}
      >
        Ask
      </button>
    </div>
  );
}
