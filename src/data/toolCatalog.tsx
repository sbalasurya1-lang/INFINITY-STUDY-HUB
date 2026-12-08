import React from 'react';
import {
  MessageSquare, BookOpen, Mic, Youtube, Store, Binary, Rocket, FlaskConical, Atom, Brain,
  FolderClosed, CalendarClock, Target, Newspaper, CalendarDays, ShieldCheck, Smartphone, Trophy,
  Smile, Apple, FileText, Headphones, Film, Gamepad2, Users, GraduationCap, Sparkles, Info, UserRound,
} from 'lucide-react';
import { TabType } from '../types';

/** Actions that open a modal instead of switching tab. */
export type ToolAction =
  | 'simulator' | 'omnilab' | 'dashboard' | 'dailygoals' | 'classhub' | 'parentconnect' | 'founder' | 'why' | 'tour';

export type GroupId = 'learn' | 'labs' | 'plan' | 'family' | 'life' | 'about';

export interface ToolDef {
  id: string;
  title: string;
  blurb: string;
  group: GroupId;
  tab?: TabType;
  action?: ToolAction;
  icon: React.ReactNode;
  /** accent colour for the icon tile */
  accent: string;
  keywords?: string;
  /** only for Class 3-8 */
  ctOnly?: boolean;
}

export interface GroupDef {
  id: GroupId;
  title: string;
  tagline: string;
}

export const GROUPS: GroupDef[] = [
  { id: 'learn', title: 'Learn', tagline: 'Ask, understand, get unstuck' },
  { id: 'labs', title: 'Labs & practice', tagline: 'Learn by doing' },
  { id: 'plan', title: 'Plan & notes', tagline: 'Stay organised' },
  { id: 'family', title: 'Parents & progress', tagline: 'Reports and supervision' },
  { id: 'life', title: 'Wellbeing & fun', tagline: 'Breaks that help' },
  { id: 'about', title: 'About', tagline: 'The story behind it' },
];

const I = (C: React.ComponentType<{ size?: number }>) => <C size={18} />;

export const TOOLS: ToolDef[] = [
  { id: 'chat', title: 'AI Tutor', blurb: 'Ask any doubt, get step-by-step answers', group: 'learn', tab: 'chat', icon: I(MessageSquare), accent: '#5b8cff', keywords: 'chat doubt ask ncert maths physics solve explain' },
  { id: 'homework', title: 'Homework Helper', blurb: 'Hints first, answers when you need them', group: 'learn', tab: 'homework_helper', icon: I(BookOpen), accent: '#a78bfa', keywords: 'homework assignment hints photo upload' },
  { id: 'live', title: 'Infinity Live', blurb: 'Talk to your tutor out loud', group: 'learn', tab: 'gemini_live', icon: I(Mic), accent: '#f472b6', keywords: 'voice speak talk audio live' },
  { id: 'youtube', title: 'YouTube Analyzer', blurb: 'Turn any video into notes and a quiz', group: 'learn', tab: 'youtube_analyzer', icon: I(Youtube), accent: '#f87171', keywords: 'video youtube summary notes' },
  { id: 'warehouse', title: 'AI Warehouse', blurb: 'Summaries, flashcards, quizzes and more', group: 'learn', tab: 'ai_warehouse', icon: I(Store), accent: '#fbbf24', keywords: 'summary flashcards quiz podcast infographic vault pdf' },
  { id: 'pdfreader', title: 'PDF Reader', blurb: 'Listen to any PDF, with easier words for hard sentences', group: 'learn', tab: 'pdf_reader', icon: I(Headphones), accent: '#8da2ff', keywords: 'pdf reader read aloud listen audio voice speak eye strain dyslexia simple easy words tts text to speech' },
  { id: 'storyvideo', title: 'Story Video', blurb: 'Type any word and get a narrated animated explainer to download', group: 'learn', tab: 'story_video', icon: I(Film), accent: '#7c9cff', keywords: 'video animation story explain animated explainer download narration topic' },
  { id: 'pdfstudio', title: 'PDF Studio', blurb: 'Turn any topic or notes into a finished PDF', group: 'learn', tab: 'pdf_studio', icon: I(FileText), accent: '#38bdf8', keywords: 'pdf notes important questions revision practice paper upload generate download' },
  { id: 'ct', title: 'Computational Thinking', blurb: 'Coding and logic for Classes 3–8', group: 'learn', tab: 'computational_thinking', icon: I(Binary), accent: '#34d399', keywords: 'coding python scratch cbse ct ai logic', ctOnly: true },

  { id: 'simulator', title: 'Real-World Simulator', blurb: '9 physics labs: rockets, circuits, optics…', group: 'labs', action: 'simulator', icon: I(Rocket), accent: '#2dd4bf', keywords: 'physics simulation rocket gravity circuit optics pendulum spring orbit friction lab' },
  { id: 'chemlab', title: 'MyChemLab', blurb: 'Mix chemicals and balance reactions safely', group: 'labs', tab: 'my_chem_lab', icon: I(FlaskConical), accent: '#c084fc', keywords: 'chemistry reaction test tube titration periodic table' },
  { id: 'omnilab', title: 'OmniLab', blurb: 'Microscope, genetics, geometry in 3D', group: 'labs', action: 'omnilab', icon: I(Atom), accent: '#38bdf8', keywords: 'biology microscope genetics geometry 3d optics' },
  { id: 'brain', title: 'Brain Hub', blurb: 'Memory tricks, puzzles and mind maps', group: 'labs', tab: 'brain_hub', icon: I(Brain), accent: '#fb923c', keywords: 'memory puzzle mind map brain' },

  { id: 'notes', title: 'Saved Notes', blurb: 'Everything you saved, by subject', group: 'plan', tab: 'notes', icon: I(FolderClosed), accent: '#fbbf24', keywords: 'notes saved library' },
  { id: 'planner', title: 'Study Planner', blurb: 'An AI timetable that fits your exams', group: 'plan', tab: 'planner', icon: I(CalendarClock), accent: '#5b8cff', keywords: 'plan timetable schedule exam' },
  { id: 'goals', title: 'Daily Goals', blurb: 'Small targets, built into a habit', group: 'plan', action: 'dailygoals', icon: I(Target), accent: '#34d399', keywords: 'goals habit daily xp' },
  { id: 'news', title: 'Daily News & CBSE', blurb: 'Student-friendly headlines and circulars', group: 'plan', tab: 'student_news', icon: I(Newspaper), accent: '#f87171', keywords: 'news cbse circular headlines' },
  { id: 'days', title: 'Day Importance', blurb: 'What today is, and why it matters', group: 'plan', tab: 'day_importance', icon: I(CalendarDays), accent: '#fbbf24', keywords: 'calendar day importance gk' },

  { id: 'parent', title: 'Parent Portal', blurb: 'Reports, locks and live supervision', group: 'family', tab: 'parent_portal', icon: I(ShieldCheck), accent: '#22d3ee', keywords: 'parent report lock supervise' },
  { id: 'pconnect', title: 'Parent Connect', blurb: 'Link a parent’s phone in a minute', group: 'family', action: 'parentconnect', icon: I(Smartphone), accent: '#38bdf8', keywords: 'qr link parent phone connect device' },
  { id: 'progress', title: 'My Progress', blurb: 'XP, level, streaks and badges', group: 'family', action: 'dashboard', icon: I(Trophy), accent: '#fbbf24', keywords: 'progress xp level streak badge profile' },

  { id: 'friend', title: 'Fun AI Friend', blurb: 'A friendly chat when you need a break', group: 'life', tab: 'friend_chat', icon: I(Smile), accent: '#f472b6', keywords: 'friend chat fun talk' },
  { id: 'health', title: 'Health & Diet', blurb: 'Food, sleep and exam-time wellbeing', group: 'life', tab: 'health_diet', icon: I(Apple), accent: '#34d399', keywords: 'health diet sleep food wellbeing' },
  { id: 'fun', title: 'Entertainment Corner', blurb: 'Games and brain-friendly breaks', group: 'life', tab: 'entertainment', icon: I(Gamepad2), accent: '#a78bfa', keywords: 'games fun break entertainment' },
  { id: 'table', title: 'The Table', blurb: 'A shared silent study room with a timer', group: 'life', tab: 'table', icon: I(Users), accent: '#fb923c', keywords: 'study room pomodoro focus friends' },

  { id: 'teachers', title: 'Teachers Corner', blurb: 'Lesson material and quick explanations', group: 'about', tab: 'teachers', icon: I(GraduationCap), accent: '#5b8cff', keywords: 'teacher lesson material' },
  { id: 'why', title: 'Why Infinity Study Hub', blurb: 'What it is and who it’s for', group: 'about', tab: 'why_app', icon: I(Sparkles), accent: '#a78bfa', keywords: 'why about guide' },
  { id: 'founder', title: 'Founder & Vision', blurb: 'The people and ideas behind it', group: 'about', tab: 'founder', icon: I(UserRound), accent: '#22d3ee', keywords: 'founder vision story about' },
  { id: 'tour', title: 'Take the tour', blurb: 'A 2-minute guided walkthrough', group: 'about', action: 'tour', icon: I(Info), accent: '#94a3b8', keywords: 'tour help guide walkthrough' },
];

export function toolTitleForTab(tab: TabType): string {
  const t = TOOLS.find((x) => x.tab === tab);
  return t ? t.title : 'Home';
}

export function visibleTools(ctEligible: boolean): ToolDef[] {
  return TOOLS.filter((t) => !t.ctOnly || ctEligible);
}
