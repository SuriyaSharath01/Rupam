export type SparkNeuralVoiceId = 'bf_emma' | 'bf_isabella' | 'bm_george' | 'bm_fable';

export interface SparkNeuralVoiceOption {
  id: SparkNeuralVoiceId;
  label: string;
  shortLabel: string;
  gender: 'female' | 'male';
  tone: string;
  fallbackPitch: number;
  fallbackRate: number;
  preferredOsNames: string[];
}

export type NeuralEngineStatus = 'idle' | 'loading' | 'ready' | 'speaking' | 'fallback';

export const SPARK_NEURAL_VOICES: SparkNeuralVoiceOption[] = [
  {
    id: 'bf_emma',
    label: 'Emma · Warm UK Female',
    shortLabel: 'Emma (UK F)',
    gender: 'female',
    tone: 'Warm, expressive British female',
    fallbackPitch: 1.04,
    fallbackRate: 0.94,
    preferredOsNames: ['Google UK English Female', 'Serena', 'Kate', 'Martha', 'Stephanie', 'Libby', 'Sonia'],
  },
  {
    id: 'bf_isabella',
    label: 'Isabella · Calm Care Female',
    shortLabel: 'Isabella (UK F)',
    gender: 'female',
    tone: 'Gentle, low-arousal reassurance',
    fallbackPitch: 0.98,
    fallbackRate: 0.9,
    preferredOsNames: ['Serena', 'Google UK English Female', 'Kate', 'Fiona', 'Libby'],
  },
  {
    id: 'bm_george',
    label: 'George · Reassuring UK Male',
    shortLabel: 'George (UK M)',
    gender: 'male',
    tone: 'Warm, grounded British male',
    fallbackPitch: 0.95,
    fallbackRate: 0.94,
    preferredOsNames: ['Google UK English Male', 'Daniel', 'Arthur', 'Oliver', 'Ryan'],
  },
  {
    id: 'bm_fable',
    label: 'Fable · Clear UK Male',
    shortLabel: 'Fable (UK M)',
    gender: 'male',
    tone: 'Crisp, articulate clinical guidance',
    fallbackPitch: 1.0,
    fallbackRate: 0.95,
    preferredOsNames: ['Daniel', 'Google UK English Male', 'Arthur', 'Oliver'],
  },
];

const VOICE_STORAGE_KEY = 'spark_neural_voice_id';
let currentStatus: NeuralEngineStatus = 'idle';

const statusListeners = new Set<(status: NeuralEngineStatus) => void>();

function emitStatus(next: NeuralEngineStatus) {
  currentStatus = next;
  statusListeners.forEach((fn) => fn(next));
}

export function subscribeNeuralStatus(listener: (status: NeuralEngineStatus) => void): () => void {
  statusListeners.add(listener);
  listener(currentStatus);
  return () => {
    statusListeners.delete(listener);
  };
}

export function getSelectedNeuralVoiceId(): SparkNeuralVoiceId {
  if (typeof window === 'undefined') return 'bf_emma';
  try {
    const saved = window.localStorage.getItem(VOICE_STORAGE_KEY) as SparkNeuralVoiceId | null;
    if (saved && SPARK_NEURAL_VOICES.some((v) => v.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'bf_emma';
}

export function setSelectedNeuralVoiceId(id: SparkNeuralVoiceId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_STORAGE_KEY, id);
    window.dispatchEvent(new CustomEvent('spark:voice-changed', { detail: id }));
  } catch {
    // ignore storage errors
  }
}

export function stopNeuralSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  emitStatus('idle');
}

function speakLocally(text: string, voiceOpt: SparkNeuralVoiceOption, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    emitStatus('fallback');
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const available = window.speechSynthesis.getVoices().filter((voice) => voice.localService);
  if (available.length === 0) {
    emitStatus('fallback');
    onEnd?.();
    return;
  }

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-GB';
  utter.pitch = voiceOpt.fallbackPitch;
  utter.rate = voiceOpt.fallbackRate;

  const matched =
    voiceOpt.preferredOsNames
      .map((name) => available.find((v) => v.name.toLowerCase().includes(name.toLowerCase())))
      .find(Boolean) ||
    available.find((v) => v.lang === 'en-GB') ||
    available.find((v) => v.lang.startsWith('en')) ||
    available[0];

  if (matched) {
    utter.voice = matched;
  }

  utter.onstart = () => emitStatus('speaking');
  utter.onend = () => {
    emitStatus('idle');
    onEnd?.();
  };
  utter.onerror = () => {
    emitStatus('fallback');
    onEnd?.();
  };
  window.speechSynthesis.speak(utter);
}

export async function speakWithNeuralVoice(
  rawText: string,
  options?: {
    voiceId?: SparkNeuralVoiceId;
    speed?: number;
    onEnd?: () => void;
  },
): Promise<void> {
  const cleanText = rawText
    .replace(/\[RESIDENT\]/g, 'Resident')
    .replace(/\[NHS-ID\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleanText || typeof window === 'undefined') return;

  stopNeuralSpeech();

  const chosenId = options?.voiceId || getSelectedNeuralVoiceId();
  const voiceOpt = SPARK_NEURAL_VOICES.find((v) => v.id === chosenId) || SPARK_NEURAL_VOICES[0];

  speakLocally(cleanText, voiceOpt, options?.onEnd);
}
