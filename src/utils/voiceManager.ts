import { AIVoicePersona, AIVoiceConfig } from '../types';

export const VOICE_PERSONAS: AIVoicePersona[] = [
  {
    id: 'dr-evelyn',
    name: 'Dr. Evelyn Vance',
    title: 'Empathetic & Warm',
    role: 'Primary Care Specialist',
    gender: 'female',
    tone: 'Soothing, gentle, and reassuring cadence suitable for calming medical explanations.',
    description: 'Speaks with warm, measured pacing and gentle pitch. Ideal for anxious patients.',
    defaultPitch: 1.05,
    defaultRate: 0.95,
    avatarColor: 'from-teal-500 to-emerald-600',
    preferredVoiceKeywords: ['samantha', 'zira', 'karen', 'victoria', 'female', 'natural', 'google us english', 'fiona'],
  },
  {
    id: 'dr-marcus',
    name: 'Dr. Marcus Stone',
    title: 'Clinical & Authoritative',
    role: 'Diagnostic Internist',
    gender: 'male',
    tone: 'Deep, confident, and crisp delivery ideal for structured laboratory evaluations.',
    description: 'Speaks with a deeper resonance, crisp articulation, and clinical confidence.',
    defaultPitch: 0.85,
    defaultRate: 1.0,
    avatarColor: 'from-blue-600 to-indigo-700',
    preferredVoiceKeywords: ['david', 'alex', 'daniel', 'male', 'george', 'guy', 'google us english male'],
  },
  {
    id: 'nurse-clara',
    name: 'Nurse Clara Bailey',
    title: 'Friendly & Encouraging',
    role: 'Clinical Nurse & Wellness Coach',
    gender: 'female',
    tone: 'Upbeat, clear, and motivational tone for lifestyle, diet, and adherence support.',
    description: 'Bright, cheerful, and approachable voice that makes health advice easy to follow.',
    defaultPitch: 1.15,
    defaultRate: 1.05,
    avatarColor: 'from-amber-500 to-orange-600',
    preferredVoiceKeywords: ['jenny', 'susan', 'allison', 'ava', 'female', 'natural'],
  },
  {
    id: 'dr-alistair',
    name: 'Dr. Alistair Finch',
    title: 'Thoughtful & Academic',
    role: 'Cardiometabolic Specialist',
    gender: 'male',
    tone: 'Deliberate, articulate, and distinguished British academic diction.',
    description: 'Structured, calm, and scholarly cadence for deep scientific explanations.',
    defaultPitch: 0.95,
    defaultRate: 0.95,
    avatarColor: 'from-purple-600 to-slate-800',
    preferredVoiceKeywords: ['daniel', 'george', 'oliver', 'united kingdom', 'uk', 'en-gb', 'brian'],
  },
  {
    id: 'dr-priya',
    name: 'Dr. Priya Patel',
    title: 'Clear & Reassuring',
    role: 'Preventive Medicine Physician',
    gender: 'female',
    tone: 'Articulate, balanced, and globally intelligible cadence with crisp clarity.',
    description: 'Clear, balanced pitch and steady cadence for international patient communication.',
    defaultPitch: 1.0,
    defaultRate: 1.0,
    avatarColor: 'from-rose-500 to-pink-600',
    preferredVoiceKeywords: ['veena', 'priya', 'india', 'en-in', 'english india', 'female', 'natural'],
  },
  {
    id: 'system',
    name: 'System Voice',
    title: 'Operating System Default',
    role: 'Standard Browser Synthesizer',
    gender: 'neutral',
    tone: 'Standard default voice installed on your operating system and web browser.',
    description: 'Uses your browser device default synthesizer voice directly.',
    defaultPitch: 1.0,
    defaultRate: 1.0,
    avatarColor: 'from-slate-600 to-slate-800',
    preferredVoiceKeywords: [],
  },
];

const STORAGE_KEY = 'curamate_ai_voice_config_v2';

export const DEFAULT_VOICE_CONFIG: AIVoiceConfig = {
  personaId: 'dr-evelyn',
  voiceName: '',
  pitch: 1.05,
  rate: 0.95,
  volume: 1.0,
  autoSpeak: false,
};

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function loadVoiceConfig(): AIVoiceConfig {
  if (typeof window === 'undefined') return DEFAULT_VOICE_CONFIG;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...DEFAULT_VOICE_CONFIG, ...parsed };
    }
  } catch (err) {
    console.warn('Error loading voice config from localStorage:', err);
  }
  return DEFAULT_VOICE_CONFIG;
}

export function saveVoiceConfig(config: AIVoiceConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (err) {
    console.warn('Error saving voice config to localStorage:', err);
  }
}

export function getAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSupported()) return Promise.resolve([]);

  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }

    // Some browsers load voices asynchronously
    const handleVoicesChanged = () => {
      const loaded = window.speechSynthesis.getVoices();
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      resolve(loaded);
    };

    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    // Timeout fallback if event doesn't fire
    setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 400);
  });
}

export function findVoiceForPersona(
  persona: AIVoicePersona,
  voices: SpeechSynthesisVoice[],
  explicitVoiceName?: string
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  // If user explicitly picked a voice name in custom mode
  if (explicitVoiceName) {
    const match = voices.find((v) => v.name === explicitVoiceName);
    if (match) return match;
  }

  // If persona is system default
  if (persona.id === 'system') {
    const defaultVoice = voices.find((v) => v.default) || voices[0];
    return defaultVoice || null;
  }

  // Search by preferred keywords
  const keywords = persona.preferredVoiceKeywords;
  for (const kw of keywords) {
    const matched = voices.find(
      (v) =>
        v.name.toLowerCase().includes(kw.toLowerCase()) ||
        v.lang.toLowerCase().includes(kw.toLowerCase())
    );
    if (matched) return matched;
  }

  // Fallback: match by gender if possible or English
  const englishVoices = voices.filter((v) => v.lang.startsWith('en'));
  if (englishVoices.length > 0) {
    return englishVoices[0];
  }

  return voices[0] || null;
}

export function stopSpeech(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakWithConfig(
  text: string,
  config: AIVoiceConfig,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (err: any) => void
): () => void {
  if (!isSpeechSupported()) {
    onError?.('Speech synthesis not supported in this browser');
    return () => {};
  }

  // Clean out markdown markers, emojis, code blocks, report JSON
  stopSpeech();

  let cleanText = text
    .replace(/```report_json[\s\S]*?```/gi, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*#_~]/g, '')
    .replace(/•/g, ', ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();

  if (!cleanText) {
    onEnd?.();
    return () => {};
  }

  // Limit spoken text length for better responsiveness if too long
  if (cleanText.length > 1200) {
    cleanText = cleanText.slice(0, 1190) + '... Further clinical details are displayed in your report view.';
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);

  // Apply settings
  utterance.pitch = Math.max(0.5, Math.min(1.5, config.pitch));
  utterance.rate = Math.max(0.6, Math.min(1.6, config.rate));
  utterance.volume = Math.max(0.1, Math.min(1.0, config.volume));

  // Match voice
  const allVoices = window.speechSynthesis.getVoices();
  const persona = VOICE_PERSONAS.find((p) => p.id === config.personaId) || VOICE_PERSONAS[0];
  const matchedVoice = findVoiceForPersona(persona, allVoices, config.voiceName);

  if (matchedVoice) {
    utterance.voice = matchedVoice;
    utterance.lang = matchedVoice.lang;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = (e) => {
    console.warn('SpeechSynthesis error:', e);
    onError?.(e);
  };

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
    onEnd?.();
  };
}
