"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { type PanelistConfig } from "@/lib/panel-prompts";
import {
  getVoiceForPanelist,
  speakSentence,
  stopSpeaking,
  SentenceBuffer,
} from "@/lib/panel-speech";
import { PanelHeader } from "./PanelHeader";
import { PanelSetup } from "./PanelSetup";
import { PanelistCard } from "./PanelistCard";
import { QuestionBar } from "./QuestionBar";
import styles from "@/app/panel/panel.module.css";

const COLORS = ["#7c6af7", "#f76a6a", "#6af7a0", "#f7c06a", "#6ac8f7"];

type Phase = "setup" | "asking" | "responding" | "done";

interface PanelistResponse {
  panelistId: string;
  text: string;
  isComplete: boolean;
}

export function PanelClient() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [panelists, setPanelists] = useState<PanelistConfig[]>([]);
  const [question, setQuestion] = useState("");
  const [responses, setResponses] = useState<PanelistResponse[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [speakingIndex, setSpeakingIndex] = useState(-1);
  const [error, setError] = useState("");

  const speechQueueRef = useRef<Array<{ text: string; panelistIndex: number }>>([]);
  const isSpeakingRef = useRef(false);
  const sentenceBufferRef = useRef<SentenceBuffer>(new SentenceBuffer());
  const currentPanelistIndexRef = useRef(-1);
  useEffect(() => {
    if (activeIndex >= 0) {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  }, [activeIndex]);

  const processSpeechQueue = useCallback(async () => {
    if (isSpeakingRef.current) return;
    isSpeakingRef.current = true;

    while (speechQueueRef.current.length > 0) {
      const item = speechQueueRef.current.shift()!;
      const voice = getVoiceForPanelist(item.panelistIndex);
      setSpeakingIndex(item.panelistIndex);
      await speakSentence(item.text, voice);
    }

    isSpeakingRef.current = false;
    setSpeakingIndex(-1);
  }, []);

  const enqueueSpeech = useCallback(
    (text: string, panelistIndex: number) => {
      speechQueueRef.current.push({ text, panelistIndex });
      processSpeechQueue();
    },
    [processSpeechQueue]
  );

  async function runPanel(q: string) {
    setQuestion(q);
    setPhase("responding");
    setActiveIndex(0);
    setSpeakingIndex(-1);
    setError("");
    setResponses(
      panelists.map((p) => ({ panelistId: p.id, text: "", isComplete: false }))
    );
    speechQueueRef.current = [];
    sentenceBufferRef.current = new SentenceBuffer();
    currentPanelistIndexRef.current = 0;
    stopSpeaking();

    try {
      const res = await fetch("/api/panel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, panelists }),
      });

      if (!res.ok || !res.body) {
        setError("Failed to start panel session");
        setPhase("done");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop()!;

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            handleEvent(event);
          } catch {
            // skip malformed lines
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection error");
    }

    // Wait for any remaining speech to finish before marking done
    await waitForSpeechDone();
    setPhase("done");
  }

  function handleEvent(event: any) {
    switch (event.type) {
      case "panelist_start": {
        // Flush any leftover text from the previous panelist
        const leftover = sentenceBufferRef.current.flush();
        for (const s of leftover) {
          enqueueSpeech(s, currentPanelistIndexRef.current);
        }
        currentPanelistIndexRef.current = event.panelistIndex;
        sentenceBufferRef.current = new SentenceBuffer();
        setActiveIndex(event.panelistIndex);
        break;
      }

      case "token": {
        setResponses((prev) =>
          prev.map((r) =>
            r.panelistId === event.panelistId
              ? { ...r, text: r.text + event.text }
              : r
          )
        );
        const sentences = sentenceBufferRef.current.push(event.text);
        for (const s of sentences) {
          enqueueSpeech(s, currentPanelistIndexRef.current);
        }
        break;
      }

      case "panelist_done": {
        const remaining = sentenceBufferRef.current.flush();
        for (const s of remaining) {
          enqueueSpeech(s, currentPanelistIndexRef.current);
        }
        setResponses((prev) =>
          prev.map((r) =>
            r.panelistId === event.panelistId
              ? { ...r, isComplete: true }
              : r
          )
        );
        break;
      }

      case "error":
        setError(event.message);
        break;
    }
  }

  function waitForSpeechDone(): Promise<void> {
    return new Promise((resolve) => {
      const check = () => {
        if (
          speechQueueRef.current.length === 0 &&
          !isSpeakingRef.current &&
          !speechSynthesis.speaking
        ) {
          resolve();
        } else {
          setTimeout(check, 200);
        }
      };
      check();
    });
  }

  function askAnother() {
    stopSpeaking();
    speechQueueRef.current = [];
    setPhase("asking");
    setQuestion("");
    setResponses([]);
    setActiveIndex(-1);
    setSpeakingIndex(-1);
    setError("");
  }

  if (phase === "setup") {
    return (
      <div className={styles.container}>
        <PanelHeader />
        <PanelSetup
          panelists={panelists}
          onChange={setPanelists}
          onStart={() => setPhase("asking")}
        />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <PanelHeader />

      {question && (
        <div className={styles.questionDisplay}>
          <span className={styles.questionLabel}>Q:</span> {question}
        </div>
      )}

      <div className={styles.cardsContainer}>
        {panelists.map((p, i) => {
          const response = responses.find((r) => r.panelistId === p.id);
          let status: "pending" | "active" | "complete" = "pending";
          if (i === activeIndex && !response?.isComplete) status = "active";
          else if (response?.isComplete) status = "complete";

          return (
            <PanelistCard
              key={p.id}
              name={p.name}
              role={p.role}
              color={COLORS[i % COLORS.length]}
              text={response?.text || ""}
              status={status}
              isSpeaking={i === speakingIndex}
            />
          );
        })}
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {phase === "done" && (
        <div className={styles.doneBar}>
          <button className={styles.startButton} onClick={askAnother}>
            Ask Another Question
          </button>
          <button
            className={styles.addButton}
            onClick={() => setPhase("setup")}
          >
            Change Panelists
          </button>
        </div>
      )}

      {(phase === "asking" || phase === "responding") && (
        <QuestionBar
          onSubmit={runPanel}
          disabled={phase === "responding"}
        />
      )}
    </div>
  );
}
