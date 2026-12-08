import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export const AVAILABLE_CLASSES = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
  'Class 11', 'Class 12'
] as const;

export type ClassGrade = typeof AVAILABLE_CLASSES[number] | string;

interface ClassContextType {
  selectedClass: string;
  setSelectedClass: (grade: string) => void;
  availableClasses: readonly string[];
}

const ClassContext = createContext<ClassContextType | undefined>(undefined);

const STORAGE_KEY = 'infinity_selected_grade';

export const ClassProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedClass, setSelectedClassState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && AVAILABLE_CLASSES.includes(saved as any)) {
        return saved;
      }
      const profileStr = localStorage.getItem('carmelites_user_profile') || localStorage.getItem('infinity_user_profile');
      if (profileStr) {
        const profile = JSON.parse(profileStr);
        if (profile?.grade && AVAILABLE_CLASSES.includes(profile.grade as any)) {
          return profile.grade;
        }
      }
    } catch (e) {
      console.warn('Failed to read saved class from localStorage', e);
    }
    return 'Class 10';
  });

  const setSelectedClass = (grade: string) => {
    setSelectedClassState(grade);
    try {
      localStorage.setItem(STORAGE_KEY, grade);
      // Also update user profile grade in local storage if signed in
      const profileStr = localStorage.getItem('carmelites_user_profile');
      if (profileStr) {
        const profile = JSON.parse(profileStr);
        profile.grade = grade;
        localStorage.setItem('carmelites_user_profile', JSON.stringify(profile));
      }
    } catch (e) {
      console.warn('Failed to write class to localStorage', e);
    }
  };

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setSelectedClassState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <ClassContext.Provider
      value={{
        selectedClass,
        setSelectedClass,
        availableClasses: AVAILABLE_CLASSES,
      }}
    >
      {children}
    </ClassContext.Provider>
  );
};

export const useClass = (): ClassContextType => {
  const context = useContext(ClassContext);
  if (!context) {
    throw new Error('useClass must be used within a ClassProvider');
  }
  return context;
};
