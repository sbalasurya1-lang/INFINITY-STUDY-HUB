export type TabType =
  | 'home'
  | 'chat'
  | 'friend_chat'
  | 'brain_hub'
  | 'youtube_analyzer'
  | 'homework_helper'
  | 'computational_thinking'
  | 'entertainment'
  | 'teachers'
  | 'planner'
  | 'health_diet'
  | 'day_importance'
  | 'notes'
  | 'student_news'
  | 'ai_warehouse'
  | 'pdf_studio'
  | 'pdf_reader'
  | 'story_video'
  | 'gemini_live'
  | 'table'
  | 'my_chem_lab'
  | 'why_app'
  | 'founder'
  | 'parent_portal';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  grade?: string;
  subject?: string;
  attachment?: {
    name: string;
    previewUrl?: string;
    mimeType: string;
    data: string; // base64
    extractedText?: string;
    pageCount?: number;
    size?: number;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  grade: string;
  subject: string;
  messages: ChatMessage[];
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subject: string;
  grade: string;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
}

export interface UserProfile {
  name: string;
  studentClass: string;
  studentEmail: string;
  motherEmail: string;
  fatherEmail?: string; // This is the only optional field
  email?: string;
  picture?: string;
  grade?: string;
  school?: string;
  schoolName?: string;
  country?: string;
  state?: string;
  district?: string;
  emailVerified?: {
    student?: boolean;
    mother?: boolean;
    father?: boolean;
  };
  isSignedIn?: boolean;
  onboarded?: boolean;
  xp?: number;
  level?: number;
  totalFocusSeconds?: number;
  completedSessions?: number;
  streak?: number;
  lastActiveDate?: string;
}

export interface Goal {
  id: string;
  title: string;
  text?: string;
  completed: boolean;
  completedAt?: number;
  createdAt?: number;
}

export type DailyTask = Goal;

export type PomodoroMode = 'focus' | 'short_break' | 'long_break';

export interface PomodoroSettings {
  focusDuration: number; // in minutes
  shortBreakDuration: number;
  longBreakDuration: number;
  cyclesBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  tickingSound: boolean;
  soundVolume: number;
  soundEnabled: boolean;
}

export interface PomodoroLogEntry {
  id: string;
  timestamp: number;
  mode: PomodoroMode;
  durationMinutes: number;
  subject?: string;
  completed: boolean;
}

export interface RankTier {
  id: string;
  title: string;
  minHours: number;
  maxHours: number;
  color: string;
  badge: string;
  description: string;
}

export interface TableMember {
  id: string;
  name: string;
  avatar?: string;
  grade?: string;
  status: 'focusing' | 'short_break' | 'long_break' | 'reading';
  task?: string;
  joinedAt: number;
  lastActive: number;
  totalFocusMinutes: number;
  isOnline?: boolean;
}

export interface LobbyUser {
  id: string;
  name: string;
  avatar: string;
  grade: string;
  status: 'focusing' | 'short_break' | 'long_break' | 'reading';
  task: string;
  currentRoomCode?: string;
  lastActive: number;
  isOnline: boolean;
  isCurrentUser?: boolean;
}

export interface StudyTableRequest {
  id: string;
  fromMemberId: string;
  fromName: string;
  fromAvatar: string;
  fromGrade: string;
  toMemberId: string;
  toName: string;
  targetRoomCode: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  timestamp: number;
}

export interface TableChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  timestamp: number;
  isNudge?: boolean;
  reactions?: Record<string, string[]>;
}

export interface Quote {
  quote: string;
  context: string;
}

export interface CoFounderData {
  name: string;
  title: string;
  grade?: string;
  relationship?: string;
  contribution: string;
  story: string;
}

export interface FounderData {
  name: string;
  title: string;
  lifespan: string;
  biography: string;
  vision: string;
  chavaraVision?: string;
  keyAchievements: string[];
  quotes: Quote[];
  coFounder?: CoFounderData;
}
