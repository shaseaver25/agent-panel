let voicesLoaded = false;
let cachedVoices: SpeechSynthesisVoice[] = [];

function getVoices(): SpeechSynthesisVoice[] {
  if (voicesLoaded) return cachedVoices;
  cachedVoices = speechSynthesis.getVoices();
  if (cachedVoices.length > 0) voicesLoaded = true;
  return cachedVoices;
}

if (typeof window !== "undefined") {
  speechSynthesis.onvoiceschanged = () => {
    cachedVoices = speechSynthesis.getVoices();
    voicesLoaded = true;
  };
}

const PREFERRED_VOICES = [
  "Samantha",   // female, US
  "Daniel",     // male, UK
  "Karen",      // female, AU
  "Moira",      // female, IE
  "Rishi",      // male, IN
];

export function getVoiceForPanelist(index: number): SpeechSynthesisVoice | null {
  const voices = getVoices();
  if (voices.length === 0) return null;

  const preferred = PREFERRED_VOICES[index % PREFERRED_VOICES.length];
  const match = voices.find((v) => v.name.includes(preferred));
  if (match) return match;

  const english = voices.filter((v) => v.lang.startsWith("en"));
  if (english.length > 0) return english[index % english.length];

  return voices[index % voices.length];
}

export function speakSentence(
  text: string,
  voice: SpeechSynthesisVoice | null,
  rate: number = 1.05
): Promise<void> {
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = 1;

    // Chrome bug: long utterances pause after ~15s and never resume.
    // Periodically pause+resume to keep the synth engine alive, and add a
    // safety timeout so a stuck utterance can never block the queue forever.
    const estimatedMs = Math.max(4000, (text.length / 12) * 1000);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearInterval(keepAlive);
      clearTimeout(safety);
      resolve();
    };
    const keepAlive = setInterval(() => {
      if (speechSynthesis.speaking) {
        speechSynthesis.pause();
        speechSynthesis.resume();
      }
    }, 10000);
    const safety = setTimeout(finish, estimatedMs + 8000);

    utterance.onend = finish;
    utterance.onerror = finish;
    speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking() {
  speechSynthesis.cancel();
}

const SENTENCE_END = /(?<=[.!?])\s+/;

export class SentenceBuffer {
  private buffer = "";
  private pending: string[] = [];

  push(text: string): string[] {
    this.buffer += text;
    const parts = this.buffer.split(SENTENCE_END);
    if (parts.length > 1) {
      const sentences = parts.slice(0, -1);
      this.buffer = parts[parts.length - 1];
      this.pending.push(...sentences);
    }
    return this.drain();
  }

  flush(): string[] {
    if (this.buffer.trim()) {
      this.pending.push(this.buffer.trim());
      this.buffer = "";
    }
    return this.drain();
  }

  private drain(): string[] {
    const out = [...this.pending];
    this.pending = [];
    return out;
  }
}
