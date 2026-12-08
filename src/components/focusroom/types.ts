export interface PeerStudent {
  id: string;
  name: string;
  avatar: string;
  videoUrl?: string;
  studyGoal: string;
  subject: string;
  country: string;
  flag: string;
  streak: number;
  focusMinutes: number;
  status: 'Deep Focus' | 'Note Taking' | 'Reading' | 'Solving Problems' | 'Flashcards';
  cameraActive: boolean;
  colorTheme: string;
}

export interface FocusTodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type StudyRoomCategory =
  | 'cbse_boards'
  | 'univ_science'
  | 'quiet_reading'
  | 'late_night'
  | 'jee_neet'
  | 'solo_sanctum';

export interface RoomOption {
  id: StudyRoomCategory;
  name: string;
  description: string;
  icon: string;
  badge: string;
  activeCount: number;
}
