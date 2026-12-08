import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  BookOpen,
  Calendar,
  FileText,
  Sparkles,
  Download,
  GraduationCap,
  Layers,
  Zap,
  ArrowRight,
  CheckCircle2,
  BookMarked,
  Calculator,
  Atom,
  Globe,
  Compass,
  FileCheck,
  Award,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import {
  getSubjectsForGrade,
  getChaptersForGradeAndSubject,
  normalizeGrade,
} from '../data/chaptersData';
import { useClass } from '../context/ClassContext';
import { useGamification } from '../context/GamificationContext';
import { useScrollLock } from '../hooks/useScrollLock';

interface ClassSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  resourceType?: 'formulas' | 'sst_years' | 'cbse_pyq' | 'all';
  initialClass?: string;
}

const ALL_CLASSES = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
  'Class 11', 'Class 12',
];

export const ClassSelectModal: React.FC<ClassSelectModalProps> = ({
  isOpen,
  onClose,
  resourceType = 'all',
  initialClass,
}) => {
  const { selectedClass: globalClass } = useClass();
  const { addMasterPdfDownloadXp } = useGamification();
  const [selectedClass, setSelectedClass] = useState<string>(
    normalizeGrade(initialClass || globalClass || 'Class 10')
  );

  // Available subjects for the active class
  const availableSubjects = useMemo(() => {
    return getSubjectsForGrade(selectedClass);
  }, [selectedClass]);

  const [selectedSubject, setSelectedSubject] = useState<string>('Mathematics');
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  // Sync state when modal opens or class changes
  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      const grade = normalizeGrade(initialClass || globalClass || 'Class 10');
      setSelectedClass(grade);
      const subjects = getSubjectsForGrade(grade);
      
      let defaultSub = subjects[0] || 'Mathematics';
      if (resourceType === 'sst_years') {
        const sstSub = subjects.find(s => s.toLowerCase().includes('social') || s.toLowerCase().includes('history'));
        if (sstSub) defaultSub = sstSub;
      } else if (resourceType === 'formulas') {
        const mathSub = subjects.find(s => s.toLowerCase().includes('math'));
        if (mathSub) defaultSub = mathSub;
      }
      
      setSelectedSubject(defaultSub);
      const chapters = getChaptersForGradeAndSubject(grade, defaultSub);
      setSelectedChapter(chapters[0] || null);
      setSearchQuery('');
      setIsDownloading(false);
      setDownloadSuccess(false);
    }
  }, [isOpen, resourceType, initialClass, globalClass]);

  // When subject changes, set the first chapter as active
  const handleSelectSubject = (subject: string) => {
    setSelectedSubject(subject);
    const chapters = getChaptersForGradeAndSubject(selectedClass, subject);
    setSelectedChapter(chapters[0] || null);
    setDownloadSuccess(false);
  };

  // Get current chapters for grade and subject, filtered by search query
  const currentChapters = useMemo(() => {
    const allChapters = getChaptersForGradeAndSubject(selectedClass, selectedSubject);
    if (!searchQuery.trim()) return allChapters;
    return allChapters.filter((ch) =>
      ch.toLowerCase().includes(searchQuery.toLowerCase().trim())
    );
  }, [selectedClass, selectedSubject, searchQuery]);

  // PDF Download Handler (Complete chapter PDF)
  const handleDownloadChapterPdf = async (chapterName: string) => {
    setIsDownloading(true);
    setDownloadSuccess(false);

    try {
      const { generateChapter10PageMasterPdf } = await import('../lib/chapter10PagePdfGenerator');
      const ok = await generateChapter10PageMasterPdf({
        chapterTitle: chapterName,
        grade: selectedClass,
        subject: selectedSubject,
      });
      setIsDownloading(false);
      if (ok) {
        setDownloadSuccess(true);
        // Meaningful Academic XP: +5 XP for downloading the chapter PDF (limit 1/chapter/day)
        addMasterPdfDownloadXp(chapterName, selectedSubject, selectedClass);
        setTimeout(() => setDownloadSuccess(false), 5000);
      }
    } catch (err) {
      console.error('Download error:', err);
      setIsDownloading(false);
    }
  };

  const getSubjectIcon = (sub: string) => {
    const s = sub.toLowerCase();
    if (s.includes('math')) return <Calculator size={15} className="text-cyan-400" />;
    if (s.includes('physic') || s.includes('chem') || s.includes('science') || s.includes('bio'))
      return <Atom size={15} className="text-pink-400" />;
    if (s.includes('social') || s.includes('hist') || s.includes('geog') || s.includes('civic') || s.includes('econ'))
      return <Globe size={15} className="text-amber-400" />;
    return <BookOpen size={15} className="text-purple-400" />;
  };

  if (!isOpen) return null;

  return (
    <div
      id="academic-vault-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="academic-vault-modal-card"
        className="relative w-full max-w-6xl h-[92vh] flex flex-col bg-[#040814] border border-purple-800/60 rounded-3xl shadow-[0_0_60px_rgba(103, 132, 229,0.3)] text-white overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER: VAULT TITLE & GRADE SELECTOR */}
        <div className="p-4 sm:p-5 border-b border-purple-900/60 bg-[#080e22]/95 backdrop-blur-xl flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-0.5 shadow-xl shadow-purple-900/50 shrink-0">
              <div className="w-full h-full bg-[#080e22] rounded-[14px] flex items-center justify-center text-cyan-300">
                <BookMarked size={22} />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-800/60 flex items-center gap-1">
                  <Sparkles size={10} className="text-cyan-400" />
                  10-PAGE CHAPTER COMPENDIUMS
                </span>
                <span className="text-[10px] font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-800/40">
                  {selectedClass}
                </span>
              </div>
              <h2 className="text-base sm:text-xl font-black text-white tracking-tight">
                Academic Vault & Chapter PDF Hub 📚
              </h2>
            </div>
          </div>

          {/* Right Action: Class Switcher & Close */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Class Dropdown */}
            <div className="flex items-center gap-1.5 bg-white/5 border border-purple-800/50 rounded-xl px-2.5 py-1.5">
              <GraduationCap size={14} className="text-purple-300" />
              <select
                value={selectedClass}
                onChange={(e) => {
                  const newClass = e.target.value;
                  setSelectedClass(newClass);
                  const subs = getSubjectsForGrade(newClass);
                  setSelectedSubject(subs[0] || 'Mathematics');
                  const chaps = getChaptersForGradeAndSubject(newClass, subs[0] || 'Mathematics');
                  setSelectedChapter(chaps[0] || null);
                  setDownloadSuccess(false);
                }}
                className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
              >
                {ALL_CLASSES.map((cls) => (
                  <option key={cls} value={cls} className="bg-[#0b1124] text-white">
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <SmartFeatureGuide
              sectionId="vault_guide"
              title="Academic Vault & Chapter Compendiums"
              description="Select any chapter from your syllabus to download an complete chapter PDF packed with mindmaps, definitions, derivations, real-world tech, 'Did You Know?' facts, exam traps, and a 10-question self-assessment test."
              buttonLabel="Vault Guide"
            />

            <button
              type="button"
              id="btn-close-vault-modal"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-all cursor-pointer border border-white/10 active:scale-95"
              title="Close Vault"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* SUBJECT SELECTOR BAR */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#060b1c]/90 border-b border-purple-900/40 flex items-center justify-between gap-3 overflow-x-auto custom-scrollbar shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider hidden md:inline">
              Subjects:
            </span>
            <div className="flex items-center gap-1.5 flex-nowrap">
              {availableSubjects.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => handleSelectSubject(sub)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    selectedSubject === sub
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_15px_rgba(103, 132, 229,0.4)] border border-purple-400'
                      : 'bg-white/5 hover:bg-white/10 text-purple-200 border border-white/5'
                  }`}
                >
                  {getSubjectIcon(sub)}
                  <span>{sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative w-48 sm:w-64 shrink-0">
            <Search size={14} className="absolute left-3 top-2.5 text-purple-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapter..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/5 border border-purple-800/40 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* MAIN BODY: 2-COLUMN CHAPTER SELECTION & DOWNLOAD HUB */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-0">
          {/* LEFT COLUMN: CHAPTERS LIST (4 cols) */}
          <div className="md:col-span-5 lg:col-span-4 border-r border-purple-900/40 bg-[#060b1c]/60 p-3 sm:p-4 overflow-y-auto custom-scrollbar flex flex-col space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-purple-900/30">
              <span className="text-[11px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Layers size={13} className="text-cyan-400" />
                {selectedClass} • {selectedSubject} ({currentChapters.length} Chapters)
              </span>
              <span className="text-[10px] text-purple-400">Click to Select</span>
            </div>

            {currentChapters.length === 0 ? (
              <div className="py-12 text-center text-purple-400 space-y-2">
                <HelpCircle size={32} className="mx-auto text-purple-500" />
                <p className="text-xs font-semibold">No chapters found for "{searchQuery}"</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[11px] text-cyan-400 hover:underline"
                >
                  Clear search
                </button>
              </div>
            ) : (
              currentChapters.map((chapter, index) => {
                const isSelected = selectedChapter === chapter;
                return (
                  <button
                    key={chapter}
                    type="button"
                    onClick={() => {
                      setSelectedChapter(chapter);
                      setDownloadSuccess(false);
                    }}
                    className={`w-full text-left p-3 rounded-2xl transition-all border flex items-start gap-3 cursor-pointer group ${
                      isSelected
                        ? 'bg-gradient-to-r from-purple-950/80 to-indigo-950/80 border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.2)] text-white'
                        : 'bg-white/[0.02] hover:bg-white/[0.06] border-purple-900/40 text-purple-200 hover:text-white'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition ${
                        isSelected
                          ? 'bg-cyan-500 text-slate-950 shadow-md'
                          : 'bg-purple-900/50 text-purple-300 group-hover:bg-purple-800'
                      }`}
                    >
                      {index + 1}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold leading-snug line-clamp-2">
                        {chapter}
                      </h4>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[9px] font-black uppercase text-cyan-400 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800/50">
                          10 Pages
                        </span>
                        <span className="text-[9px] text-purple-300">
                          🧠 Fact Tags Included
                        </span>
                      </div>
                    </div>

                    <ArrowRight
                      size={14}
                      className={`shrink-0 transition-transform ${
                        isSelected ? 'text-cyan-400 translate-x-0.5' : 'text-purple-600 group-hover:text-purple-300'
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>

          {/* RIGHT COLUMN: FOCUSED CHAPTER DOWNLOAD HUB (8 cols) */}
          <div className="md:col-span-7 lg:col-span-8 p-4 sm:p-6 overflow-y-auto custom-scrollbar flex flex-col justify-between bg-[#040814] space-y-6">
            {selectedChapter ? (
              <div className="space-y-6">
                {/* CHAPTER HERO TITLE & BADGES */}
                <div className="bg-gradient-to-r from-purple-950/70 via-[#0c132b] to-indigo-950/70 border border-purple-700/50 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="relative z-10 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-700/60">
                        {selectedClass}
                      </span>
                      <span className="text-[10px] font-bold text-purple-300 bg-purple-950 px-2.5 py-0.5 rounded-full border border-purple-700/60">
                        {selectedSubject}
                      </span>
                      <span className="text-[10px] font-black uppercase text-amber-300 bg-amber-950 px-2.5 py-0.5 rounded-full border border-amber-700/60 flex items-center gap-1">
                        <Award size={11} className="text-amber-400" />
                        COMPULSORY 10 FULL PAGES
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-2xl font-black text-white leading-tight">
                      {selectedChapter}
                    </h3>

                    <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
                      A complete study compendium strictly aligned with CBSE & NCERT curriculum. Contains full theoretical foundations, step-by-step mechanisms, derivations, real-world technologies, examiner traps, flash revision sheets, and a 10-question self-assessment test paper.
                    </p>

                    {/* PROMINENT DOWNLOAD BUTTON */}
                    <div className="pt-2">
                      <button
                        type="button"
                        id="btn-download-10-page-pdf"
                        onClick={() => handleDownloadChapterPdf(selectedChapter)}
                        disabled={isDownloading}
                        className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 text-white font-black text-xs sm:text-sm shadow-[0_0_30px_rgba(6,182,212,0.4)] hover:brightness-110 active:scale-98 transition flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                      >
                        {isDownloading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Writing your chapter PDF (about a minute)…</span>
                          </>
                        ) : downloadSuccess ? (
                          <>
                            <CheckCircle2 size={18} className="text-emerald-300" />
                            <span>PDF downloaded!</span>
                          </>
                        ) : (
                          <>
                            <Download size={18} />
                            <span>Download chapter PDF ({selectedChapter.replace(/^Chapter\s*\d+\s*:\s*/i, '').slice(0, 24)}...)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 10-PAGE EXHAUSTIVE BLUEPRINT / INDEX */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                      <FileCheck size={14} className="text-cyan-400" />
                      What is inside this PDF?
                    </h4>
                    <span className="text-[10px] text-cyan-400 font-bold">100% Dense Curriculum Content</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { p: 'Page 1', t: 'Chapter Master Architecture & Mindmap', d: 'Syllabus blueprint, core learning goals & 🧠 Historical Discovery Fact' },
                      { p: 'Page 2', t: 'Theoretical Principles & Definitions', d: 'Pillars, axioms, formal glossary & 🧠 Scientific Insight Fact' },
                      { p: 'Page 3', t: 'Step-by-Step Mechanisms & Proofs', d: 'Progressive derivations, reactions & 🧠 Discovery Story Fact' },
                      { p: 'Page 4', t: 'Real-World Applications & Tech', d: 'Industrial relevance, modern innovations & 🧠 Tech Breakthrough Fact' },
                      { p: 'Page 5', t: 'High-Yield Formula Bank & Mnemonics', d: 'Equations, SI units, memory hooks & 🧠 Mathematical Fact' },
                      { p: 'Page 6', t: 'Standard Worked Exemplars', d: '3-mark & 5-mark model solutions with step-wise marks breakdown' },
                      { p: 'Page 7', t: 'Advanced HOTS & Board Exam Problems', d: 'Multi-concept challenges, assertion-reason & 🧠 Exam Milestone Fact' },
                      { p: 'Page 8', t: 'Common Mistakes & Examiner Traps', d: 'Pitfalls where 90% lose marks & 🧠 Examiner Scoring Secret' },
                      { p: 'Page 9', t: 'Flash Revision Summary Sheet', d: '10-minute exam morning review matrix & 🧠 Historical Fact' },
                      { p: 'Page 10', t: '10-Question Self-Assessment Test', d: 'MCQs, Short & Long Qs with complete answers & score matrix' },
                    ].map((pg) => (
                      <div
                        key={pg.p}
                        className="p-3 rounded-2xl bg-[#090f22] border border-purple-800/40 space-y-1 hover:border-purple-600/60 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/40">
                            {pg.p}
                          </span>
                          <span className="text-[9px] text-amber-300 font-bold">🧠 Fact Box Included</span>
                        </div>
                        <h5 className="text-xs font-bold text-white">{pg.t}</h5>
                        <p className="text-[11px] text-purple-300/80 leading-snug">{pg.d}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* PRO TIPS & DID YOU KNOW HIGHLIGHT */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-cyan-500/10 border border-amber-400/30 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🧠</span>
                    <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                      Why these chapter PDFs are different:
                    </span>
                  </div>
                  <p className="text-xs text-purple-200/90 leading-relaxed">
                    Every page is intentionally designed with high-density academic information, structured tables, and fascinating "Did You Know?" fact boxes so you never waste study time on empty pages or isolated single equations.
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-24 text-center text-purple-400 space-y-3">
                <BookOpen size={48} className="mx-auto text-purple-600" />
                <p className="text-sm font-semibold">Select any chapter on the left to preview and download its 10-page master PDF.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
