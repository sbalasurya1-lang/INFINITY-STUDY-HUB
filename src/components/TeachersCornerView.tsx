import React, { useState, useRef, useEffect } from 'react';
import { FormattedText } from './FormattedText';
import {
  BookOpen,
  Sparkles,
  UserCheck,
  Copy,
  Check,
  Download,
  Printer,
  CheckSquare,
  Square,
  FileText,
  Send,
  HelpCircle,
  Layers,
  GraduationCap,
  Shield,
  RefreshCw,
  Globe,
  Paperclip,
  MessageSquare,
  Bot,
  X,
  FileCheck,
  Clock,
  AlertTriangle,
  Flame,
  Wand2,
  ChevronDown,
  ChevronUp,
  Layout,
  Presentation,
  Gamepad2,
  Users,
  Target,
  Zap,
  Award,
  Lightbulb,
  HelpCircle as QuestionIcon,
  Smile,
  Frown,
  BrainCircuit,
  Maximize2,
  ExternalLink
} from 'lucide-react';
import { CLASS_CHAPTERS_DATA } from '../data/chaptersData';
import { VoiceInputButton } from './VoiceInputButton';
import { MermaidViewer } from './MermaidViewer';
import { useClass } from '../context/ClassContext';
import { showToast } from '../lib/emailUtils';

interface TeachersCornerViewProps {
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

export type TeacherMaterialMode =
  | 'explanation_notes'
  | 'lesson_plan'
  | 'question_paper'
  | '5e_lesson_plan'
  | 'blackboard_layout'
  | 'hots_competency'
  | 'remedial_worksheets';

export const TeachersCornerView: React.FC<TeachersCornerViewProps> = ({ onSaveToNotes }) => {
  const { selectedClass: globalClass } = useClass();
  const TEACHER_CLASSES = [
    'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
    'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
    'Class 11', 'Class 12'
  ];
  const [selectedClass, setSelectedClass] = useState<string>(globalClass || 'Class 10');
  const [selectedSubject, setSelectedSubject] = useState<string>('Science');
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);

  useEffect(() => {
    if (globalClass) {
      setSelectedClass(globalClass);
      const newSubjects = Object.keys(CLASS_CHAPTERS_DATA[globalClass] || {});
      if (newSubjects.length > 0 && !newSubjects.includes(selectedSubject)) {
        setSelectedSubject(newSubjects[0]);
      }
    }
  }, [globalClass]);
  
  // Material Generation Mode
  const [mode, setMode] = useState<TeacherMaterialMode>('5e_lesson_plan');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  
  // Interactive Educator Controls
  const [duration, setDuration] = useState<'30m' | '45m' | '60m'>('45m');
  const [bloomsLevel, setBloomsLevel] = useState<'Foundation' | 'Intermediate' | 'Advanced HOTS'>('Intermediate');
  const [includeMisconceptions, setIncludeMisconceptions] = useState<boolean>(true);
  const [timeCrunchMode, setTimeCrunchMode] = useState<boolean>(false);
  const [language, setLanguage] = useState<string>('English');
  const [crossCurricular, setCrossCurricular] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [teacherContent, setTeacherContent] = useState<string | null>(null);

  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isBoardCopied, setIsBoardCopied] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [syncingCbse, setSyncingCbse] = useState<boolean>(false);
  const [cbseSyncStatus, setCbseSyncStatus] = useState<string | null>(null);
  const [cbseSyncData, setCbseSyncData] = useState<{
    status: string;
    academicYear: string;
    source: string;
    lastChecked: string;
    grounded: boolean;
    changes: Array<{
      id: string;
      title: string;
      date: string;
      classes: string;
      summary: string;
      sourceUrl: string;
      impact: string;
      isRuleChange?: boolean;
      beforeAfter?: string;
    }>;
    rawSummary?: string;
  } | null>(null);
  const [showCbseReportModal, setShowCbseReportModal] = useState<boolean>(false);

  // Collapsible Section View Toggles
  const [expandedSections, setExpandedSections] = useState<{
    outline: boolean;
    boardPlan: boolean;
    hooks: boolean;
    rubrics: boolean;
  }>({
    outline: true,
    boardPlan: true,
    hooks: true,
    rubrics: true,
  });

  // Right Side Navigation Tabs
  // 'chat' | 'generated' | 'classroom_sim' | 'smartboard' | 'gamify'
  const [activeRightTab, setActiveRightTab] = useState<
    'chat' | 'generated' | 'classroom_sim' | 'smartboard' | 'gamify'
  >('generated');

  // --- Right Side Teacher AI Chat State ---
  const [teacherChatMessages, setTeacherChatMessages] = useState<Array<{
    sender: 'user' | 'ai';
    text: string;
    time: string;
    attachmentName?: string;
  }>>([
    {
      sender: 'ai',
      text: `Hello Educator! 🍎 Welcome to your **Dedicated Teacher AI Assistant**. Ask me any teaching questions, request lesson plans, or attach photos of textbooks, handwritten test papers, or worksheets!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [teacherChatInput, setTeacherChatInput] = useState<string>('');
  const [teacherChatAttachment, setTeacherChatAttachment] = useState<{
    mimeType: string;
    data: string;
    name: string;
  } | null>(null);
  const [teacherChatLoading, setTeacherChatLoading] = useState<boolean>(false);
  const teacherFileInputRef = useRef<HTMLInputElement>(null);
  const teacherChatBottomRef = useRef<HTMLDivElement>(null);

  // --- Classroom Simulator State ---
  const [simLoading, setSimLoading] = useState<boolean>(false);
  const [simData, setSimData] = useState<any>(null);
  const [customSimQuestion, setCustomSimQuestion] = useState<string>('');
  const [customSimReply, setCustomSimReply] = useState<string | null>(null);
  const [customSimLoading, setCustomSimLoading] = useState<boolean>(false);

  // --- Smartboard & Presentation Deck State ---
  const [smartboardLoading, setSmartboardLoading] = useState<boolean>(false);
  const [smartboardData, setSmartboardData] = useState<{
    diagramTitle?: string;
    mermaidSyntax?: string;
    presentationDeck?: Array<{
      slideNumber: number;
      title: string;
      visualGuide: string;
      bulletPoints: string[];
      teacherSpeakingNotes: string;
    }>;
  } | null>(null);
  const [deckCopied, setDeckCopied] = useState<boolean>(false);

  // --- Gamification & Activities State ---
  const [gamifyLoading, setGamifyLoading] = useState<boolean>(false);
  const [activityType, setActivityType] = useState<'escape_room' | 'debate' | 'roleplay' | 'buzzer_game'>('escape_room');
  const [gamifyData, setGamifyData] = useState<any>(null);

  const handleTeacherFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      showToast('File size exceeds 8MB. Please select a smaller photo or document.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      setTeacherChatAttachment({
        mimeType: file.type || 'application/octet-stream',
        data: base64Data,
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSendTeacherChat = async (promptOverride?: string) => {
    const msgText = promptOverride || teacherChatInput;
    if (!msgText.trim() && !teacherChatAttachment) return;

    const userMsg = {
      sender: 'user' as const,
      text: msgText || 'Attached document for Teacher AI review',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachmentName: teacherChatAttachment?.name
    };

    setTeacherChatMessages((prev) => [...prev, userMsg]);
    const currentAttachment = teacherChatAttachment;
    setTeacherChatInput('');
    setTeacherChatAttachment(null);
    if (teacherFileInputRef.current) teacherFileInputRef.current.value = '';
    setTeacherChatLoading(true);

    try {
      const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherClass: selectedClass,
          subject: selectedSubject,
          chapters: selectedChapters,
          mode: 'chat',
          promptMessage: msgText,
          attachment: currentAttachment
        }),
      });

      const data = await res.json();
      const replyText = data?.content || data?.reply || data?.text;
      if (replyText) {
        setTeacherChatMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: replyText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        setTeacherChatMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: 'Sorry, I could not process your query right now. Please try again.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.error('Error in Teacher AI Chat:', err);
      setTeacherChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Connection failed. Please check network and try again.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setTeacherChatLoading(false);
      setTimeout(() => {
        teacherChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleSyncCbse = async () => {
    setSyncingCbse(true);
    setCbseSyncStatus(null);
    try {
      const res = await fetch('/api/cbse-sync?force=true');
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data) {
        setCbseSyncData(data);
        const changeCount = Array.isArray(data.changes) ? data.changes.length : 0;
        if (data.status === 'synced') {
          setCbseSyncStatus(`✓ CBSE Live Sync Verified (${data.academicYear || '2026-27'}) • ${changeCount} Board Directives Active`);
        } else if (data.status === 'cached') {
          setCbseSyncStatus(`✓ CBSE Curriculum Cached (${data.academicYear || '2026-27'}) • ${changeCount} Verified Directives`);
        } else {
          setCbseSyncStatus(`⚠️ Offline Cache Active (${data.source || 'Local'}) • ${changeCount} Directives Active`);
        }
      }
    } catch (err: any) {
      console.warn('CBSE syllabus live sync note:', err);
      setCbseSyncStatus('⚠️ Live CBSE Sync Unavailable – Working from verified offline curriculum cache. (Click to retry)');
    } finally {
      setSyncingCbse(false);
    }
  };

  const availableClasses = TEACHER_CLASSES;
  const availableSubjects = Object.keys(CLASS_CHAPTERS_DATA[selectedClass] || CLASS_CHAPTERS_DATA['Class 10'] || {});
  const availableChapters = CLASS_CHAPTERS_DATA[selectedClass]?.[selectedSubject] || [];

  const handleClassChange = (newClass: string) => {
    setSelectedClass(newClass);
    const newSubjects = Object.keys(CLASS_CHAPTERS_DATA[newClass] || {});
    const defaultSubj = newSubjects[0] || 'Science';
    setSelectedSubject(defaultSubj);
    setSelectedChapters([]);
  };

  const handleSubjectChange = (newSubj: string) => {
    setSelectedSubject(newSubj);
    setSelectedChapters([]);
  };

  const toggleChapter = (chapter: string) => {
    if (selectedChapters.includes(chapter)) {
      setSelectedChapters(selectedChapters.filter((c) => c !== chapter));
    } else {
      setSelectedChapters([...selectedChapters, chapter]);
    }
  };

  const selectAllChapters = () => {
    setSelectedChapters([...availableChapters]);
  };

  const deselectAllChapters = () => {
    setSelectedChapters([]);
  };

  // 1. Generate Main Lesson Material
  const handleGenerateTeacherMaterial = async (promptOverride?: string) => {
    setLoading(true);
    setTeacherContent(null);
    setActiveRightTab('generated');

    try {
      const activeChapters = selectedChapters.length > 0 ? selectedChapters : availableChapters.slice(0, 3);
      const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherClass: selectedClass,
          subject: selectedSubject,
          chapters: activeChapters,
          mode,
          duration,
          bloomsLevel,
          includeMisconceptions,
          timeCrunchMode,
          language,
          crossCurricular,
          promptMessage: promptOverride || customPrompt,
        }),
      });

      const data = await res.json();
      if (data && data.content) {
        setTeacherContent(data.content);
      } else {
        showToast('Could not generate teacher guide. Please try again.', 'error');
      }
    } catch (err) {
      console.error('Error in Teachers Corner:', err);
      showToast('Failed to connect to Teacher AI Assistant.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 2. Trigger Classroom Simulation
  const handleRunClassroomSim = async () => {
    setSimLoading(true);
    try {
      const activeChapters = selectedChapters.length > 0 ? selectedChapters : availableChapters.slice(0, 2);
      const res = await fetch('/api/teachers/classroom-sim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherClass: selectedClass,
          subject: selectedSubject,
          chapter: activeChapters.join(', ') || 'Core Topic',
          lessonConcept: customPrompt || 'Core NCERT Concepts & Principles'
        })
      });
      const data = await res.json();
      setSimData(data);
    } catch (err) {
      console.error('Error in classroom sim:', err);
      showToast('Failed to run classroom simulator.', 'error');
    } finally {
      setSimLoading(false);
    }
  };

  // 2b. Test Custom Student Dilemma
  const handleTestCustomDilemma = async () => {
    if (!customSimQuestion.trim()) return;
    setCustomSimLoading(true);
    try {
      const res = await fetch('/api/teachers/classroom-sim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherClass: selectedClass,
          subject: selectedSubject,
          chapter: selectedChapters.join(', ') || 'Selected Chapter',
          customQuestion: customSimQuestion
        })
      });
      const data = await res.json();
      if (data && data.studentPersonas?.[0]?.suggestedTeacherResponse) {
        setCustomSimReply(data.studentPersonas[0].suggestedTeacherResponse);
      } else if (data && data.summary) {
        setCustomSimReply(data.summary);
      } else {
        setCustomSimReply('Pedagogical Advice: Acknowledge the student curiosity, re-anchor with an everyday physical analogy, and invite the class to verify with a quick 30-second think-pair-share.');
      }
    } catch {
      setCustomSimReply('Pedagogical Advice: Validate the student\'s thought process, break the concept into smaller prerequisites, and check for understanding before moving forward.');
    } finally {
      setCustomSimLoading(false);
    }
  };

  // 3. Trigger Smartboard & Slides Generator
  const handleGenerateSmartboard = async () => {
    setSmartboardLoading(true);
    try {
      const activeChapters = selectedChapters.length > 0 ? selectedChapters : availableChapters.slice(0, 2);
      const res = await fetch('/api/teachers/smartboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherClass: selectedClass,
          subject: selectedSubject,
          chapter: activeChapters.join(', ') || 'Core Unit',
          customConcept: customPrompt
        })
      });
      const data = await res.json();
      setSmartboardData(data);
    } catch (err) {
      console.error('Error in smartboard generator:', err);
      showToast('Failed to generate smartboard & deck.', 'error');
    } finally {
      setSmartboardLoading(false);
    }
  };

  // 4. Trigger Gamification & Activities
  const handleGenerateGamify = async () => {
    setGamifyLoading(true);
    try {
      const activeChapters = selectedChapters.length > 0 ? selectedChapters : availableChapters.slice(0, 2);
      const res = await fetch('/api/teachers/gamify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherClass: selectedClass,
          subject: selectedSubject,
          chapter: activeChapters.join(', ') || 'Core Unit',
          activityType
        })
      });
      const data = await res.json();
      setGamifyData(data);
    } catch (err) {
      console.error('Error generating gamified activity:', err);
      showToast('Failed to generate gamification module.', 'error');
    } finally {
      setGamifyLoading(false);
    }
  };

  const handleCopy = () => {
    if (!teacherContent) return;
    const textWithWatermark = `==========================================================\n` +
      `   INFINITY STUDY AI • EMPOWERING EDUCATORS • 100% FREE AI   \n` +
      `==========================================================\n\n` +
      teacherContent +
      `\n\n==========================================================\n` +
      `Infinity Study AI • Empowering Educators • 100% Free AI Companion ♾️\n` +
      `==========================================================\n`;

    navigator.clipboard.writeText(textWithWatermark);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Extract Clean Blackboard Notes & Diagrams
  const handleCopyBlackboardNotes = () => {
    if (!teacherContent) return;
    // Look for blackboard layout or ASCII diagrams
    const boardLines: string[] = [];
    const lines = teacherContent.split('\n');
    let insideBoardSection = false;

    for (const line of lines) {
      if (/blackboard|chalkboard|board layout|ascii diagram|key formulas/i.test(line)) {
        insideBoardSection = true;
      }
      if (insideBoardSection) {
        boardLines.push(line);
      }
    }

    const boardText = boardLines.length > 5
      ? boardLines.join('\n')
      : `=== BLACKBOARD WORK & TEACHER BOARD PLAN ===\nClass: ${selectedClass} | Subject: ${selectedSubject}\n\n${teacherContent}`;

    navigator.clipboard.writeText(boardText);
    setIsBoardCopied(true);
    setTimeout(() => setIsBoardCopied(false), 2000);
  };

  const handleCopySlideDeck = () => {
    if (!smartboardData?.presentationDeck) return;
    let deckText = `PRESENTATION SLIDE DECK PROMPT & SPEAKER NOTES\n` +
      `Class: ${selectedClass} | Subject: ${selectedSubject}\n\n`;

    smartboardData.presentationDeck.forEach((s) => {
      deckText += `--- SLIDE ${s.slideNumber}: ${s.title} ---\n`;
      deckText += `Visual Layout: ${s.visualGuide}\n`;
      deckText += `Bullet Points:\n${s.bulletPoints.map((b) => `• ${b}`).join('\n')}\n`;
      deckText += `Teacher Speaker Notes:\n${s.teacherSpeakingNotes}\n\n`;
    });

    navigator.clipboard.writeText(deckText);
    setDeckCopied(true);
    setTimeout(() => setDeckCopied(false), 2000);
  };

  const handleSaveNote = () => {
    if (!teacherContent || !onSaveToNotes) return;
    const title = `Teacher Guide: ${selectedSubject} (${selectedClass})`;
    const content = `> 🛡️ **Infinity Study AI Watermark:** Empowering Educators • 100% Free AI Companion ♾️\n\n` + teacherContent;

    onSaveToNotes(title, content, selectedSubject, selectedClass);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleDownload = async () => {
    if (!teacherContent) return;

    try {
      const { markdownPdf } = await import('../lib/pdfKit');
      await markdownPdf({
        title: `${selectedSubject}: Teacher Guide`,
        subtitle: `${selectedClass} lesson plan and worksheet (${duration})`,
        kicker: 'Educator Guide',
        meta: [`${selectedClass} · ${selectedSubject}`, `${duration} lesson`],
        markdown: teacherContent,
        fileName: `Teacher Guide ${selectedClass} ${selectedSubject}`,
      });
    } catch (pdfErr) {
      console.error('PDF Generation error, falling back to text file:', pdfErr);
      const fullText = `INFINITY STUDY AI - DEDICATED TEACHER AI GUIDE\nCLASS: ${selectedClass} | SUBJECT: ${selectedSubject}\n\n${teacherContent}`;
      const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Infinity_Study_Teacher_Guide_${selectedClass.replace(/\s+/g, '_')}_${selectedSubject}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-white animate-in fade-in duration-300">
      {/* Top Banner with Infinity Study AI Watermark */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#0f1731] via-[#152045] to-[#0c142c] border border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-2 right-4 text-[10px] sm:text-xs font-black uppercase tracking-widest text-purple-400/20 select-none pointer-events-none">
          Infinity Study AI • Empowering Educators • 100% Free AI Companion ♾️
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center flex-wrap gap-2">
              <span className="bg-purple-900/80 text-purple-300 text-xs font-extrabold px-3 py-1 rounded-full border border-purple-500/30 flex items-center space-x-1.5 shadow">
                <UserCheck size={14} className="text-purple-400" />
                <span>Teachers Corner & Educator AI Hub</span>
              </span>
              <span className="bg-amber-500/20 text-amber-300 text-xs font-extrabold px-3 py-1 rounded-full border border-amber-500/30">
                Class 8 to 12 CBSE Syllabus
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-500/30 flex items-center space-x-1">
                <Sparkles size={12} />
                <span>5E Model + HOTS + Smartboard Active</span>
              </span>
              <button
                type="button"
                onClick={handleSyncCbse}
                disabled={syncingCbse}
                className="bg-indigo-900/80 hover:bg-indigo-800 text-indigo-200 border border-indigo-500/40 text-[11px] font-bold px-2.5 py-1 rounded-full transition flex items-center space-x-1 shadow cursor-pointer disabled:opacity-50"
                title="Verify live CBSE Academic Website chapter changes"
              >
                <RefreshCw size={12} className={`text-indigo-400 ${syncingCbse ? 'animate-spin' : ''}`} />
                <span>{syncingCbse ? 'Syncing CBSE...' : 'Sync CBSE Website'}</span>
              </button>
            </div>

            {cbseSyncStatus && (
              <div className="p-3 bg-emerald-950/70 border border-emerald-500/40 rounded-xl text-xs font-semibold text-emerald-200 flex flex-wrap items-center justify-between gap-2 animate-in fade-in">
                <div className="flex items-center space-x-2">
                  <Globe size={15} className="text-emerald-400 shrink-0" />
                  <span>{cbseSyncStatus}</span>
                </div>
                {cbseSyncData && (
                  <button
                    type="button"
                    onClick={() => setShowCbseReportModal(true)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-[11px] font-bold transition shadow cursor-pointer"
                  >
                    View Official Directives ({cbseSyncData.changes?.length || 0})
                  </button>
                )}
              </div>
            )}

            {/* CBSE Full Sync Report Modal */}
            {showCbseReportModal && cbseSyncData && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto text-left">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Academic Session {cbseSyncData.academicYear}
                        </span>
                        <span className="text-xs text-slate-400">Source: {cbseSyncData.source}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white mt-1">
                        CBSE Official Curriculum Directives & Rule Status
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCbseReportModal(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>

                  {cbseSyncData.rawSummary && (
                    <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-xl text-xs text-indigo-200 leading-relaxed">
                      {cbseSyncData.rawSummary}
                    </div>
                  )}

                  <div className="space-y-3">
                    {cbseSyncData.changes && cbseSyncData.changes.map((change, idx) => (
                      <div
                        key={change.id || idx}
                        className={`p-4 rounded-xl border text-xs space-y-2 ${
                          change.isRuleChange
                            ? 'bg-amber-950/20 border-amber-500/40'
                            : 'bg-slate-800/60 border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                            {change.isRuleChange && <span className="text-amber-400">⚡</span>}
                            {change.title}
                          </h4>
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                            {change.classes}
                          </span>
                        </div>

                        <p className="text-slate-300 leading-relaxed">{change.summary}</p>

                        {change.beforeAfter && (
                          <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-[11px] text-amber-200">
                            <strong>Policy Comparison:</strong> {change.beforeAfter}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-700/50 flex-wrap">
                          <span className="text-slate-400 text-[11px]">Impact: {change.impact}</span>
                          {change.sourceUrl && (
                            <a
                              href={change.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                            >
                              <span>Official Notice</span>
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowCbseReportModal(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white"
                    >
                      Close Report
                    </button>
                  </div>
                </div>
              </div>
            )}

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Teachers Corner <span className="text-purple-400">&</span> Educator AI Hub
            </h1>

            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              Empower your classroom with 5E model lesson plans, chalkboard diagrams, Bloom's HOTS question banks, AI classroom simulations, interactive smartboard mind maps, and instant student worksheets!
            </p>
          </div>

          {/* Watermark Badge Card */}
          <div className="bg-[#101936] border border-purple-500/40 rounded-2xl p-4 shadow-xl shrink-0 text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start space-x-2">
              <Shield size={16} className="text-purple-400" />
              <span className="text-xs font-extrabold text-white">Official Infinity Study AI Watermark</span>
            </div>
            <p className="text-[11px] text-purple-300 font-medium">
              Every lesson plan, worksheet & board layout is stamped with the educator badge for clean printing.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Controls (5 Cols) & Right Dynamic Hub (7 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============================================================== */}
        {/* LEFT COLUMN: Syllabus, Modes & Educator Controls (5 Cols)      */}
        {/* ============================================================== */}
        <div className="lg:col-span-5 space-y-6">
          {/* Class & Subject Selector Card */}
          <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-5 space-y-4 shadow-xl">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center space-x-2 border-b border-purple-900/50 pb-2.5">
              <GraduationCap size={16} className="text-purple-400" />
              <span>1. Select Class & Subject Syllabus</span>
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1">Target Class:</label>
                <select
                  value={selectedClass}
                  onChange={(e) => handleClassChange(e.target.value)}
                  className="w-full bg-[#091025] border border-purple-500/40 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-purple-400"
                >
                  {availableClasses.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1">Subject:</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full bg-[#091025] border border-purple-500/40 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-purple-400"
                >
                  {availableSubjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chapters Checkboxes */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-300 flex items-center space-x-1">
                  <Layers size={14} className="text-purple-400" />
                  <span>Chapters ({selectedChapters.length} selected):</span>
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={selectAllChapters}
                    className="text-[10px] text-purple-300 hover:text-white underline font-semibold"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={deselectAllChapters}
                    className="text-[10px] text-purple-400 hover:text-white underline font-semibold"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="max-h-48 overflow-y-auto custom-scrollbar p-2 bg-[#091025] border border-purple-900/50 rounded-xl space-y-1.5">
                {availableChapters.map((chap) => {
                  const isChecked = selectedChapters.includes(chap);
                  return (
                    <button
                      key={chap}
                      type="button"
                      onClick={() => toggleChapter(chap)}
                      className={`w-full text-left p-2 rounded-lg text-xs font-medium transition flex items-start space-x-2 ${
                        isChecked
                          ? 'bg-purple-700/50 border border-purple-500/60 text-white'
                          : 'hover:bg-purple-900/30 text-purple-200/80 border border-transparent'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0 text-purple-400">
                        {isChecked ? <CheckSquare size={14} /> : <Square size={14} />}
                      </span>
                      <span className="leading-tight">{chap}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Material Type Selector Card */}
          <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-5 space-y-4 shadow-xl">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center space-x-2 border-b border-purple-900/50 pb-2.5">
              <Sparkles size={16} className="text-purple-400" />
              <span>2. Choose Educator Material Type</span>
            </h2>

            <div className="grid grid-cols-1 gap-2">
              {/* 5E Model Lesson Plan */}
              <button
                type="button"
                onClick={() => setMode('5e_lesson_plan')}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition flex items-start space-x-3 ${
                  mode === '5e_lesson_plan'
                    ? 'bg-gradient-to-r from-purple-700 to-indigo-700 border-amber-400 text-white shadow-lg ring-1 ring-amber-400/50'
                    : 'bg-[#091025] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                }`}
              >
                <span className="p-2 rounded-lg bg-amber-500/20 text-amber-300 shrink-0">
                  <Flame size={16} />
                </span>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-extrabold text-xs">5E Model Lesson Plan</span>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-black">NEW</span>
                  </div>
                  <span className="text-[10px] font-normal opacity-90 block mt-0.5">
                    Engage, Explore, Explain, Elaborate & Evaluate with exact classroom time breakdowns
                  </span>
                </div>
              </button>

              {/* Blackboard Layout & Visual Diagrams */}
              <button
                type="button"
                onClick={() => setMode('blackboard_layout')}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition flex items-start space-x-3 ${
                  mode === 'blackboard_layout'
                    ? 'bg-gradient-to-r from-purple-700 to-indigo-700 border-amber-400 text-white shadow-lg ring-1 ring-amber-400/50'
                    : 'bg-[#091025] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                }`}
              >
                <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300 shrink-0">
                  <Layout size={16} />
                </span>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-extrabold text-xs">Blackboard Layout & Visual Diagrams</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-black">POPULAR</span>
                  </div>
                  <span className="text-[10px] font-normal opacity-90 block mt-0.5">
                    Chalkboard-ready ASCII diagrams, 3-panel split board plan, mind maps & key formulas
                  </span>
                </div>
              </button>

              {/* HOTS & Competency Question Bank */}
              <button
                type="button"
                onClick={() => setMode('hots_competency')}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition flex items-start space-x-3 ${
                  mode === 'hots_competency'
                    ? 'bg-gradient-to-r from-purple-700 to-indigo-700 border-amber-400 text-white shadow-lg ring-1 ring-amber-400/50'
                    : 'bg-[#091025] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                }`}
              >
                <span className="p-2 rounded-lg bg-pink-500/20 text-pink-300 shrink-0">
                  <Target size={16} />
                </span>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-extrabold text-xs">HOTS & Competency Question Bank</span>
                    <span className="text-[10px] bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded font-black">CBSE</span>
                  </div>
                  <span className="text-[10px] font-normal opacity-90 block mt-0.5">
                    Assertion-Reasoning, Case-Based studies & step-by-step CBSE marking schemes
                  </span>
                </div>
              </button>

              {/* Remedial & Extension Worksheets */}
              <button
                type="button"
                onClick={() => setMode('remedial_worksheets')}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition flex items-start space-x-3 ${
                  mode === 'remedial_worksheets'
                    ? 'bg-gradient-to-r from-purple-700 to-indigo-700 border-amber-400 text-white shadow-lg ring-1 ring-amber-400/50'
                    : 'bg-[#091025] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                }`}
              >
                <span className="p-2 rounded-lg bg-cyan-500/20 text-cyan-300 shrink-0">
                  <FileCheck size={16} />
                </span>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-extrabold text-xs">Remedial & Extension Worksheets</span>
                    <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded font-black">2-TIER</span>
                  </div>
                  <span className="text-[10px] font-normal opacity-90 block mt-0.5">
                    Tier 1 Remedial with scaffolded hints + Tier 2 Advanced extension challenges
                  </span>
                </div>
              </button>

              {/* Standard Explanation Notes */}
              <button
                type="button"
                onClick={() => setMode('explanation_notes')}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition flex items-start space-x-3 ${
                  mode === 'explanation_notes'
                    ? 'bg-gradient-to-r from-purple-700 to-indigo-700 border-amber-400 text-white shadow-lg'
                    : 'bg-[#091025] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                }`}
              >
                <span className="p-2 rounded-lg bg-purple-500/20 text-purple-300 shrink-0">
                  <BookOpen size={16} />
                </span>
                <div>
                  <span className="block font-extrabold text-xs">Classroom Explanation Notes</span>
                  <span className="text-[10px] font-normal opacity-90">Detailed notes to explain in front of students + dialogue prompts</span>
                </div>
              </button>

              {/* 45-Minute Lesson Plan */}
              <button
                type="button"
                onClick={() => setMode('lesson_plan')}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition flex items-start space-x-3 ${
                  mode === 'lesson_plan'
                    ? 'bg-gradient-to-r from-purple-700 to-indigo-700 border-amber-400 text-white shadow-lg'
                    : 'bg-[#091025] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                }`}
              >
                <span className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300 shrink-0">
                  <FileText size={16} />
                </span>
                <div>
                  <span className="block font-extrabold text-xs">Timed CBSE Lesson Plan</span>
                  <span className="text-[10px] font-normal opacity-90">Timed lecture phases, bell-work, check for understanding</span>
                </div>
              </button>
            </div>
          </div>

          {/* Interactive Educator Controls Card */}
          <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-5 space-y-4 shadow-xl">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center space-x-2 border-b border-purple-900/50 pb-2.5">
              <Zap size={16} className="text-amber-400" />
              <span>3. Interactive Pedagogical Controls</span>
            </h2>

            {/* Duration Selector */}
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1.5 flex items-center justify-between">
                <span className="flex items-center space-x-1">
                  <Clock size={13} className="text-indigo-400" />
                  <span>Class Duration:</span>
                </span>
                <span className="text-[11px] text-amber-300 font-bold">{duration}</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['30m', '45m', '60m'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`py-1.5 rounded-xl text-xs font-extrabold border transition ${
                      duration === d
                        ? 'bg-indigo-600 border-amber-400 text-white shadow'
                        : 'bg-[#091025] border-purple-800/40 text-purple-300 hover:bg-purple-900/50'
                    }`}
                  >
                    {d} Lesson
                  </button>
                ))}
              </div>
            </div>

            {/* Bloom's Taxonomy Level */}
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1.5 flex items-center justify-between">
                <span className="flex items-center space-x-1">
                  <BrainCircuit size={13} className="text-pink-400" />
                  <span>Bloom's Taxonomy Level:</span>
                </span>
                <span className="text-[11px] text-pink-300 font-bold">{bloomsLevel}</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Foundation', 'Intermediate', 'Advanced HOTS'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setBloomsLevel(lvl)}
                    className={`py-1.5 px-1 rounded-xl text-[11px] font-bold border transition text-center ${
                      bloomsLevel === lvl
                        ? 'bg-pink-600/80 border-pink-400 text-white shadow'
                        : 'bg-[#091025] border-purple-800/40 text-purple-300 hover:bg-purple-900/50'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Misconceptions & Traps Toggle */}
            <div className="flex items-center justify-between p-2.5 bg-[#091025] border border-purple-800/40 rounded-xl">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-purple-200 flex items-center space-x-1.5">
                  <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                  <span>Student Misconceptions & Traps</span>
                </span>
                <p className="text-[10px] text-purple-400">Highlight common intuitive errors & remediation hints</p>
              </div>
              <input
                type="checkbox"
                checked={includeMisconceptions}
                onChange={(e) => setIncludeMisconceptions(e.target.checked)}
                className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
              />
            </div>

            {/* Time-Crunch Emergency Toggle */}
            <div className="flex items-center justify-between p-2.5 bg-[#091025] border border-purple-800/40 rounded-xl">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-purple-200 flex items-center space-x-1.5">
                  <Clock size={14} className="text-cyan-400 shrink-0" />
                  <span>Time-Crunch Mode (20-Min Core)</span>
                </span>
                <p className="text-[10px] text-purple-400">Condense plan for substitute periods or rapid catch-up</p>
              </div>
              <input
                type="checkbox"
                checked={timeCrunchMode}
                onChange={(e) => setTimeCrunchMode(e.target.checked)}
                className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
              />
            </div>

            {/* Language & Cross-Curricular Options */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-purple-300 mb-1">Language Support:</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-[#091025] border border-purple-800/40 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi (हिन्दी)</option>
                  <option value="Tamil">Tamil (தமிழ்)</option>
                  <option value="Telugu">Telugu (తెలుగు)</option>
                  <option value="Malayalam">Malayalam (മലയാളം)</option>
                  <option value="Marathi">Marathi (मराठी)</option>
                  <option value="Bengali">Bengali (বাংলা)</option>
                  <option value="Gujarati">Gujarati (ગુજરાતી)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-purple-300 mb-1">Cross-Curricular:</label>
                <button
                  type="button"
                  onClick={() => setCrossCurricular(!crossCurricular)}
                  className={`w-full py-1.5 px-2 rounded-xl text-xs font-bold border transition flex items-center justify-center space-x-1 ${
                    crossCurricular
                      ? 'bg-emerald-600/80 border-emerald-400 text-white'
                      : 'bg-[#091025] border-purple-800/40 text-purple-300'
                  }`}
                >
                  <span>{crossCurricular ? '✓ Enabled' : 'Disabled'}</span>
                </button>
              </div>
            </div>

            {/* Custom Instruction Box */}
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                Custom Teacher Instructions (Optional):
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. Include 2 everyday analogies, a 3-minute hands-on demonstration, and 3 case-based board questions."
                rows={2}
                className="w-full bg-[#091025] border border-purple-500/40 rounded-xl p-3 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-purple-400"
              />
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={() => handleGenerateTeacherMaterial()}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-xl transition flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-95"
            >
              <Sparkles size={16} />
              <span>{loading ? 'Generating Educator Master Guide...' : 'Generate Teacher Guide & Material'}</span>
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: Interactive Hub Tabs (7 Cols)                    */}
        {/* ============================================================== */}
        <div className="lg:col-span-7 space-y-4">
          {/* Tab Selection Bar with All 5 Educator Modes */}
          <div className="bg-[#0f1731] border border-purple-900/50 p-2 rounded-2xl flex flex-wrap gap-1.5 shadow-lg">
            {/* Tab 1: Generated Lesson Material */}
            <button
              type="button"
              onClick={() => setActiveRightTab('generated')}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 ${
                activeRightTab === 'generated'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'bg-[#091025] text-purple-300 hover:text-white hover:bg-purple-900/40 border border-purple-900/40'
              }`}
            >
              <FileText size={14} />
              <span>📄 Lesson Material</span>
              {teacherContent && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
            </button>

            {/* Tab 2: AI Classroom Simulator */}
            <button
              type="button"
              onClick={() => {
                setActiveRightTab('classroom_sim');
                if (!simData && !simLoading) handleRunClassroomSim();
              }}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 ${
                activeRightTab === 'classroom_sim'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'bg-[#091025] text-purple-300 hover:text-white hover:bg-purple-900/40 border border-purple-900/40'
              }`}
            >
              <Users size={14} className="text-amber-400" />
              <span>🎓 Classroom Simulator</span>
            </button>

            {/* Tab 3: Smartboard & Presentation */}
            <button
              type="button"
              onClick={() => {
                setActiveRightTab('smartboard');
                if (!smartboardData && !smartboardLoading) handleGenerateSmartboard();
              }}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 ${
                activeRightTab === 'smartboard'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'bg-[#091025] text-purple-300 hover:text-white hover:bg-purple-900/40 border border-purple-900/40'
              }`}
            >
              <Presentation size={14} className="text-emerald-400" />
              <span>🪄 Smartboard & Slides</span>
            </button>

            {/* Tab 4: Gamification & Escape Rooms */}
            <button
              type="button"
              onClick={() => {
                setActiveRightTab('gamify');
                if (!gamifyData && !gamifyLoading) handleGenerateGamify();
              }}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 ${
                activeRightTab === 'gamify'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'bg-[#091025] text-purple-300 hover:text-white hover:bg-purple-900/40 border border-purple-900/40'
              }`}
            >
              <Gamepad2 size={14} className="text-pink-400" />
              <span>🎲 Activities & Games</span>
            </button>

            {/* Tab 5: Dedicated Teacher AI Chat */}
            <button
              type="button"
              onClick={() => setActiveRightTab('chat')}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 ${
                activeRightTab === 'chat'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'bg-[#091025] text-purple-300 hover:text-white hover:bg-purple-900/40 border border-purple-900/40'
              }`}
            >
              <MessageSquare size={14} />
              <span>💬 Teacher AI Chat</span>
            </button>
          </div>

          {/* ------------------------------------------------------------- */}
          {/* TAB 1: GENERATED LESSON MATERIAL OUTPUT                        */}
          {/* ------------------------------------------------------------- */}
          {activeRightTab === 'generated' && (
            <>
              {loading && (
                <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-12 text-center space-y-4 shadow-xl">
                  <div className="w-12 h-12 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <h3 className="text-lg font-bold text-white">Teacher AI Assistant is Crafting Educator Guide...</h3>
                  <p className="text-xs text-purple-300 max-w-md mx-auto">
                    Structuring 5E phases, blackboard ASCII layout, Bloom's HOTS questions, common student misconceptions, and stamping the official Infinity Study AI watermark!
                  </p>
                </div>
              )}

              {!loading && !teacherContent && (
                <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-10 text-center space-y-4 shadow-xl flex flex-col items-center justify-center min-h-[420px]">
                  <div className="w-16 h-16 rounded-2xl bg-purple-900/40 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2">
                    <UserCheck size={32} />
                  </div>
                  <h3 className="text-xl font-extrabold text-white">Ready to Assist Educators</h3>
                  <p className="text-xs text-purple-300 max-w-md leading-relaxed">
                    Select your Class ({selectedClass}), Subject ({selectedSubject}), and desired material type on the left, then click <span className="font-bold text-white">"Generate Teacher Guide & Material"</span> to produce full 5E lesson plans, board work, and worksheets.
                  </p>
                </div>
              )}

              {!loading && teacherContent && (
                <div className="bg-[#0f1731] border border-purple-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                  {/* Output Header */}
                  <div className="bg-gradient-to-r from-purple-950 via-[#131e43] to-indigo-950 p-4 sm:p-5 border-b border-purple-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center flex-wrap gap-1.5 mb-1">
                        <span className="text-[10px] font-extrabold uppercase bg-purple-900/80 text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-500/30">
                          {selectedSubject} ({selectedClass})
                        </span>
                        <span className="text-[10px] font-bold uppercase bg-amber-950/80 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                          {duration} Duration
                        </span>
                        <span className="text-[10px] font-bold uppercase bg-pink-950/80 text-pink-300 px-2.5 py-0.5 rounded-full border border-pink-500/30">
                          {bloomsLevel}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-white">
                        Classroom Educator Guide & Formatted Material
                      </h3>
                    </div>

                    {/* Quick Export Controls */}
                    <div className="flex items-center flex-wrap gap-2 shrink-0">
                      {/* Copy Clean Blackboard Notes Button */}
                      <button
                        type="button"
                        onClick={handleCopyBlackboardNotes}
                        className="text-xs bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border border-emerald-500/40 px-3 py-1.5 rounded-xl transition font-bold flex items-center space-x-1"
                        title="Copy chalkboard layout & diagrams"
                      >
                        <Layout size={13} />
                        <span>{isBoardCopied ? 'Board Copied!' : 'Copy Blackboard'}</span>
                      </button>

                      {onSaveToNotes && (
                        <button
                          type="button"
                          onClick={handleSaveNote}
                          className="text-xs bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-500/40 px-3 py-1.5 rounded-xl transition font-medium flex items-center space-x-1"
                        >
                          <BookOpen size={13} />
                          <span>{savedSuccess ? 'Saved!' : 'Save'}</span>
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="text-xs bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-500/40 px-3 py-1.5 rounded-xl transition font-medium flex items-center space-x-1"
                      >
                        {isCopied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        <span>{isCopied ? 'Copied!' : 'Copy Full'}</span>
                      </button>

                      {/* Download Formatted Worksheet / Test PDF */}
                      <button
                        type="button"
                        onClick={handleDownload}
                        className="text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold px-3.5 py-1.5 rounded-xl shadow transition flex items-center space-x-1"
                      >
                        <Download size={13} />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>

                  {/* Magic Wand Quick Transformation Toolbar */}
                  <div className="bg-[#091025] border-b border-purple-800/40 px-4 py-2 flex items-center flex-wrap gap-1.5">
                    <span className="text-[11px] font-extrabold text-amber-300 flex items-center space-x-1 mr-2">
                      <Wand2 size={13} />
                      <span>Magic Wand Actions:</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleGenerateTeacherMaterial('Transform the core explanation into a simple 5-step intuitive analogy with everyday real-world examples.')}
                      className="px-2.5 py-1 bg-purple-900/40 hover:bg-purple-900 border border-purple-700/50 rounded-lg text-[11px] text-purple-200 font-bold transition flex items-center space-x-1"
                    >
                      <span>🪄 Simplify Explanation</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenerateTeacherMaterial('Narrate the core scientific discovery or historical event as an exciting mystery story to hook students immediately.')}
                      className="px-2.5 py-1 bg-purple-900/40 hover:bg-purple-900 border border-purple-700/50 rounded-lg text-[11px] text-purple-200 font-bold transition flex items-center space-x-1"
                    >
                      <span>📖 Turn into Story</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenerateTeacherMaterial('Include 3 fast-paced interactive classroom games and fun student challenge questions.')}
                      className="px-2.5 py-1 bg-purple-900/40 hover:bg-purple-900 border border-purple-700/50 rounded-lg text-[11px] text-purple-200 font-bold transition flex items-center space-x-1"
                    >
                      <span>⚡ Make Engaging</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenerateTeacherMaterial('Emergency time-crunch: give me a bullet-fast 10-minute condensed version focusing purely on high-frequency board exam questions.')}
                      className="px-2.5 py-1 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-700/50 rounded-lg text-[11px] text-cyan-200 font-bold transition flex items-center space-x-1"
                    >
                      <span>⏱️ 10-Min Catch-Up</span>
                    </button>
                  </div>

                  {/* Section View Filters / Collapsible Toggles */}
                  <div className="bg-[#0a122a] border-b border-purple-800/40 px-4 py-2 flex items-center flex-wrap gap-2 text-xs">
                    <span className="text-[11px] text-purple-300 font-bold">Section Filters:</span>
                    <button
                      type="button"
                      onClick={() => setExpandedSections((s) => ({ ...s, outline: !s.outline }))}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                        expandedSections.outline ? 'bg-purple-700 border-purple-400 text-white' : 'bg-transparent border-purple-800 text-purple-400'
                      }`}
                    >
                      Lecture Outline
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedSections((s) => ({ ...s, boardPlan: !s.boardPlan }))}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                        expandedSections.boardPlan ? 'bg-purple-700 border-purple-400 text-white' : 'bg-transparent border-purple-800 text-purple-400'
                      }`}
                    >
                      Board Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedSections((s) => ({ ...s, hooks: !s.hooks }))}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                        expandedSections.hooks ? 'bg-purple-700 border-purple-400 text-white' : 'bg-transparent border-purple-800 text-purple-400'
                      }`}
                    >
                      Dialogue Hooks
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedSections((s) => ({ ...s, rubrics: !s.rubrics }))}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                        expandedSections.rubrics ? 'bg-purple-700 border-purple-400 text-white' : 'bg-transparent border-purple-800 text-purple-400'
                      }`}
                    >
                      Answer Key & Rubrics
                    </button>
                  </div>

                  {/* Watermark Top Banner */}
                  <div className="bg-purple-950/90 border-b border-purple-800/40 px-4 py-2 text-center text-xs font-extrabold tracking-widest text-purple-300 uppercase flex items-center justify-center space-x-2">
                    <Shield size={14} className="text-purple-400" />
                    <span>Infinity Study AI • Empowering Educators • 100% Free AI Teaching Companion ♾️</span>
                  </div>

                  {/* Formatted Guide Body */}
                  <div className="p-5 sm:p-7 overflow-y-auto max-h-[600px] custom-scrollbar space-y-4 text-purple-100 text-xs sm:text-sm leading-relaxed">
                    <FormattedText content={teacherContent} />
                  </div>

                  {/* Watermark Footer Banner */}
                  <div className="bg-purple-950/90 border-t border-purple-800/40 px-4 py-3 text-center text-xs font-extrabold text-purple-300 flex items-center justify-between">
                    <span>Infinity Study AI • 100% Free AI Companion ♾️</span>
                    <span>CBSE Class 8 to Class 12 Syllabus</span>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ------------------------------------------------------------- */}
          {/* TAB 2: AI CLASSROOM SIMULATOR ("Test Run Lesson")             */}
          {/* ------------------------------------------------------------- */}
          {activeRightTab === 'classroom_sim' && (
            <div className="bg-[#0f1731] border border-purple-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col space-y-4 p-5">
              <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                    <Users size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">AI Classroom Simulator</h3>
                    <p className="text-[11px] text-purple-300">
                      Test run this lesson before facing actual students in Class {selectedClass}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRunClassroomSim}
                  disabled={simLoading}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <RefreshCw size={13} className={simLoading ? 'animate-spin' : ''} />
                  <span>{simLoading ? 'Simulating...' : 'Re-Run Simulation'}</span>
                </button>
              </div>

              {simLoading && (
                <div className="p-8 text-center space-y-3 bg-[#091025] rounded-2xl border border-purple-800/40">
                  <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-bold text-white">Simulating Classroom Dynamics with Student Personas...</p>
                </div>
              )}

              {!simLoading && simData && (
                <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                  {/* Student Personas Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {simData.studentPersonas?.map((p: any, idx: number) => {
                      const isAarav = p.name.includes('Aarav') || idx === 0;
                      const isRohan = p.name.includes('Rohan') || idx === 1;
                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                            isAarav
                              ? 'bg-purple-950/60 border-purple-500/40'
                              : isRohan
                              ? 'bg-amber-950/40 border-amber-500/40'
                              : 'bg-cyan-950/40 border-cyan-500/40'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-white flex items-center space-x-1">
                                {isAarav ? '🚀' : isRohan ? '😴' : '🤔'}
                                <span>{p.name}</span>
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/40 text-purple-200">
                                {p.persona}
                              </span>
                            </div>
                            <p className="text-[11px] text-purple-300/90 italic">
                              "{p.predictedQuestion}"
                            </p>
                          </div>

                          <div className="p-2.5 bg-black/40 rounded-xl space-y-1 border border-white/5">
                            <span className="text-[10px] font-extrabold text-emerald-400 uppercase flex items-center space-x-1">
                              <Check size={11} />
                              <span>Empathetic Teacher Response:</span>
                            </span>
                            <p className="text-[11px] text-purple-100 font-medium">
                              {p.suggestedTeacherResponse}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Hotseat Dilemma Tester */}
                  <div className="p-4 bg-[#091025] border border-purple-800/40 rounded-2xl space-y-3">
                    <h4 className="text-xs font-extrabold text-amber-300 flex items-center space-x-1.5">
                      <QuestionIcon size={14} />
                      <span>Test Custom Student Dilemma or Disruption</span>
                    </h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customSimQuestion}
                        onChange={(e) => setCustomSimQuestion(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleTestCustomDilemma()}
                        placeholder="e.g. 'Sir, what if a student says this concept has no real life use?'"
                        className="flex-1 bg-[#0f1731] border border-purple-700/50 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/50 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleTestCustomDilemma}
                        disabled={customSimLoading || !customSimQuestion.trim()}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition disabled:opacity-50"
                      >
                        {customSimLoading ? 'Analyzing...' : 'Test Response'}
                      </button>
                    </div>

                    {customSimReply && (
                      <div className="p-3 bg-indigo-950/60 border border-indigo-500/40 rounded-xl text-xs text-indigo-200 animate-in fade-in">
                        <span className="font-extrabold text-white block mb-1">Recommended Pedagogical Strategy:</span>
                        <p>{customSimReply}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* TAB 3: SMARTBOARD & SLIDE DECK GENERATOR                      */}
          {/* ------------------------------------------------------------- */}
          {activeRightTab === 'smartboard' && (
            <div className="bg-[#0f1731] border border-purple-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col space-y-4 p-5">
              <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                    <Presentation size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">Smartboard Mind Map & 6-Slide Deck</h3>
                    <p className="text-[11px] text-purple-300">
                      Mermaid.js interactive chalkboard diagram + ready-to-use slide outline with speaker notes
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={handleCopySlideDeck}
                    disabled={!smartboardData?.presentationDeck}
                    className="px-3 py-1.5 bg-purple-900/80 hover:bg-purple-800 text-purple-200 text-xs font-bold rounded-xl border border-purple-500/40 transition flex items-center space-x-1 disabled:opacity-50"
                  >
                    <Copy size={13} />
                    <span>{deckCopied ? 'Deck Copied!' : 'Copy Slide Deck'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateSmartboard}
                    disabled={smartboardLoading}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    <RefreshCw size={13} className={smartboardLoading ? 'animate-spin' : ''} />
                    <span>{smartboardLoading ? 'Rendering...' : 'Regenerate'}</span>
                  </button>
                </div>
              </div>

              {smartboardLoading && (
                <div className="p-8 text-center space-y-3 bg-[#091025] rounded-2xl border border-purple-800/40">
                  <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-bold text-white">Compiling Mermaid Mind Map & 6-Slide Presentation Deck...</p>
                </div>
              )}

              {!smartboardLoading && smartboardData && (
                <div className="space-y-5 max-h-[520px] overflow-y-auto custom-scrollbar pr-1">
                  {/* Mermaid Interactive Diagram */}
                  {smartboardData.mermaidSyntax && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-emerald-300 flex items-center space-x-1.5">
                          <Layout size={14} />
                          <span>Interactive Chalkboard Mind Map Diagram</span>
                        </span>
                        <span className="text-[10px] text-purple-400">Rendered via Mermaid.js</span>
                      </div>
                      <MermaidViewer
                        chart={smartboardData.mermaidSyntax}
                        title={smartboardData.diagramTitle || `${selectedSubject} Mind Map`}
                      />
                    </div>
                  )}

                  {/* 6-Slide Presentation Deck */}
                  {smartboardData.presentationDeck && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-extrabold text-amber-300 flex items-center space-x-1.5">
                        <Presentation size={14} />
                        <span>6-Slide Lesson Deck Outline & Speaker Dialogue</span>
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {smartboardData.presentationDeck.map((slide, idx) => (
                          <div
                            key={idx}
                            className="bg-[#091025] border border-purple-800/50 rounded-2xl p-4 space-y-2 flex flex-col justify-between"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-500/40 rounded-md">
                                  Slide {slide.slideNumber}
                                </span>
                                <span className="text-[10px] text-purple-400 font-medium truncate max-w-[140px]">
                                  {slide.visualGuide}
                                </span>
                              </div>
                              <h5 className="text-xs font-bold text-white leading-snug">{slide.title}</h5>

                              <ul className="space-y-1 pt-1">
                                {slide.bulletPoints?.map((pt, pIdx) => (
                                  <li key={pIdx} className="text-[11px] text-purple-200/90 flex items-start space-x-1.5">
                                    <span className="text-pink-400">•</span>
                                    <span>{pt}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="p-2 bg-black/40 rounded-xl border border-white/5 mt-2">
                              <span className="text-[9px] font-extrabold text-amber-400 uppercase block mb-0.5">
                                🎙️ Teacher Speaker Notes:
                              </span>
                              <p className="text-[10px] text-purple-300 leading-relaxed">
                                {slide.teacherSpeakingNotes}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* TAB 4: GAMIFICATION & ESCAPE ROOMS                            */}
          {/* ------------------------------------------------------------- */}
          {activeRightTab === 'gamify' && (
            <div className="bg-[#0f1731] border border-purple-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col space-y-4 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-800/40 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-pink-500/20 text-pink-300 flex items-center justify-center">
                    <Gamepad2 size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">Classroom Activity & Gamification Hub</h3>
                    <p className="text-[11px] text-purple-300">
                      10-minute Escape Rooms, Structured Debates, Roleplays, and Rapid Buzzer Rounds
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value as any)}
                    className="bg-[#091025] border border-purple-500/40 text-xs text-white rounded-xl px-2.5 py-1.5 font-bold focus:outline-none"
                  >
                    <option value="escape_room">🔐 10-Min Escape Room</option>
                    <option value="debate">⚖️ Classroom Debate</option>
                    <option value="roleplay">🎭 Industry Mission Roleplay</option>
                    <option value="buzzer_game">⚡ 5-Question Buzzer Game</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleGenerateGamify}
                    disabled={gamifyLoading}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1 disabled:opacity-50 shrink-0"
                  >
                    <RefreshCw size={13} className={gamifyLoading ? 'animate-spin' : ''} />
                    <span>{gamifyLoading ? 'Generating...' : 'Generate Game'}</span>
                  </button>
                </div>
              </div>

              {gamifyLoading && (
                <div className="p-8 text-center space-y-3 bg-[#091025] rounded-2xl border border-purple-800/40">
                  <div className="w-10 h-10 border-4 border-pink-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-bold text-white">Designing High-Engagement Classroom Gamification Module...</p>
                </div>
              )}

              {!gamifyLoading && gamifyData && (
                <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                  {/* Escape Room View */}
                  {activityType === 'escape_room' && gamifyData.puzzles && (
                    <div className="space-y-3">
                      <div className="p-3 bg-gradient-to-r from-pink-950/60 to-purple-950/60 border border-pink-500/40 rounded-xl flex items-center justify-between">
                        <span className="text-xs font-extrabold text-white flex items-center space-x-1.5">
                          <span>🔐 {gamifyData.missionTitle || 'Classroom Mission Lockdown'}</span>
                        </span>
                        <span className="text-[10px] text-pink-300 font-bold bg-black/40 px-2 py-0.5 rounded-full">
                          Time Limit: 10 Minutes
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {gamifyData.puzzles.map((puz: any, idx: number) => (
                          <div
                            key={idx}
                            className="bg-[#091025] border border-pink-900/50 rounded-2xl p-4 space-y-2 flex flex-col justify-between"
                          >
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-pink-400 uppercase">
                                Stage {idx + 1}: {puz.stageName || 'Cipher'}
                              </span>
                              <h5 className="text-xs font-extrabold text-white leading-snug">{puz.riddle}</h5>
                            </div>

                            <div className="space-y-1.5 pt-2 border-t border-purple-900/40">
                              <div className="p-1.5 bg-black/30 rounded-lg text-[10px] text-purple-300">
                                💡 <span className="font-bold">Hint:</span> {puz.hint}
                              </div>
                              <div className="p-1.5 bg-emerald-950/40 border border-emerald-500/30 rounded-lg text-[10px] text-emerald-300 font-mono font-bold">
                                🔑 Code: {puz.solutionCode}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Debate or Roleplay View */}
                  {activityType !== 'escape_room' && (
                    <div className="p-5 bg-[#091025] border border-purple-800/40 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-extrabold text-white">{gamifyData.title || 'Interactive Scenario'}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-900/80 rounded-full text-purple-200">
                          {gamifyData.timeLimit || '15 Minutes'}
                        </span>
                      </div>

                      <div className="text-xs text-purple-200 leading-relaxed whitespace-pre-wrap">
                        {gamifyData.instructions || gamifyData.scenarioDescription || gamifyData.content || JSON.stringify(gamifyData, null, 2)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* TAB 5: TEACHER AI CHAT WINDOW (Voice & File Attachments)       */}
          {/* ------------------------------------------------------------- */}
          {activeRightTab === 'chat' && (
            <div className="bg-[#0f1731] border border-purple-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[560px]">
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-950 via-[#131e43] to-indigo-950 p-4 border-b border-purple-800/40 flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white shadow">
                    <Bot size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                      Teacher AI Pedagogical Assistant
                    </h3>
                    <span className="text-[10px] text-purple-300 font-semibold block">
                      Ask teaching queries • Attach textbook pages/worksheets • Voice search
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[10px] bg-purple-900/80 text-purple-200 px-2.5 py-1 rounded-full border border-purple-500/30 font-bold">
                    {selectedClass} • {selectedSubject}
                  </span>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="p-4 overflow-y-auto custom-scrollbar flex-1 space-y-4">
                {teacherChatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-purple-600 text-white rounded-br-none shadow-md'
                          : 'bg-[#091025] border border-purple-500/30 text-purple-100 rounded-bl-none shadow-md'
                      }`}
                    >
                      {msg.attachmentName && (
                        <div className="mb-2 p-1.5 px-2.5 bg-purple-950/80 border border-purple-400/30 rounded-lg flex items-center space-x-2 text-[11px] text-purple-200 font-medium">
                          <Paperclip size={13} className="text-pink-400" />
                          <span className="truncate">Attached: {msg.attachmentName}</span>
                        </div>
                      )}
                      <FormattedText content={msg.text} />
                      <span className="block text-[9px] opacity-60 mt-1 text-right">{msg.time}</span>
                    </div>
                  </div>
                ))}

                {teacherChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#091025] border border-purple-500/30 p-3 rounded-2xl text-xs text-purple-300 flex items-center space-x-2 animate-pulse">
                      <Sparkles size={14} className="text-purple-400 animate-spin" />
                      <span>Teacher AI is formulating pedagogical response...</span>
                    </div>
                  </div>
                )}
                <div ref={teacherChatBottomRef} />
              </div>

              {/* Attachment Preview Chip */}
              {teacherChatAttachment && (
                <div className="px-3 py-1.5 bg-[#091025] border-t border-purple-800/40 flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-xs text-purple-200 truncate">
                    <FileCheck size={14} className="text-emerald-400" />
                    <span className="font-semibold truncate">Ready to attach: {teacherChatAttachment.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTeacherChatAttachment(null);
                      if (teacherFileInputRef.current) teacherFileInputRef.current.value = '';
                    }}
                    className="p-1 hover:bg-purple-900/60 rounded-full text-purple-300"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Chat Input Bar */}
              <div className="p-3 bg-[#091025] border-t border-purple-800/40 flex items-center gap-2 shrink-0">
                <input
                  type="file"
                  ref={teacherFileInputRef}
                  onChange={handleTeacherFileSelect}
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => teacherFileInputRef.current?.click()}
                  title="Attach textbook photo, worksheet, or test paper"
                  className="p-2.5 bg-[#0f1731] hover:bg-purple-900/60 border border-purple-500/40 rounded-xl text-purple-300 hover:text-white transition flex items-center justify-center shrink-0"
                >
                  <Paperclip size={16} />
                </button>

                <input
                  type="text"
                  value={teacherChatInput}
                  onChange={(e) => setTeacherChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendTeacherChat()}
                  placeholder="Ask Teacher AI or speak/attach lesson plans, test papers..."
                  className="flex-1 bg-[#0f1731] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-indigo-400"
                />

                <VoiceInputButton
                  onTranscript={(transcript) => {
                    setTeacherChatInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
                  }}
                  className="p-2.5 bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 hover:text-white shrink-0"
                  title="Speak your teaching query or prompt"
                />

                <button
                  type="button"
                  onClick={() => handleSendTeacherChat()}
                  disabled={teacherChatLoading || (!teacherChatInput.trim() && !teacherChatAttachment)}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg transition flex items-center space-x-1.5 disabled:opacity-50 shrink-0 active:scale-95"
                >
                  <Send size={15} />
                  <span>Send</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
