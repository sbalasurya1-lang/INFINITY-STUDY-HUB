import React, { useState, useEffect } from 'react';
import { X, GraduationCap, CheckCircle, Sparkles, BookOpen, Layers, Check } from 'lucide-react';
import { useClass } from '../context/ClassContext';
import { useScrollLock } from '../hooks/useScrollLock';

interface ClassHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectGrade: (grade: string) => void;
}

export const ClassHubModal: React.FC<ClassHubModalProps> = ({
  isOpen,
  onClose,
  onSelectGrade,
}) => {
  const { selectedClass } = useClass();

  const getCategoryForGrade = (grade: string): 'primary' | 'middle' | 'secondary' | 'senior' => {
    if (['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'].includes(grade)) return 'primary';
    if (['Class 6', 'Class 7', 'Class 8'].includes(grade)) return 'middle';
    if (['Class 9', 'Class 10'].includes(grade)) return 'secondary';
    if (['Class 11', 'Class 12'].includes(grade)) return 'senior';
    return 'secondary';
  };

  const [activeCategory, setActiveCategory] = useState<'primary' | 'middle' | 'secondary' | 'senior'>(
    getCategoryForGrade(selectedClass || 'Class 10')
  );

  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setActiveCategory(getCategoryForGrade(selectedClass || 'Class 10'));
    }
  }, [isOpen, selectedClass]);

  if (!isOpen) return null;

  const categories = [
    { id: 'primary', label: 'Class 1 - 5 (Primary)', grades: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'], desc: 'Visual, story-driven, simple concepts, basic math, spelling & foundational science.' },
    { id: 'middle', label: 'Class 6 - 8 (Middle School)', grades: ['Class 6', 'Class 7', 'Class 8'], desc: 'Step-by-step problem solving, algebra basics, science experiments & history fundamentals.' },
    { id: 'secondary', label: 'Class 9 - 10 (Secondary Board)', grades: ['Class 9', 'Class 10'], desc: 'Board exam preparation, formulas, quadratic equations, physics laws & chemistry reactions.' },
    { id: 'senior', label: 'Class 11 - 12 (Senior Secondary)', grades: ['Class 11', 'Class 12'], desc: 'Advanced STEM (Calculus, Organic Chemistry, Physics) & competitive exam depth.' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-2xl p-6 text-white shadow-2xl custom-scrollbar">
        <button
          onClick={onClose}
          aria-label="Close Class Learning Hub"
          className="absolute top-4 right-4 p-2 text-purple-300 hover:text-white hover:bg-purple-900/50 rounded-full transition"
        >
          <X size={18} />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-lg">
            <GraduationCap size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Class 1 to Class 12 Learning Hub</h2>
            <p className="text-xs text-purple-300/80">
              Select your grade level to automatically tune Infinity Study AI answers to your exact school syllabus!
            </p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`p-2.5 rounded-xl text-xs font-semibold text-center transition border ${
                activeCategory === cat.id
                  ? 'bg-purple-600 text-white border-purple-400 shadow-md'
                  : 'bg-[#131d3e] text-purple-200/80 hover:bg-purple-900/40 border-purple-900/40'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Selected Category Details */}
        {categories
          .filter((c) => c.id === activeCategory)
          .map((c) => (
            <div key={c.id} className="space-y-4">
              <div className="p-4 rounded-xl bg-[#131d3e] border border-purple-800/40">
                <p className="text-xs text-purple-200/90 leading-relaxed mb-3">
                  {c.desc}
                </p>
                <div className="flex flex-wrap gap-2">
                  {c.grades.map((grade) => (
                    <button
                      key={grade}
                      onClick={() => {
                        onSelectGrade(grade);
                        onClose();
                      }}
                      className="bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-600 hover:to-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow transition flex items-center space-x-1.5"
                    >
                      <span>{grade}</span>
                      <CheckCircle size={14} className="text-purple-300" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#0f1733] p-4 rounded-xl border border-purple-900/40">
                <h3 className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Sparkles size={14} className="text-purple-400" />
                  <span>Key Subject Coverage for {c.label}</span>
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs text-purple-200">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span>Mathematics & Geometry</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span>General & Physical Science</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span>English Grammar & Essays</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span>Social Studies & History</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
