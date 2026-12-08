import React from 'react';
import { VirtualChemLab } from './VirtualChemLab';
import { useScrollLock } from '../hooks/useScrollLock';

interface ChemistryLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGrade?: string;
  selectedSubject?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade?: string) => void;
}

export const ChemistryLabModal: React.FC<ChemistryLabModalProps> = ({
  isOpen,
  onClose,
  selectedGrade = 'Class 10',
  selectedSubject = 'Chemistry',
  onSaveToNotes,
}) => {
  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <VirtualChemLab
      onClose={onClose}
      selectedGrade={selectedGrade}
      selectedSubject={selectedSubject}
      onSaveToNotes={onSaveToNotes}
    />
  );
};

