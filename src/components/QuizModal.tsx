import React from 'react';
import { InteractiveQuizModal } from './InteractiveQuizModal';
import { UserProfile } from '../types';

export { InteractiveQuizModal } from './InteractiveQuizModal';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGrade: string;
  selectedSubject?: string;
  user?: UserProfile;
  initialTopic?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

export const QuizModal: React.FC<QuizModalProps> = (props) => {
  return <InteractiveQuizModal {...props} />;
};

export default QuizModal;
