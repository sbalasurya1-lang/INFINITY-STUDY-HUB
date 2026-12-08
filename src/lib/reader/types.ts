export type ReaderTheme = 'night' | 'paper' | 'sepia' | 'contrast';
export type ReaderFont = 'manrope' | 'lexend' | 'serif';
export type VoiceMode = 'system' | 'ai';
export type AiVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface SentenceItem {
  id: string; // e.g. p3-s12
  flat: number; // position in the whole document
  page: number;
  index: number; // position inside its page
  para: number; // paragraph number inside its page
  text: string;
  words: number;
  grade: number;
  tough: boolean;
  reason: string;
  heading: boolean;
}

export interface ReaderPage {
  page: number;
  text: string;
  sentences: SentenceItem[];
}

export interface ReaderDoc {
  id: string;
  title: string;
  fileName: string;
  pageCount: number;
  createdAt: number;
  pages: ReaderPage[];
  flat: SentenceItem[];
  totalWords: number;
}

export interface RecentDoc {
  id: string;
  title: string;
  fileName: string;
  pageCount: number;
  words: number;
  createdAt: number;
  openedAt: number;
}

export interface Progress {
  flat: number;
  page: number;
  updatedAt: number;
}

export interface SimpleOption {
  label: string;
  text: string;
}

export interface KeyWord {
  word: string;
  meaning: string;
}

export interface SimplifyResult {
  why: string;
  options: SimpleOption[];
  keyWords: KeyWord[];
}

export interface ExplainResult {
  explanation: string;
  terms: KeyWord[];
}

export interface PageSummary {
  overview: string;
  takeaways: string[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface FlashCard {
  front: string;
  back: string;
}

export interface AskAnswer {
  question: string;
  answer: string;
  quote?: string;
  page?: number;
}

export interface FunFact {
  fact: string;
  about: string;
}

export interface ReaderNote {
  id: string;
  flat: number;
  page: number;
  text: string;
  quote: string;
  createdAt: number;
}

export interface ReaderSettings {
  theme: ReaderTheme;
  font: ReaderFont;
  fontSize: number; // px
  lineHeight: number;
  warmth: number; // 0-100, how much blue light is filtered
  focusLine: boolean; // dim every sentence except the one being read
  wordHighlight: boolean;
  autoScroll: boolean;
  rate: number; // 0.7 - 1.6
  voiceMode: VoiceMode;
  voiceURI: string;
  aiVoice: AiVoiceName;
  autoSimplify: boolean; // quietly prepare + speak simpler versions of hard sentences
  breakReminder: boolean;
  funFacts: boolean;
  language: string; // language code used by "Explain in my language"
}

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'night',
  font: 'manrope',
  fontSize: 20,
  lineHeight: 1.85,
  warmth: 20,
  focusLine: true,
  wordHighlight: true,
  autoScroll: true,
  rate: 1,
  voiceMode: 'system',
  voiceURI: '',
  aiVoice: 'Kore',
  autoSimplify: false,
  breakReminder: true,
  funFacts: true,
  language: 'ml-IN',
};

export const EXPLAIN_LANGUAGES: Array<{ code: string; name: string; native: string }> = [
  { code: 'ml-IN', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'hi-IN', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ta-IN', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te-IN', name: 'Telugu', native: 'తెలుగు' },
  { code: 'kn-IN', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'mr-IN', name: 'Marathi', native: 'मराठी' },
  { code: 'bn-IN', name: 'Bengali', native: 'বাংলা' },
  { code: 'gu-IN', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa-IN', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'ur-IN', name: 'Urdu', native: 'اردو' },
];
