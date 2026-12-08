import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X, BookOpen, Copy, Check, Sparkles, Layers, ChevronRight, CheckCircle2, Paperclip, FileText, Image as ImageIcon, Download, Printer, HelpCircle, Lightbulb, AlertTriangle, GraduationCap, Award, BookmarkPlus } from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { DidYouKnowCard } from './DidYouKnowCard';
import { useScrollLock } from '../hooks/useScrollLock';
import { getSubjectsForGrade, getChaptersForGradeAndSubject, normalizeGrade } from '../data/chaptersData';
import { getOrGenerateChapterSummary, DetailedChapterSummary } from '../data/comprehensiveChapterSummaries';
import { formatTextbookMath } from '../lib/textbookMathFormatter';
import { generateChapterSummaryPdf } from '../lib/pdfUtils';
import { showToast } from '../lib/emailUtils';


interface ChapterSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGrade: string;
  onSaveNote?: (title: string, content: string, subject: string, grade: string) => void;
}

const CLASSES = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4',
  'Class 5', 'Class 6', 'Class 7', 'Class 8',
  'Class 9', 'Class 10', 'Class 11', 'Class 12'
];

export const ChapterSummaryModal: React.FC<ChapterSummaryModalProps> = ({
  isOpen,
  onClose,
  selectedGrade: initialGrade,
  onSaveNote,
}) => {
  const [currentGrade, setCurrentGrade] = useState<string>(normalizeGrade(initialGrade || 'Class 10'));
  
  // Dynamically compute subjects available for the currently selected class
  const availableSubjects = useMemo(() => {
    return getSubjectsForGrade(currentGrade);
  }, [currentGrade]);

  const [activeSubject, setActiveSubject] = useState<string>(() => {
    const subjects = getSubjectsForGrade(normalizeGrade(initialGrade || 'Class 10'));
    return subjects[0] || 'Science';
  });

  // Ensure active subject is valid whenever currentGrade changes
  useEffect(() => {
    if (!availableSubjects.includes(activeSubject)) {
      setActiveSubject(availableSubjects[0] || 'Science');
    }
  }, [currentGrade, availableSubjects, activeSubject]);

  // Dynamically compute chapters for current class & subject
  const currentChapters = useMemo(() => {
    return getChaptersForGradeAndSubject(currentGrade, activeSubject);
  }, [currentGrade, activeSubject]);

  const [selectedChapterName, setSelectedChapterName] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [doubtInput, setDoubtInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [customAiSummaries, setCustomAiSummaries] = useState<DetailedChapterSummary[]>([]);

  // Automatically select first chapter when class or subject changes
  useEffect(() => {
    if (currentChapters.length > 0) {
      setSelectedChapterName(currentChapters[0]);
    } else {
      setSelectedChapterName('');
    }
  }, [currentChapters]);

  // Synchronize initialGrade if changed from outside
  useEffect(() => {
    if (initialGrade) {
      const normalized = normalizeGrade(initialGrade);
      setCurrentGrade(normalized);
    }
  }, [initialGrade]);

  // Prevent background page from scrolling when modal is open using custom hook
  useScrollLock(isOpen);

  // File Attachment State
  const [attachment, setAttachment] = useState<{
    name: string;
    previewUrl?: string;
    mimeType: string;
    data: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      showToast('File size is too large. Please select a photo or PDF under 8MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      const isImage = file.type.startsWith('image/');

      setAttachment({
        name: file.name,
        previewUrl: isImage ? result : undefined,
        mimeType: file.type || 'application/pdf',
        data: base64Data,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Get or compute the active chapter's detailed summary
  const activeSummary: DetailedChapterSummary | null = useMemo(() => {
    if (!selectedChapterName) return null;

    // Check custom AI generated summaries first
    const custom = customAiSummaries.find(
      (s) => s.chapterTitle.toLowerCase() === selectedChapterName.toLowerCase() || s.id === selectedChapterName
    );
    if (custom) return custom;

    // Retrieve rich deterministic textbook summary for this grade, subject, and chapter
    return getOrGenerateChapterSummary(currentGrade, activeSubject, selectedChapterName);
  }, [selectedChapterName, currentGrade, activeSubject, customAiSummaries]);

  if (!isOpen) return null;

  const handleAskAiForSummary = async () => {
    if (!doubtInput.trim() && !attachment) return;
    setIsGenerating(true);

    const topicQuery = doubtInput.trim() || (attachment ? `Attached document: ${attachment.name}` : 'Chapter topic');

    try {
      const promptInstruction = `
CRITICAL INSTRUCTION: You MUST generate the complete output. You MUST include a '💡 Did You Know?' section. You MUST include a 'Fun Facts' section. Do not output computer code, JSON, or raw formatting tags. Output only structured, human-readable educational content formatted perfectly for students.

You are a senior NCERT Textbook Author and CBSE Academic Master.
Generate an exhaustive, highly structured, textbook-grade chapter summary for:
Topic/Chapter: "${topicQuery}"
Grade: ${currentGrade}
Subject: ${activeSubject}

CRITICAL MATHEMATICAL & SCIENTIFIC FORMATTING RULES:
1. NEVER use rough computer notations like x^2, 10^5, a_n, H_2O, *, sqrt(x).
2. ALWAYS use authentic textbook superscripts and math typography:
   - Exponents: x², x³, x⁴, 10⁵, 10⁻³, aⁿ, (a + b)², πr², I²Rt, v² - u² = 2as.
   - Subscripts: H₂O, CO₂, Ca(OH)₂, aₙ, Sₙ, x₁, y₁, m₁, m₂, Rₑq, R₁, R₂, C₆H₁₂O₆.
   - Symbols: ×, ÷, ±, √, π, θ, α, β, γ, Δ, Σ, →, ⇌, ≤, ≥, ≠, ≈, °.

Please provide your answer with the following exact section headings:
1. CHAPTER OVERVIEW & BIG PICTURE: (A comprehensive 3-4 sentence textbook overview explaining foundational concepts and real-world significance)
2. DID YOU KNOW? (Provide 3 fascinating real-world curiosity facts / trivia, each starting with '• ')
3. KEY DEFINITIONS: (Provide 3 essential definitions in the format: '• Term: Definition')
4. CORE CONCEPTS & BREAKDOWN: (Provide 5 detailed bullet points explaining step-by-step concepts, each starting with '• ')
5. ESSENTIAL FORMULAS & EQUATIONS: (Provide standard textbook formulas with proper exponents, each starting with '• ')
6. BOARD EXAM HIGH-YIELD TIPS: (Provide 3 examiner scoring tips, each starting with '• ')
7. COMMON MISTAKES TO AVOID: (Provide 2 common student errors with corrections)
8. SOLVED PRACTICE QUESTIONS: (Provide 2 solved questions with full step-by-step teacher solutions)
`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptInstruction,
          studentClass: currentGrade,
          subject: activeSubject,
          attachment: attachment ? { mimeType: attachment.mimeType, data: attachment.data, name: attachment.name } : null,
        }),
      });

      const data = await res.json();
      const reply = data.reply || '';

      // Parse reply sections
      const sections = reply.split(/\n(?=[1-8]\.|\b[A-Z\s]{4,}:)/);
      let overview = `Comprehensive AI-generated revision guide for ${topicQuery} (${currentGrade} - ${activeSubject}).`;
      let didYouKnow: string[] = [];
      let keyDefinitions: { term: string; definition: string }[] = [];
      let coreConcepts: string[] = [];
      let formulas: string[] = [];
      let examTips: string[] = [];
      let commonMistakes = [
        {
          mistake: 'Writing rough computer text instead of textbook notation.',
          correction: 'Always use proper mathematical exponents (x², 10⁵) and chemical subscripts (H₂O, CO₂).'
        }
      ];
      let solvedQuestions = [
        {
          question: `Explain the central theorem or concept of ${topicQuery}.`,
          solution: `In ${currentGrade} ${activeSubject}, ${topicQuery} requires systematic understanding of core definitions, step-by-step mathematical or physical reasoning, and verified units.`
        }
      ];

      // Parse sections from AI reply
      for (const sec of sections) {
        const lower = sec.toLowerCase();
        if (lower.includes('overview')) {
          overview = sec.replace(/^[1-8\.\s]*chapter overview[^\n]*\n?/i, '').trim() || overview;
        } else if (lower.includes('did you know')) {
          const lines = sec.split('\n').filter((l: string) => l.trim().startsWith('•') || l.trim().startsWith('-'));
          if (lines.length > 0) {
            didYouKnow = lines.map((l: string) => formatTextbookMath(l.replace(/^[•\-\*]\s*/, '').trim()));
          }
        } else if (lower.includes('key definition') || lower.includes('definitions')) {
          const lines = sec.split('\n').filter((l: string) => l.includes(':'));
          for (const line of lines) {
            const parts = line.replace(/^[•\-\*\d\.\s]*/, '').split(':');
            if (parts.length >= 2) {
              keyDefinitions.push({
                term: formatTextbookMath(parts[0].trim()),
                definition: formatTextbookMath(parts.slice(1).join(':').trim()),
              });
            }
          }
        } else if (lower.includes('core concept') || lower.includes('breakdown')) {
          const lines = sec.split('\n').filter((l: string) => l.trim().startsWith('•') || l.trim().startsWith('-'));
          if (lines.length > 0) {
            coreConcepts = lines.map((l: string) => formatTextbookMath(l.trim()));
          }
        } else if (lower.includes('formula') || lower.includes('equation')) {
          const lines = sec.split('\n').filter((l: string) => l.trim().startsWith('•') || l.trim().startsWith('-') || l.includes('='));
          if (lines.length > 0) {
            formulas = lines.map((l: string) => formatTextbookMath(l.replace(/^[•\-\*]\s*/, '').trim()));
          }
        } else if (lower.includes('exam') || lower.includes('tips')) {
          const lines = sec.split('\n').filter((l: string) => l.trim().startsWith('•') || l.trim().startsWith('-'));
          if (lines.length > 0) {
            examTips = lines.map((l: string) => formatTextbookMath(l.replace(/^[•\-\*]\s*/, '').trim()));
          }
        }
      }

      // Fallback defaults if AI provided raw continuous text
      if (didYouKnow.length === 0) {
        didYouKnow = [
          `The principles of ${topicQuery} are directly applied in modern engineering, scientific research, and daily natural phenomena!`,
          `Mastering ${topicQuery} provides foundational problem-solving intuition for competitive Olympiads and board examinations.`
        ];
      }
      if (coreConcepts.length === 0) {
        const rawLines = reply.split('\n').filter((l: string) => l.trim().length > 15).slice(0, 5);
        coreConcepts = rawLines.map((l: string) => formatTextbookMath(`• ${l.trim().replace(/^[•\-\*\d\.\s]*/, '')}`));
      }
      if (keyDefinitions.length === 0) {
        keyDefinitions = [
          {
            term: `Core Principle of ${topicQuery}`,
            definition: `The fundamental law, theorem, or narrative structure established in ${currentGrade} ${activeSubject}.`
          }
        ];
      }

      const newSummary: DetailedChapterSummary = {
        id: `ai_sum_${Date.now()}`,
        chapterTitle: `Summary: ${topicQuery.slice(0, 45)}`,
        grade: currentGrade,
        subject: activeSubject,
        overview: formatTextbookMath(overview),
        didYouKnow,
        keyDefinitions,
        coreConcepts,
        formulas: formulas.length > 0 ? formulas : undefined,
        examTips: examTips.length > 0 ? examTips : ['Always show step-by-step intermediate working and state standard formulas.'],
        commonMistakes,
        solvedQuestions,
      };

      setCustomAiSummaries((prev) => [newSummary, ...prev]);
      setSelectedChapterName(newSummary.chapterTitle);
      setDoubtInput('');
      setAttachment(null);
    } catch (e) {
      console.error('Error generating detailed chapter summary:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (summary: DetailedChapterSummary) => {
    let text = `=======================================================\n`;
    text += `INFINITY STUDY HUB ♾️ - NCERT CHAPTER SUMMARY\n`;
    text += `Grade: ${summary.grade} | Subject: ${summary.subject}\n`;
    text += `${summary.chapterTitle}\n`;
    text += `=======================================================\n\n`;

    text += `1. CHAPTER OVERVIEW & BIG PICTURE:\n${summary.overview}\n\n`;

    if (summary.didYouKnow && summary.didYouKnow.length > 0) {
      text += `2. 💡 DID YOU KNOW? (CURIOSITY & REAL-WORLD FACTS):\n`;
      summary.didYouKnow.forEach((f) => {
        text += `• ${f}\n`;
      });
      text += `\n`;
    }

    if (summary.keyDefinitions && summary.keyDefinitions.length > 0) {
      text += `3. 🔑 KEY DEFINITIONS & CORE PRINCIPLES:\n`;
      summary.keyDefinitions.forEach((d) => {
        text += `• ${d.term}: ${d.definition}\n`;
      });
      text += `\n`;
    }

    text += `4. 📖 COMPREHENSIVE CONCEPTS & STEP-BY-STEP BREAKDOWN:\n`;
    summary.coreConcepts.forEach((c) => {
      text += `${c}\n`;
    });
    text += `\n`;

    if (summary.formulas && summary.formulas.length > 0) {
      text += `5. 📐 ESSENTIAL FORMULAS & EQUATIONS (TEXTBOOK TYPOGRAPHY):\n`;
      summary.formulas.forEach((f) => {
        text += `• ${f}\n`;
      });
      text += `\n`;
    }

    if (summary.examTips && summary.examTips.length > 0) {
      text += `6. 🎯 BOARD EXAM HIGH-YIELD TIPS & SCORING SECRETS:\n`;
      summary.examTips.forEach((t) => {
        text += `• ${t}\n`;
      });
      text += `\n`;
    }

    if (summary.commonMistakes && summary.commonMistakes.length > 0) {
      text += `7. ⚠️ COMMON STUDENT PITFALLS & EXAMINER CORRECTIONS:\n`;
      summary.commonMistakes.forEach((m) => {
        text += `❌ Mistake: ${m.mistake}\n`;
        text += `✅ Correction: ${m.correction}\n\n`;
      });
    }

    if (summary.solvedQuestions && summary.solvedQuestions.length > 0) {
      text += `8. 📝 SOLVED HIGH-YIELD NCERT CONCEPT QUESTIONS:\n`;
      summary.solvedQuestions.forEach((q, i) => {
        text += `Q${i + 1}: ${q.question}\nAns: ${q.solution}\n\n`;
      });
    }

    navigator.clipboard.writeText(text);
    setCopiedId(summary.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadPDF = (summary: DetailedChapterSummary) => {
    try {
      generateChapterSummaryPdf(summary);
    } catch (err) {
      console.error('PDF generation failed, opening print dialog:', err);
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-2 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#0a0f21] border-2 border-purple-500/50 rounded-2xl p-4 sm:p-6 text-white shadow-2xl custom-scrollbar flex flex-col">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Actions */}
        <div className="absolute top-4 right-4 flex items-center space-x-2 z-10">
          <SmartFeatureGuide
            sectionId="summary_guide"
            title="Comprehensive Chapter Summaries & Revisions"
            description="Explore in-depth NCERT chapter summaries with Did You Know facts, authentic textbook exponents, formulas, and examiner scoring tips."
            buttonLabel="Master Guide"
          />
          <button
            onClick={onClose}
            className="p-2 text-purple-300 hover:text-white hover:bg-purple-900/60 rounded-full transition border border-purple-500/30"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Header */}
        <div className="flex items-center space-x-3.5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 border-2 border-purple-400/60 flex items-center justify-center text-white shadow-lg shrink-0">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider bg-purple-950/90 text-purple-300 border border-purple-700/60 px-2.5 py-0.5 rounded-full">
                NCERT Curriculum Sync • {currentGrade}
              </span>
              <span className="text-[11px] font-black uppercase tracking-wider bg-amber-950/80 text-amber-300 border border-amber-600/50 px-2 py-0.5 rounded-full hidden sm:inline-flex items-center gap-1">
                <Lightbulb size={11} className="text-amber-400" /> Did You Know? Included
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
              Chapter-Wise Detailed Syllabus Summaries
            </h3>
          </div>
        </div>

        {/* 1. Class Selector (All 12 Classes with Dynamic Syllabus) */}
        <div className="mb-3.5 bg-[#0f1730] p-3 rounded-2xl border border-purple-800/60 shadow-inner">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-black text-purple-200 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap size={14} className="text-purple-400" />
              <span>1. Choose Class (Chapters dynamically update):</span>
            </label>
            <span className="text-[11px] text-amber-300 font-bold">Selected: {currentGrade}</span>
          </div>
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1.5 custom-scrollbar">
            {CLASSES.map((cls) => {
              const isSelected = currentGrade === cls;
              return (
                <button
                  key={cls}
                  onClick={() => {
                    setCurrentGrade(cls);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap border cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-300 shadow-md ring-2 ring-purple-400/40'
                      : 'bg-[#131d3e] text-purple-200 border-purple-800/40 hover:bg-purple-900/60 hover:text-white'
                  }`}
                >
                  {cls}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Subject Tabs (Dynamically populated based on selected class) */}
        <div className="mb-3.5">
          <label className="block text-[11px] font-black text-purple-300 uppercase tracking-wider mb-1.5">
            2. Choose Subject for {currentGrade}:
          </label>
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 custom-scrollbar">
            {availableSubjects.map((subj) => {
              const isSelected = activeSubject === subj;
              return (
                <button
                  key={subj}
                  onClick={() => {
                    setActiveSubject(subj);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition whitespace-nowrap flex items-center space-x-2 border cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-purple-950 shadow-lg border-amber-300 ring-2 ring-amber-400/30'
                      : 'bg-[#101939] text-purple-200 hover:bg-purple-900/50 hover:text-white border border-purple-800/50'
                  }`}
                >
                  <Layers size={14} className={isSelected ? 'text-purple-950' : 'text-purple-400'} />
                  <span>{subj}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Instant AI Summary / File Attachment Bar */}
        <div className="mb-4 p-3 bg-gradient-to-r from-[#101b3e] to-[#0b132e] border border-purple-600/50 rounded-2xl shadow-inner space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-purple-200 flex items-center space-x-1.5">
              <Sparkles size={14} className="text-amber-400" />
              <span>Search any chapter topic or attach textbook page to generate instant comprehensive summary:</span>
            </label>
            <span className="text-[10px] text-purple-400 uppercase font-extrabold hidden sm:inline">
              Proper Math Exponents (x², 10⁵) Enforced
            </span>
          </div>

          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,.pdf,.doc,.docx,.txt"
            className="hidden"
          />

          {/* Attachment Preview Chip */}
          {attachment && (
            <div className="flex items-center space-x-2 bg-purple-900/80 border border-purple-400/60 rounded-xl px-3 py-1.5 text-xs text-purple-200 w-fit shadow-md">
              {attachment.previewUrl ? (
                <img src={attachment.previewUrl} alt="Preview" className="w-6 h-6 rounded-lg object-cover" />
              ) : (
                <FileText size={16} className="text-amber-400" />
              )}
              <span className="truncate max-w-[240px] font-bold text-white">{attachment.name}</span>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                className="p-1 hover:bg-purple-800 rounded-lg text-purple-300 hover:text-white transition"
              >
                <X size={13} />
              </button>
            </div>
          )}

          <div className="flex gap-2 items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 bg-[#0a1127] hover:bg-purple-900/60 border border-purple-700/60 rounded-xl text-purple-300 hover:text-white transition shrink-0"
              title="Attach Textbook Photo or PDF"
            >
              <Paperclip size={18} />
            </button>

            <input
              type="text"
              value={doubtInput}
              onChange={(e) => setDoubtInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAskAiForSummary();
              }}
              placeholder={attachment ? `Analyzing ${attachment.name}... Press Generate Summary` : `e.g. ${currentChapters[0] || 'Chemical Reactions, Real Numbers, Optics...'}`}
              className="flex-1 px-3.5 py-2 bg-[#091025] border border-purple-700/60 rounded-xl text-xs sm:text-sm text-white placeholder-purple-400/50 focus:outline-none focus:border-amber-400 transition"
            />

            <VoiceInputButton
              onTranscript={(transcript) => {
                setDoubtInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
              }}
              className="shrink-0"
            />

            <button
              onClick={handleAskAiForSummary}
              disabled={isGenerating || (!doubtInput.trim() && !attachment)}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold rounded-xl transition flex items-center space-x-1.5 shrink-0 shadow-lg active:scale-95 cursor-pointer"
            >
              <Sparkles size={15} className="text-amber-300" />
              <span>{isGenerating ? 'Analyzing...' : 'Generate Summary'}</span>
            </button>
          </div>
        </div>

        {/* 3. Chapter Selection Grid & Detailed Summary Display */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 custom-scrollbar">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen size={14} className="text-amber-400" />
              <span>3. Choose Chapter from {currentGrade} ({activeSubject}):</span>
            </label>
            <span className="text-[10px] text-purple-400 font-bold">{currentChapters.length} Chapters Available</span>
          </div>

          {/* Chapter Buttons Grid */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
            {currentChapters.map((chName, idx) => {
              const isSelected = selectedChapterName === chName;
              return (
                <button
                  key={`${chName}_${idx}`}
                  onClick={() => {
                    setSelectedChapterName(chName);
                  }}
                  className={`p-3 rounded-xl text-left border transition flex items-center justify-between gap-2 cursor-pointer active:scale-98 ${
                    isSelected
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-700 text-white border-amber-400/80 shadow-lg ring-2 ring-amber-400/30'
                      : 'bg-[#0e1733] text-purple-100 border-purple-800/50 hover:bg-purple-900/50 hover:border-purple-600/60'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 ${isSelected ? 'bg-amber-400 text-purple-950' : 'bg-purple-900/60 text-purple-300'}`}>
                      {idx + 1}
                    </div>
                    <span className="text-xs font-bold truncate">{chName}</span>
                  </div>
                  <ChevronRight size={16} className={`shrink-0 transition-transform ${isSelected ? 'text-amber-300 translate-x-0.5' : 'text-purple-400'}`} />
                </button>
              );
            })}
          </div>

          {/* Detailed Textbook Summary Display Panel */}
          {activeSummary ? (
            <div className="mt-4 bg-gradient-to-br from-[#101936] via-[#0c132b] to-[#070d1f] border-2 border-amber-400/60 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-5 animate-in fade-in duration-200">
              
              {/* Header Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between border-b border-purple-800/50 pb-3.5 gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-black tracking-wider bg-purple-900/70 text-purple-300 px-2.5 py-0.5 rounded-md border border-purple-700/50">
                      {activeSummary.grade} • {activeSummary.subject}
                    </span>
                    <span className="text-[10px] uppercase font-black tracking-wider bg-emerald-950/80 text-emerald-300 px-2.5 py-0.5 rounded-md border border-emerald-600/50">
                      NCERT Complete Guide
                    </span>
                  </div>
                  <h4 className="text-lg sm:text-xl font-black text-amber-300 flex items-center space-x-2 mt-1">
                    <Sparkles size={20} className="text-amber-400 shrink-0" />
                    <span>{activeSummary.chapterTitle}</span>
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleDownloadPDF(activeSummary)}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black rounded-xl shadow-md transition flex items-center space-x-1.5 active:scale-95 cursor-pointer border border-purple-400/40"
                  >
                    <Download size={14} />
                    <span>Download PDF</span>
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-1.5 active:scale-95 cursor-pointer"
                  >
                    <Printer size={14} />
                    <span>Print</span>
                  </button>

                  <button
                    onClick={() => handleCopy(activeSummary)}
                    className="p-1.5 bg-purple-900/60 hover:bg-purple-800 rounded-xl text-purple-200 text-xs transition flex items-center space-x-1 border border-purple-700/50 cursor-pointer"
                  >
                    {copiedId === activeSummary.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span className="hidden sm:inline font-bold">{copiedId === activeSummary.id ? 'Copied' : 'Copy'}</span>
                  </button>

                  {onSaveNote && (
                    <button
                      onClick={() => {
                        let noteContent = `${activeSummary.chapterTitle}\n\nOverview:\n${activeSummary.overview}\n\nKey Concepts:\n${activeSummary.coreConcepts.join('\n')}`;
                        if (activeSummary.formulas) {
                          noteContent += `\n\nFormulas:\n${activeSummary.formulas.join('\n')}`;
                        }
                        onSaveNote(activeSummary.chapterTitle, noteContent, activeSummary.subject, activeSummary.grade);
                      }}
                      className="py-1.5 px-3 bg-purple-700/70 hover:bg-purple-600 border border-purple-500/50 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <BookmarkPlus size={14} />
                      <span>Save Note</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Visual Educational Concept Banner */}
              <div className="relative rounded-2xl overflow-hidden border border-purple-500/40 shadow-lg">
                <img
                  src={`https://picsum.photos/seed/${activeSummary.id}-concept-guide/900/320`}
                  alt={activeSummary.chapterTitle}
                  className="w-full h-36 sm:h-44 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070d1f] via-[#070d1f]/60 to-transparent flex items-end p-3.5">
                  <span className="text-xs font-extrabold text-amber-300 flex items-center space-x-2 bg-[#070d1f]/90 px-3.5 py-1.5 rounded-xl border border-purple-500/50 shadow-md">
                    <ImageIcon size={15} className="text-amber-400" />
                    <span>Visual NCERT Concept Flow: {activeSummary.chapterTitle}</span>
                  </span>
                </div>
              </div>

              {/* 1. Chapter Overview & The Big Picture */}
              <div className="p-4 bg-[#0b122a] rounded-2xl border border-purple-700/50 space-y-2">
                <h5 className="text-xs font-black text-purple-300 uppercase tracking-wider flex items-center space-x-2">
                  <BookOpen size={16} className="text-purple-400" />
                  <span>1. The Big Picture & Chapter Overview:</span>
                </h5>
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed pl-1 font-medium">
                  {activeSummary.overview}
                </p>
              </div>

              {/* 2. 💡 DID YOU KNOW? Section (Visual Card Component) */}
              {activeSummary.didYouKnow && activeSummary.didYouKnow.length > 0 && (
                <DidYouKnowCard
                  facts={activeSummary.didYouKnow}
                  topic={activeSummary.chapterTitle}
                  id={`did-you-know-${activeSummary.id}`}
                />
              )}

              {/* 3. 🔑 Key Definitions & Authoritative Principles */}
              {activeSummary.keyDefinitions && activeSummary.keyDefinitions.length > 0 && (
                <div className="p-4 bg-[#0b132b] border border-blue-600/40 rounded-2xl space-y-2.5">
                  <h5 className="text-xs font-black text-blue-300 uppercase tracking-wider flex items-center space-x-2">
                    <Award size={16} className="text-blue-400" />
                    <span>3. 🔑 Key Definitions & Authoritative Principles:</span>
                  </h5>
                  <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                    {activeSummary.keyDefinitions.map((d, dIdx) => (
                      <div key={dIdx} className="bg-[#111a38] p-3 rounded-xl border border-purple-800/40 space-y-1">
                        <span className="text-xs font-black text-amber-300 block">{d.term}</span>
                        <p className="text-xs text-purple-100 leading-relaxed font-normal">{d.definition}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. 📖 Comprehensive Concepts & Step-by-Step Breakdown */}
              <div className="p-4 bg-[#0a1129] rounded-2xl border border-purple-800/50 space-y-2.5">
                <h5 className="text-xs font-black text-purple-300 uppercase tracking-wider flex items-center space-x-2">
                  <Layers size={16} className="text-purple-400" />
                  <span>4. 📖 Comprehensive Mind Map & Core Concept Breakdown:</span>
                </h5>
                <div className="space-y-2 pt-1">
                  {activeSummary.coreConcepts.map((pt, ptIdx) => (
                    <div key={ptIdx} className="bg-[#111b38]/60 p-2.5 rounded-xl border border-purple-800/30 flex items-start space-x-2">
                      <span className="text-purple-400 font-bold text-xs mt-0.5">•</span>
                      <p className="text-xs sm:text-sm text-purple-100 leading-relaxed font-medium">
                        {pt.replace(/^[•\-\*]\s*/, '')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. 📐 Essential Formulas, Equations & Identities (Textbook Typography) */}
              {activeSummary.formulas && activeSummary.formulas.length > 0 && (
                <div className="p-4 bg-gradient-to-r from-[#2b1204] via-[#101833] to-[#2b1204] border-2 border-amber-500/70 rounded-2xl space-y-2.5 shadow-md">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center space-x-2">
                      <Sparkles size={16} className="text-amber-400" />
                      <span>5. 📐 Essential Formulas & Equations (Textbook Math Notation):</span>
                    </h5>
                    <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-600/50">
                      Clean Exponents x², aⁿ
                    </span>
                  </div>
                  <div className="space-y-2 pt-1">
                    {activeSummary.formulas.map((form, fIdx) => (
                      <div key={fIdx} className="bg-[#0d1328] p-2.5 rounded-xl border border-amber-500/30 flex items-center space-x-2">
                        <span className="text-amber-400 font-black text-xs">📐</span>
                        <span className="text-xs sm:text-sm font-black text-amber-200 tracking-wide font-mono">
                          {form.replace(/^[•\-\*]\s*/, '')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. 🎯 Board Exam High-Yield Tips & Scoring Secrets */}
              {activeSummary.examTips && activeSummary.examTips.length > 0 && (
                <div className="p-4 bg-[#0b1125] border border-emerald-600/40 rounded-2xl space-y-2.5">
                  <h5 className="text-xs font-black text-emerald-300 uppercase tracking-wider flex items-center space-x-2">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    <span>6. 🎯 Board Exam High-Yield Tips & Marking Scheme Secrets:</span>
                  </h5>
                  <div className="space-y-2 pt-1">
                    {activeSummary.examTips.map((tip, tIdx) => (
                      <div key={tIdx} className="bg-[#12192f] p-2.5 rounded-xl border border-emerald-800/30 flex items-start space-x-2">
                        <span className="text-emerald-400 font-bold text-xs mt-0.5">✅</span>
                        <p className="text-xs text-emerald-100 leading-relaxed font-medium">
                          {tip.replace(/^[•\-\*]\s*/, '')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. ⚠️ CBSE Examiner Insights: Common Mistakes to Avoid */}
              {activeSummary.commonMistakes && activeSummary.commonMistakes.length > 0 && (
                <div className="p-4 bg-gradient-to-r from-rose-950/90 via-[#260814] to-rose-950/90 border border-rose-500/60 rounded-2xl space-y-2.5 text-xs shadow-md">
                  <h5 className="text-xs font-black text-rose-300 uppercase tracking-wider flex items-center space-x-2">
                    <AlertTriangle size={16} className="text-rose-400" />
                    <span>7. ⚠️ CBSE Board Examiner Insights: Common Mistakes to Avoid:</span>
                  </h5>
                  <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                    {activeSummary.commonMistakes.map((cm, cmIdx) => (
                      <div key={cmIdx} className="bg-[#19040c] p-3 rounded-xl border border-rose-900/70 space-y-1.5">
                        <p className="font-bold text-rose-300 text-[11px] flex items-center space-x-1">
                          <span>❌ Common Student Error:</span>
                        </p>
                        <p className="text-rose-100/90 text-xs leading-relaxed">{cm.mistake}</p>
                        <p className="text-emerald-400 font-bold text-[11px] pt-1">
                          ✅ Verified Examiner Correction: {cm.correction}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. 📝 Solved High-Yield NCERT Concept Questions */}
              {activeSummary.solvedQuestions && activeSummary.solvedQuestions.length > 0 && (
                <div className="p-4 bg-[#0a1127] border border-purple-700/50 rounded-2xl space-y-2.5">
                  <h5 className="text-xs font-black text-purple-300 uppercase tracking-wider flex items-center space-x-2">
                    <GraduationCap size={16} className="text-purple-400" />
                    <span>8. 📝 Solved High-Yield NCERT Concept Questions:</span>
                  </h5>
                  <div className="space-y-2.5 pt-1">
                    {activeSummary.solvedQuestions.map((sq, sqIdx) => (
                      <div key={sqIdx} className="bg-[#111a38] p-3 rounded-xl border border-purple-800/40 space-y-1.5">
                        <p className="font-black text-amber-300 text-xs sm:text-sm">
                          Q{sqIdx + 1}: {sq.question}
                        </p>
                        <p className="text-emerald-300 text-xs leading-relaxed whitespace-pre-line font-medium pl-1">
                          Ans: {sq.solution}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="p-8 text-center text-purple-300 text-xs italic bg-[#0e1733] rounded-2xl border border-purple-800/40">
              👉 Click any chapter above to view its comprehensive revision summary, Did You Know tags & download Illustrated PDF!
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
