import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FormattedText } from './FormattedText';
import {
  Send,
  Sparkles,
  BookmarkPlus,
  Copy,
  Check,
  Volume2,
  Trash2,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Paperclip,
  Image as ImageIcon,
  X,
  GraduationCap,
  Mail,
  FileText,
  HelpCircle,
  BookOpen,
  Download,
  Calculator,
  Calendar,
  Search,
  MessageSquare,
  History,
  Plus,
  Edit3,
  Radio,
  Video,
  Square,
  RotateCcw,
  ArrowDown,
  Bot,
  FlaskConical,
  Atom,
  Rocket,
} from 'lucide-react';
import { ChatMessage, ChatSession, UserProfile } from '../types';
import { EmailExportModal } from './EmailExportModal';
import { InteractiveQuizCard, QuizData } from './InteractiveQuizCard';
import { InteractiveQuizModal } from './InteractiveQuizModal';
import { FlashcardsModal } from './FlashcardsModal';
import { AudioExplanationModal } from './AudioExplanationModal';
import { ChapterSummaryModal } from './ChapterSummaryModal';
import { PodcastModal } from './PodcastModal';
import { InfographicsModal } from './InfographicsModal';
import { RealWorldSimulatorModal } from './RealWorldSimulatorModal';
import { ClassSelectModal } from './ClassSelectModal';
import { VoiceInputButton } from './VoiceInputButton';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { formatMathToHumanReadable } from '../lib/formatMath';
import { callGeminiApiStream, callGeminiApi, estimateTokenCount, sanitizeChatHistory } from '../lib/geminiApiHandler';
import { useGamification } from '../context/GamificationContext';
import { CLASS_CHAPTERS_DATA } from '../data/chaptersData';
import { processUploadedFile, validateUploadedFile } from '../lib/fileParser';
import { showToast } from '../lib/emailUtils';
import { recordAcademicQuestionLog } from '../lib/studentTelemetry';

interface ChatViewProps {
  user: UserProfile;
  selectedGrade: string;
  setSelectedGrade: (grade: string) => void;
  selectedSubject: string;
  setSelectedSubject: (subj: string) => void;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  chatSessions?: ChatSession[];
  activeSessionId?: string;
  onSelectSession?: (id: string) => void;
  onNewChat?: () => void;
  onDeleteSession?: (id: string) => void;
  onRenameSession?: (id: string, newTitle: string) => void;
  onSaveNote: (title: string, content: string, subject: string, grade: string) => void;
  onOpenAuth: () => void;
  onOpenChemistryLab?: () => void;
  onOpenOmniLab?: () => void;
  onOpenSimulator?: () => void;
  onOpenPdfStudio?: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  user,
  selectedGrade,
  setSelectedGrade,
  selectedSubject,
  setSelectedSubject,
  messages,
  setMessages,
  chatSessions = [],
  activeSessionId = '',
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  onSaveNote,
  onOpenAuth,
  onOpenChemistryLab,
  onOpenOmniLab,
  onOpenSimulator,
  onOpenPdfStudio,
}) => {
  const { addXp, addChatXp } = useGamification();
  // A question typed on the landing page or Home arrives here via localStorage.
  const [inputText, setInputText] = useState(() => {
    try {
      return localStorage.getItem('infinity_pending_prompt') || '';
    } catch {}
    return '';
  });
  useEffect(() => {
    try {
      localStorage.removeItem('infinity_pending_prompt');
    } catch {}
  }, []);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [quickQuestions, setQuickQuestions] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [showSubjects, setShowSubjects] = useState(false);
  const [showGrades, setShowGrades] = useState(false);
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [showMobileHistory, setShowMobileHistory] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);

  // Modals
  const [isOpenEmailModal, setIsOpenEmailModal] = useState(false);
  const [isOpenQuizModal, setIsOpenQuizModal] = useState(false);
  const [isOpenFlashcardsModal, setIsOpenFlashcardsModal] = useState(false);
  const [isOpenAudioModal, setIsOpenAudioModal] = useState(false);
  const [isOpenSummaryModal, setIsOpenSummaryModal] = useState(false);
  const [isOpenPodcastModal, setIsOpenPodcastModal] = useState(false);
  const [isOpenInfographicsModal, setIsOpenInfographicsModal] = useState(false);
  const [isOpenRealWorldModal, setIsOpenRealWorldModal] = useState(false);
  const [classSelectModalConfig, setClassSelectModalConfig] = useState<{
    isOpen: boolean;
    resourceType: 'formulas' | 'sst_years' | 'cbse_pyq' | 'all';
  }>({
    isOpen: false,
    resourceType: 'formulas',
  });
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitleInput, setEditingTitleInput] = useState<string>('');
  const [attachment, setAttachment] = useState<{
    name: string;
    previewUrl?: string;
    mimeType: string;
    data: string;
    extractedText?: string;
    pageCount?: number;
    size?: number;
  } | null>(null);
  const [isParsingFile, setIsParsingFile] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef<boolean>(true);
  const chatAbortControllerRef = useRef<AbortController | null>(null);

  const subjects = [
    'General',
    'Mathematics',
    'Science',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Social Science',
    'Computer Science',
  ];

  const grades = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);

  // Categorize chat sessions by time period
  const groupSessionsByTime = (sessions: ChatSession[]) => {
    const today: ChatSession[] = [];
    const yesterday: ChatSession[] = [];
    const previous7Days: ChatSession[] = [];
    const older: ChatSession[] = [];

    const now = new Date();
    const todayStr = now.toDateString();

    const yesterdayDate = new Date();
    yesterdayDate.setDate(now.getDate() - 1);
    const yesterdayStr = yesterdayDate.toDateString();

    sessions.forEach((s) => {
      const sDate = new Date(s.updatedAt || s.createdAt || Date.now());
      const sDateStr = sDate.toDateString();

      const diffMs = now.getTime() - sDate.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (sDateStr === todayStr) {
        today.push(s);
      } else if (sDateStr === yesterdayStr) {
        yesterday.push(s);
      } else if (diffDays <= 7) {
        previous7Days.push(s);
      } else {
        older.push(s);
      }
    });

    return [
      { groupName: 'Today', items: today },
      { groupName: 'Yesterday', items: yesterday },
      { groupName: 'Previous 7 Days', items: previous7Days },
      { groupName: 'Older Threads', items: older },
    ].filter((g) => g.items.length > 0);
  };

  const handleSaveTitleEdit = (sessionId: string) => {
    if (!editingTitleInput.trim()) {
      setEditingSessionId(null);
      return;
    }
    setMessages((prev) => prev);
    if (chatSessions) {
      const sessionToUpdate = chatSessions.find((s) => s.id === sessionId);
      if (sessionToUpdate) {
        sessionToUpdate.title = editingTitleInput.trim();
        sessionToUpdate.updatedAt = new Date().toISOString();
      }
    }
    setEditingSessionId(null);
  };

  const handleStartQuizPrompt = () => {
    const promptMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'ai',
      text: `Which specific topic, chapter, or concept in **${selectedSubject}** (${selectedGrade}) would you like to take an interactive quiz on today?\n\nType your topic below or select a suggested topic to get customized quiz questions with instant feedback!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      grade: selectedGrade,
      subject: selectedSubject,
    };
    setMessages((prev) => [...prev, promptMsg]);
  };

  // Helper to parse quiz JSON from AI messages
  const parseQuizFromMessage = (text: string): QuizData | null => {
    if (!text) return null;
    const quizRegex = /```json:quiz\s*([\s\S]*?)\s*```/i;
    const match = text.match(quizRegex);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1]);
      } catch (e) {
        console.error('Error parsing quiz json:', e);
      }
    }

    const rawMatch = text.match(/\{\s*"topic":[\s\S]*?"questions":\s*\[[\s\S]*?\]\s*\}/i);
    if (rawMatch) {
      try {
        return JSON.parse(rawMatch[0]);
      } catch (e) {
        // ignore
      }
    }

    return null;
  };

  // Fetch quick questions when grade changes
  useEffect(() => {
    fetch(`/api/quick-questions?grade=${encodeURIComponent(selectedGrade)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.questions) {
          setQuickQuestions(data.questions);
        }
      })
      .catch((err) => {
        console.error('Failed to load quick questions:', err);
      });
  }, [selectedGrade]);

  // Track user scrolling in chat container
  const handleScroll = useCallback(() => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isNear = scrollHeight - scrollTop - clientHeight < 75;
    setIsAtBottom(isNear);
    autoScrollRef.current = isNear;
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
      setIsAtBottom(true);
      autoScrollRef.current = true;
    }
  }, []);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (chatAbortControllerRef.current) {
        chatAbortControllerRef.current.abort();
      }
    };
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError(null);

    const validation = validateUploadedFile(file);
    if (!validation.valid) {
      setFileError(validation.errorMessage || 'Invalid file. Please select a photo or PDF under 10MB.');
      e.target.value = '';
      return;
    }

    try {
      setIsParsingFile(true);
      const parsed = await processUploadedFile(file);

      setAttachment({
        name: parsed.name,
        previewUrl: parsed.isImage ? parsed.dataUrl : undefined,
        mimeType: parsed.mimeType,
        data: parsed.base64Data,
        extractedText: parsed.extractedText,
        pageCount: parsed.pageCount,
        size: parsed.size,
      });
    } catch (err: any) {
      console.error('File parsing error:', err);
      setFileError(err.message || 'Failed to process the uploaded file. Please try again.');
    } finally {
      setIsParsingFile(false);
      e.target.value = '';
    }
  };

  const handleStopGenerating = () => {
    if (chatAbortControllerRef.current) {
      chatAbortControllerRef.current.abort();
      chatAbortControllerRef.current = null;
    }
    // Clean up empty or ongoing placeholder
    setMessages((prev) => {
      return prev.map((m, idx) => {
        if (idx === prev.length - 1 && m.sender === 'ai' && !m.text.trim()) {
          return { ...m, text: '*(Generation stopped by user)*' };
        }
        return m;
      });
    });
    setIsLoading(false);
    setIsStreaming(false);
  };

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if ((!query && !attachment) || isLoading || isStreaming) return;

    // Cancel any previous pending request
    if (chatAbortControllerRef.current) {
      chatAbortControllerRef.current.abort();
    }
    const controller = new AbortController();
    chatAbortControllerRef.current = controller;

    const currentAttachment = attachment;
    const userMsgId = Date.now().toString();
    const aiMsgId = (Date.now() + 1).toString();

    // Prepare prompt text: If PDF/Document has extracted text, format a rich prompt payload
    let promptPayload = query;
    if (currentAttachment?.extractedText) {
      const docHeader = `[ATTACHED STUDY DOCUMENT: ${currentAttachment.name}${
        currentAttachment.pageCount ? ` (${currentAttachment.pageCount} Pages)` : ''
      }]\n--- Extracted Document Text Content ---\n${currentAttachment.extractedText.slice(0, 12000)}\n--- End of Document ---`;

      if (query) {
        promptPayload = `${docHeader}\n\nStudent Doubt / Instruction: ${query}`;
      } else {
        promptPayload = `${docHeader}\n\nPlease thoroughly analyze this attached textbook/study document and provide a clear, step-by-step educational breakdown, explaining all formulas, concepts, and solving any questions found.`;
      }
    }

    // Add User message
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: query || (currentAttachment ? `Attached document: ${currentAttachment.name}` : ''),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      grade: selectedGrade,
      subject: selectedSubject,
      attachment: currentAttachment || undefined,
    };

    // Record academic inquiry in student telemetry for Parent Audit & Mastery logs
    if (query) {
      try {
        recordAcademicQuestionLog(
          user.studentEmail || user.email,
          user.name,
          selectedGrade,
          {
            query: query.slice(0, 300),
            subject: selectedSubject,
            aiActionSnippet: `Delivered detailed step-by-step NCERT breakdown for ${selectedSubject}`
          }
        );
      } catch {}
    }

    // Add empty placeholder AI message for streaming tokens
    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      sender: 'ai',
      text: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      grade: selectedGrade,
      subject: selectedSubject,
    };

    setMessages((prev) => [...prev, userMsg, initialAiMsg]);
    setInputText('');
    setAttachment(null);
    setIsLoading(true);
    setIsStreaming(true);
    autoScrollRef.current = true;
    scrollToBottom(false);

    // Reward continuous educational chat XP (requires min 5 messages in conversation thread)
    addChatXp(query || promptPayload, activeSessionId || 'main_academic_session', messages.length + 1);

    // If student asked to email chat, open email modal
    if (/email|send chat|send my chat|email my|send details/i.test(query)) {
      setIsOpenEmailModal(true);
    }

    // Prepare history snapshot for payload (sliding window)
    const historyPayload = messages.slice(-10);

    try {
      let accumulated = '';

      const streamResult = await callGeminiApiStream(
        '/api/chat/stream',
        {
          mode: 'academic',
          message: promptPayload,
          studentClass: selectedGrade,
          subject: selectedSubject,
          chapters: (CLASS_CHAPTERS_DATA[selectedGrade] && CLASS_CHAPTERS_DATA[selectedGrade][selectedSubject]) || [],
          history: historyPayload,
          userEmail: user.email,
          attachment: currentAttachment
            ? {
                mimeType: currentAttachment.mimeType,
                data: currentAttachment.data,
                name: currentAttachment.name,
              }
            : null,
        },
        {
          onChunk: (chunk, fullText) => {
            accumulated = fullText;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === aiMsgId ? { ...msg, text: fullText } : msg
              )
            );
            if (autoScrollRef.current) {
              scrollToBottom(false);
            }
          },
          onDone: (finalText) => {
            if (finalText) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === aiMsgId ? { ...msg, text: finalText } : msg
                )
              );
            }
          },
        },
        {
          signal: controller.signal,
          timeoutMs: 60000,
        }
      );

      if (controller.signal.aborted) {
        return;
      }

      // If streaming produced no tokens or returned error, fall back to standard JSON API
      if (!streamResult.success || !accumulated.trim()) {
        const fallbackResult = await callGeminiApi(
          '/api/chat',
          {
            mode: 'academic',
            message: promptPayload,
            studentClass: selectedGrade,
            subject: selectedSubject,
            history: historyPayload,
            userEmail: user.email,
            attachment: currentAttachment
              ? {
                  mimeType: currentAttachment.mimeType,
                  data: currentAttachment.data,
                  name: currentAttachment.name,
                }
              : null,
          },
          { signal: controller.signal }
        );

        if (fallbackResult.success && fallbackResult.reply) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMsgId ? { ...msg, text: fallbackResult.reply! } : msg
            )
          );
        } else {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMsgId
                ? {
                    ...msg,
                    text: `⚠️ ${fallbackResult.error || 'I ran into an issue connecting to Infinity Study AI. Please try again!'}`,
                  }
                : msg
            )
          );
        }
      }
    } catch (error: any) {
      if (controller.signal.aborted) return;
      console.error('Chat error:', error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMsgId
            ? {
                ...msg,
                text: `⚠️ I ran into an issue connecting to Infinity Study AI: ${error.message || 'Please try again!'}.`,
              }
            : msg
        )
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        setIsStreaming(false);
      }
      chatAbortControllerRef.current = null;
      if (autoScrollRef.current) {
        scrollToBottom(true);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isLoading || isStreaming) {
      if (e.key === 'Enter') e.preventDefault();
      return;
    }
    // Submit on Enter or Ctrl+Enter (Shift+Enter inserts new line)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveToNotes = (msg: ChatMessage) => {
    if (!user.isSignedIn) {
      onOpenAuth();
      return;
    }
    const lines = msg.text.split('\n').filter((l) => l.trim().length > 0);
    let title = `${selectedSubject} Notes - ${new Date().toLocaleDateString()}`;
    if (lines.length > 0) {
      title = lines[0].replace(/^[#*-\s]+/, '').slice(0, 50);
    }

    onSaveNote(title, msg.text, selectedSubject, selectedGrade);
    setSavedId(msg.id);
    setTimeout(() => setSavedId(null), 2500);
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/[#*_]/g, ''));
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleRetryLast = () => {
    const userMsgs = messages.filter((m) => m.sender === 'user');
    if (userMsgs.length > 0) {
      const last = userMsgs[userMsgs.length - 1];
      handleSend(last.text);
    }
  };

  const handleDownloadPDF = (title: string) => {
    const blob = new Blob(
      ['This is a securely generated document for: ' + title + '\n\n(Note: This is an auto-generated file from Infinity Study Hub.)'],
      { type: 'text/plain' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = title.replace(/[^a-zA-Z0-9_\-]/g, '_') + '.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearHistory = () => {
    const emailKey = user.email ? user.email.trim() : 'guest';
    localStorage.removeItem(`infinity_messages_${emailKey}`);
    setMessages([
      {
        id: 'init-' + Date.now(),
        sender: 'ai',
        text: `Hello! I am your Infinity Study AI Assistant for **${selectedGrade}**. Ask me any question from Mathematics, Science, English, or Social Science, or upload textbook photos of your doubts!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const filteredHistory = chatSessions.filter((s) =>
    (s.title || '').toLowerCase().includes(historySearchTerm.toLowerCase())
  );
  const groupedSessions = groupSessionsByTime(filteredHistory);

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 pb-12">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,application/pdf"
        className="hidden"
      />

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side Column: Interactive AI Tools & Quick Questions (4 cols on lg) */}
        <div className="lg:col-span-4 space-y-4">
          {/* AI Study Tools Card */}
          <div
            id="ai-study-tools-section"
            className="glass-card rounded-2xl p-4 text-white shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between border-b border-purple-900/50 pb-2.5">
              <div className="flex items-center space-x-2">
                <Sparkles className="text-amber-400" size={16} />
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200">
                  AI STUDY TOOLS ({selectedGrade})
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  id: 'quiz',
                  title: 'Interactive Topic Quiz',
                  subtitle: 'Customizable MCQ Tests With Instant Feedback',
                  badgeText: 'TEST',
                  badgeColor: 'bg-red-500/20 text-red-400 border-red-500/50',
                  icon: <HelpCircle className="text-red-400" size={22} />,
                  glowClass: 'glow-quiz',
                  onClick: () => setIsOpenQuizModal(true),
                },
                {
                  id: 'flashcards',
                  title: 'Revision Flashcards',
                  subtitle: 'Quick 3D Flip Card Practice For Active Recall',
                  badgeText: 'RECALL',
                  badgeColor: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
                  icon: <Layers className="text-orange-400" size={22} />,
                  glowClass: 'glow-history',
                  onClick: () => setIsOpenFlashcardsModal(true),
                },
                {
                  id: 'audio',
                  title: 'Audio Explanation',
                  subtitle: 'Listen To Confusing Topics On The Go',
                  badgeText: 'AUDIO',
                  badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
                  icon: <Volume2 className="text-blue-400" size={22} />,
                  glowClass: 'glow-math',
                  onClick: () => setIsOpenAudioModal(true),
                },
                {
                  id: 'podcast',
                  title: 'AI Podcast',
                  subtitle: 'Dual-Host Deep Dive Audio Conversations',
                  badgeText: 'PODCAST',
                  badgeColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50',
                  icon: <Radio className="text-indigo-400" size={22} />,
                  glowClass: 'glow-podcast',
                  onClick: () => setIsOpenPodcastModal(true),
                },
                {
                  id: 'infographics',
                  title: 'Cartoon Infographics',
                  subtitle: 'Visual 1-Page Comic Guides For Fast Learning',
                  badgeText: 'VISUAL',
                  badgeColor: 'bg-pink-500/20 text-pink-400 border-pink-500/50',
                  icon: <ImageIcon className="text-pink-400" size={22} />,
                  glowClass: 'glow-chemistry',
                  onClick: () => setIsOpenInfographicsModal(true),
                },
                {
                  id: 'simulator',
                  title: 'Real-World Simulator',
                  subtitle: 'Aerospace, Gravity, And Optical Physics Scenarios',
                  badgeText: 'LAB',
                  badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50',
                  icon: <Rocket className="text-emerald-400" size={22} />,
                  glowClass: 'glow-science',
                  onClick: () => {
                    if (onOpenSimulator) {
                      onOpenSimulator();
                    } else {
                      setIsOpenRealWorldModal(true);
                    }
                  },
                },
                {
                  id: 'chemlab',
                  title: 'MyChemLab',
                  subtitle: '118 Elements & Core Curriculum Compounds',
                  badgeText: 'AI LAB',
                  badgeColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50',
                  icon: <FlaskConical className="text-cyan-400" size={22} />,
                  glowClass: 'glow-chemistry',
                  onClick: () => {
                    if (onOpenChemistryLab) {
                      onOpenChemistryLab();
                    }
                  },
                },
                {
                  id: 'omnilab',
                  title: 'OmniLab 3D 🌌',
                  subtitle: 'Micro-World, Optics, Genetics & 3D Math',
                  badgeText: 'STUDIO',
                  badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/50',
                  icon: <Atom className="text-purple-400" size={22} />,
                  glowClass: 'glow-math',
                  onClick: () => {
                    if (onOpenOmniLab) {
                      onOpenOmniLab();
                    }
                  },
                },
                {
                  id: 'pdfstudio',
                  title: 'PDF Studio',
                  subtitle: 'Make your own notes, question papers and revision PDFs',
                  badgeText: 'NEW',
                  badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/50',
                  icon: <FileText className="text-sky-300" size={22} />,
                  glowClass: '',
                  onClick: () => { if (onOpenPdfStudio) onOpenPdfStudio(); },
                },
                {
                  id: 'summaries',
                  title: 'Chapter Summaries',
                  subtitle: 'Pre-Prepared Premium Subject Notes',
                  badgeText: 'NOTES',
                  badgeColor: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/50',
                  icon: <BookOpen className="text-zinc-300" size={22} />,
                  glowClass: 'glow-history',
                  onClick: () => setIsOpenSummaryModal(true),
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="group relative flex flex-col items-start gap-2 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.09] hover:border-white/25 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer text-left min-h-[104px]"
                >
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center bg-black/30 group-hover:scale-105 transition-transform">{item.icon}</span>
                  <span className="text-white font-semibold text-[13px] leading-tight">{item.title}</span>
                  <span className="text-slate-500 text-[11px] leading-snug line-clamp-2 group-hover:text-slate-400 transition-colors">{item.subtitle}</span>
                  <span className={`absolute top-3 right-3 px-1.5 py-px text-[8.5px] font-bold tracking-widest rounded-full border uppercase ${item.badgeColor}`}>{item.badgeText}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Master Chapter Compendiums & Academic PDFs Vault Section */}
          <div
            id="academic-vault-section"
            className="glass-card bg-gradient-to-b from-slate-900/90 to-[#0f1731] border border-indigo-700/40 rounded-2xl p-4 text-white shadow-xl space-y-3.5"
          >
            <div className="flex items-center justify-between border-b border-indigo-900/50 pb-2.5">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  <BookOpen size={15} />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                    ACADEMIC VAULT & CHAPTERS ({selectedGrade})
                  </h3>
                  <p className="text-[10px] text-slate-400">Complete chapter PDFs • CBSE & NCERT</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <SmartFeatureGuide
                  title="Academic Vault & Chapter PDFs"
                  description="Download a complete chapter PDF for your class: concepts, formulas, solved examples, important questions with answers, common mistakes and a self test."
                  steps={[
                    {
                      stepNumber: 1,
                      title: "Step 1 (Choose Subject)",
                      text: "Select Mathematics, Science, Social Science, or any subject for your grade."
                    },
                    {
                      stepNumber: 2,
                      title: "Step 2 (Select Chapter)",
                      text: "Browse all official syllabus chapters for your class."
                    },
                    {
                      stepNumber: 3,
                      title: "Step 3 (Download the PDF)",
                      text: "Press the download button. The AI writes the PDF for that exact chapter, which takes about a minute."
                    }
                  ]}
                  proTips={[
                    "Compare the PDF with your NCERT textbook while studying.",
                    "Need something different? Use PDF Studio to make your own."
                  ]}
                  xpDetails="Download complete chapter PDFs for your class."
                  icon={BookOpen}
                  buttonLabel="Vault Guide"
                />
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hidden sm:inline">
                  NCERT 2025-26
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {/* Mathematics Chapter Vault Button */}
              <button
                id="btn-vault-maths-formula"
                onClick={() => setClassSelectModalConfig({ isOpen: true, resourceType: 'formulas' })}
                className="w-full p-3 rounded-xl bg-slate-900/80 hover:bg-indigo-950/70 border border-slate-700/60 hover:border-indigo-500/60 text-xs text-slate-100 hover:text-white font-semibold transition flex items-center justify-between group shadow-sm cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-indigo-600/30 rounded-lg text-indigo-300 group-hover:text-white transition">
                    <Calculator size={16} />
                  </div>
                  <span className="text-xs font-bold text-slate-100 group-hover:text-indigo-200">
                    Mathematics Chapters ({selectedGrade})
                  </span>
                </div>
                <div className="p-1.5 rounded-lg bg-indigo-900/40 text-indigo-300 group-hover:text-white group-hover:bg-indigo-600/60 transition">
                  <BookOpen size={15} />
                </div>
              </button>

              {/* Social Science Chapter Vault Button */}
              <button
                id="btn-vault-sst-years"
                onClick={() => setClassSelectModalConfig({ isOpen: true, resourceType: 'sst_years' })}
                className="w-full p-3 rounded-xl bg-slate-900/80 hover:bg-amber-950/70 border border-slate-700/60 hover:border-amber-500/60 text-xs text-slate-100 hover:text-white font-semibold transition flex items-center justify-between group shadow-sm cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-amber-600/30 rounded-lg text-amber-300 group-hover:text-white transition">
                    <Calendar size={16} />
                  </div>
                  <span className="text-xs font-bold text-slate-100 group-hover:text-amber-200">
                    Social Science Chapters ({selectedGrade})
                  </span>
                </div>
                <div className="p-1.5 rounded-lg bg-amber-900/40 text-amber-300 group-hover:text-white group-hover:bg-amber-600/60 transition">
                  <Calendar size={15} />
                </div>
              </button>

              {/* Science & All Subjects Vault Button */}
              <button
                id="btn-vault-cbse-pyqs"
                onClick={() => setClassSelectModalConfig({ isOpen: true, resourceType: 'all' })}
                className="w-full p-3 rounded-xl bg-slate-900/80 hover:bg-purple-950/70 border border-slate-700/60 hover:border-purple-500/60 text-xs text-slate-100 hover:text-white font-semibold transition flex items-center justify-between group shadow-sm cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-purple-600/30 rounded-lg text-purple-300 group-hover:text-white transition">
                    <FileText size={16} />
                  </div>
                  <span className="text-xs font-bold text-slate-100 group-hover:text-purple-200">
                    Science & All Syllabus Vaults ({selectedGrade})
                  </span>
                </div>
                <div className="p-1.5 rounded-lg bg-purple-900/40 text-purple-300 group-hover:text-white group-hover:bg-purple-600/60 transition">
                  <FileText size={15} />
                </div>
              </button>
            </div>
          </div>

          {/* Quick Questions Card */}
          <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-4 sm:p-5 text-white shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-purple-900/50">
                <div className="flex items-center space-x-2">
                  <Sparkles className="text-purple-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-200">
                    QUICK QUESTIONS ({selectedGrade})
                  </h3>
                </div>
              </div>

              <div className="space-y-2">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    disabled={isLoading}
                    className="w-full text-left p-2.5 rounded-xl bg-[#131e42]/70 hover:bg-purple-900/50 border border-purple-800/30 text-xs text-purple-100 hover:text-white transition group flex items-start justify-between"
                  >
                    <span className="leading-relaxed">{q}</span>
                    <ArrowRight size={14} className="text-purple-400/50 group-hover:text-purple-300 shrink-0 ml-2 mt-0.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 mt-3 border-t border-purple-900/40 space-y-2">
              <button
                onClick={() => setIsOpenEmailModal(true)}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 border border-purple-500/40 text-white text-xs font-bold transition flex items-center justify-center space-x-2 shadow-md hover:shadow-purple-900/50"
              >
                <Mail size={14} className="text-purple-200" />
                <span>Send Chat Details to Email</span>
              </button>

              <button
                onClick={handleClearHistory}
                className="text-[11px] text-purple-400/70 hover:text-purple-300 flex items-center justify-center space-x-1.5 mx-auto transition pt-1"
              >
                <Trash2 size={12} />
                <span>Clear Chat History</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: High-Performance Gemini Native AI Chat Box (8 cols on lg) */}
        <div className="lg:col-span-8 bg-[#0e162e] border border-purple-900/50 rounded-2xl shadow-2xl flex flex-col h-[670px] overflow-hidden relative">
          {/* Chat Box Header Bar */}
          <div className="bg-[#0b1227] border-b border-purple-900/60 px-3 sm:px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-2 min-w-0 pr-2">
              <button
                onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition shadow-sm shrink-0 cursor-pointer ${
                  isHistoryExpanded
                    ? 'bg-purple-600 text-white border-purple-400/40 shadow-purple-900/50'
                    : 'bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white border-purple-700/50'
                }`}
                title={isHistoryExpanded ? 'Hide Chat History' : 'Show Chat History'}
              >
                <History size={14} className="text-amber-400" />
                <span className="hidden sm:inline">History</span>
                {chatSessions.length > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] font-black bg-purple-950 text-amber-300 rounded-full border border-purple-600/40">
                    {chatSessions.length}
                  </span>
                )}
              </button>

              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shrink-0 shadow">
                <Sparkles size={15} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="text-xs sm:text-sm font-black text-white truncate max-w-[130px] sm:max-w-[220px]">
                    {chatSessions.find((s) => s.id === activeSessionId)?.title || 'Infinity AI Study Session'}
                  </span>
                  {isStreaming && (
                    <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-400/30 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Streaming</span>
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-purple-300/80 truncate">
                  {selectedGrade} • {selectedSubject} • Gemini 3.7 Flash
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              {/* Universal Smart Feature Guide for AI Mentor */}
              <SmartFeatureGuide
                title="Master Guide: Infinity AI Mentor 🤖"
                description="Your 24/7 personal tutor. Ask any question, clarify textbook doubts, or request step-by-step solutions for CBSE Math, Science, and Humanities."
                steps={[
                  {
                    stepNumber: 1,
                    title: "Step 1 (Ask Your Question)",
                    text: "Type your query, click the microphone 🎙️ for voice input, or attach a textbook diagram/numerical image."
                  },
                  {
                    stepNumber: 2,
                    title: "Step 2 (Explore Step-by-Step Breakdown)",
                    text: "Receive formatted derivations, real-world analogies, and interactive follow-up hints."
                  },
                  {
                    stepNumber: 3,
                    title: "Step 3 (Audio Narration & TTS)",
                    text: "Click the speaker icon 🔊 on any AI response to listen to clean spoken explanations."
                  },
                  {
                    stepNumber: 4,
                    title: "Step 4 (Save to Revision Notes)",
                    text: "Export high-value AI explanations directly into your personal Notes binder with 1 click."
                  }
                ]}
                proTips={[
                  "Upload textbook photos for instant diagram explanations.",
                  "End your messages with a question mark (?) for better AI context.",
                  "Ask for '1-Question Checks' to test your understanding."
                ]}
                xpDetails="🏆 Earn +1 XP for every academic doubt explored (up to 5 per day)!"
                icon={Sparkles}
                buttonLabel="Guide"
                compact
              />

              {isLoading && (
                <button
                  onClick={handleStopGenerating}
                  className="px-2.5 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-500 text-white text-xs font-bold transition flex items-center space-x-1.5 border border-red-400/40 shadow-sm animate-pulse cursor-pointer"
                  title="Stop generating response"
                >
                  <Square size={12} className="fill-white" />
                  <span className="hidden sm:inline">Stop</span>
                </button>
              )}

              <button
                onClick={handleClearHistory}
                disabled={isLoading || isStreaming}
                className="bg-purple-900/40 hover:bg-purple-800/60 disabled:opacity-40 disabled:cursor-not-allowed border border-purple-700/50 text-purple-200 hover:text-white font-bold text-xs px-2.5 py-1.5 rounded-lg transition flex items-center space-x-1 cursor-pointer"
                title="Clear current chat conversation"
              >
                <Trash2 size={13} />
                <span className="hidden sm:inline">Clear</span>
              </button>

              <button
                onClick={() => {
                  if (onNewChat) onNewChat();
                }}
                disabled={isLoading || isStreaming}
                className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-xs px-3 py-1.5 rounded-lg shadow-md transition flex items-center space-x-1 cursor-pointer"
                title="Start a fresh new chat session"
              >
                <Plus size={14} />
                <span>New Chat</span>
              </button>
            </div>
          </div>

          {/* Main Chat Flex Body: History Sidebar + Messages Stream */}
          <div className="flex-1 flex flex-row overflow-hidden relative">
            {/* Collapsible Gemini/ChatGPT Style Chat History Sidebar */}
            {isHistoryExpanded && (
              <div className="w-60 sm:w-68 bg-[#070c1d] border-r border-purple-900/60 flex flex-col shrink-0 h-full overflow-hidden z-20">
                {/* History Header */}
                <div className="p-2.5 border-b border-purple-900/40 flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <MessageSquare size={13} className="text-amber-400" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-purple-200">Chat History</span>
                  </div>
                  <button
                    onClick={() => setIsHistoryExpanded(false)}
                    className="p-1 rounded-lg text-purple-400 hover:text-white hover:bg-purple-900/50 transition cursor-pointer"
                    title="Collapse Sidebar"
                  >
                    <X size={13} />
                  </button>
                </div>

                {/* + New Chat Button in Sidebar */}
                <div className="p-2">
                  <button
                    onClick={() => {
                      if (onNewChat) onNewChat();
                    }}
                    disabled={isLoading || isStreaming}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition flex items-center justify-center space-x-1.5 border border-purple-400/30 active:scale-98 cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>+ New Chat</span>
                  </button>
                </div>

                {/* Search in History */}
                <div className="px-2 pb-2">
                  <div className="relative">
                    <Search size={12} className="absolute left-2.5 top-2.5 text-purple-400" />
                    <input
                      type="text"
                      value={historySearchTerm}
                      onChange={(e) => setHistorySearchTerm(e.target.value)}
                      placeholder="Search chats..."
                      className="w-full pl-7 pr-6 py-1.5 rounded-lg bg-purple-950/80 border border-purple-800/40 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-amber-400/70"
                    />
                    {historySearchTerm && (
                      <button
                        onClick={() => setHistorySearchTerm('')}
                        className="absolute right-2 top-2 text-purple-400 hover:text-white"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Categorized Sessions List */}
                <div className="flex-1 overflow-y-auto px-1.5 space-y-2.5 custom-scrollbar pb-3">
                  {groupedSessions.length === 0 || groupedSessions.every((g) => g.items.length === 0) ? (
                    <div className="text-center py-8 px-3 text-xs text-purple-400/70">
                      <MessageSquare size={20} className="mx-auto mb-2 opacity-40 text-purple-300" />
                      <p>No chat history yet</p>
                    </div>
                  ) : (
                    groupedSessions.map((group) => {
                      if (group.items.length === 0) return null;
                      return (
                        <div key={group.groupName} className="space-y-1">
                          <div className="px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-purple-400/70">
                            {group.groupName}
                          </div>
                          {group.items.map((session) => {
                            const isActive = session.id === activeSessionId;
                            const isEditing = editingSessionId === session.id;

                            return (
                              <div
                                key={session.id}
                                className={`group relative rounded-xl transition flex items-center justify-between p-2 text-xs cursor-pointer border ${
                                  isActive
                                    ? 'bg-purple-900/80 border-amber-400/60 text-white shadow-sm font-bold'
                                    : 'border-transparent text-purple-200/90 hover:bg-purple-950/80 hover:text-white hover:border-purple-800/40'
                                }`}
                                onClick={() => {
                                  if (!isEditing && onSelectSession) {
                                    onSelectSession(session.id);
                                  }
                                }}
                              >
                                <div className="flex items-center space-x-1.5 min-w-0 flex-1 pr-1">
                                  <MessageSquare
                                    size={12}
                                    className={isActive ? 'text-amber-400 shrink-0' : 'text-purple-400/70 shrink-0 group-hover:text-purple-300'}
                                  />
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      value={editingTitleInput}
                                      onChange={(e) => setEditingTitleInput(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          if (onRenameSession && editingTitleInput.trim()) {
                                            onRenameSession(session.id, editingTitleInput.trim());
                                          }
                                          setEditingSessionId(null);
                                        } else if (e.key === 'Escape') {
                                          setEditingSessionId(null);
                                        }
                                      }}
                                      onBlur={() => {
                                        if (onRenameSession && editingTitleInput.trim()) {
                                          onRenameSession(session.id, editingTitleInput.trim());
                                        }
                                        setEditingSessionId(null);
                                      }}
                                      autoFocus
                                      className="w-full bg-purple-950 border border-purple-400 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none"
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                  ) : (
                                    <span className="truncate block select-none text-[11px]">
                                      {session.title || 'Study Session'}
                                    </span>
                                  )}
                                </div>

                                {!isEditing && (
                                  <div className="flex items-center space-x-0.5 opacity-0 group-hover:opacity-100 transition shrink-0">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingSessionId(session.id);
                                        setEditingTitleInput(session.title || 'Study Session');
                                      }}
                                      className="p-1 rounded hover:bg-purple-800/60 text-purple-300 hover:text-white"
                                      title="Rename Chat"
                                    >
                                      <Edit3 size={11} />
                                    </button>
                                    {onDeleteSession && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onDeleteSession(session.id);
                                          showToast('Chat session deleted.', 'info');
                                        }}
                                        className="p-1 rounded hover:bg-red-900/60 text-purple-400 hover:text-red-300 cursor-pointer"
                                        title="Delete Chat"
                                        aria-label="Delete Chat Session"
                                      >
                                        <Trash2 size={11} />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Main Chat Message Stream & Input Column */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
              {/* Messages Stream & Chat Log Area */}
              <div
                ref={chatContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 custom-scrollbar"
              >
            {messages.map((msg, index) => {
              // Hide empty streaming placeholder while still waiting for first token
              if (msg.sender === 'ai' && !msg.text && index === messages.length - 1 && isLoading) {
                return null;
              }

              return (
                <div
                  key={msg.id || index}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <div className="flex items-start space-x-2 max-w-[88%] sm:max-w-[80%]">
                      <div className="flex flex-col items-end">
                        <div className="bg-[#4e6ed9] text-white px-4 py-2.5 rounded-2xl rounded-tr-none text-xs sm:text-sm leading-relaxed shadow-lg">
                          <div className="flex items-center space-x-1.5 pb-1 border-b border-purple-300/30 mb-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                              🤔 Student Doubt
                            </span>
                          </div>

                          {msg.attachment?.previewUrl && (
                            <div className="mb-2.5 max-w-xs rounded-xl overflow-hidden border border-purple-300/40 shadow-md">
                              <img
                                src={msg.attachment.previewUrl}
                                alt={msg.attachment.name}
                                className="w-full max-h-56 object-cover"
                              />
                            </div>
                          )}
                          {msg.attachment && !msg.attachment.previewUrl && (
                            <div className="mb-2.5 p-2.5 rounded-xl bg-purple-950/80 border border-purple-400/40 text-xs flex items-center justify-between gap-2 shadow-inner">
                              <div className="flex items-center space-x-2 min-w-0">
                                <div className="p-1.5 rounded-lg bg-red-600/30 border border-red-500/40 text-red-300">
                                  <FileText size={16} />
                                </div>
                                <div className="truncate">
                                  <div className="font-bold text-white truncate max-w-[180px] sm:max-w-[240px]">
                                    {msg.attachment.name}
                                  </div>
                                  <div className="text-[10px] text-purple-300/80">
                                    {msg.attachment.pageCount ? `${msg.attachment.pageCount} Pages • ` : ''}Parsed with PDF.js
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          <div className="whitespace-pre-wrap">{msg.text}</div>
                        </div>
                        <span className="text-[10px] text-purple-300/60 mt-1 mr-1 font-mono">
                          {msg.timestamp}
                        </span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-purple-900/80 border border-purple-500/30 flex items-center justify-center shrink-0 text-white text-xs font-bold shadow">
                        {user.isSignedIn ? user.name.charAt(0).toUpperCase() : 'S'}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start space-x-3 max-w-[94%] sm:max-w-[90%] w-full">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shrink-0 shadow-lg text-white">
                        <Sparkles size={16} />
                      </div>

                      <div className="flex flex-col items-start w-full">
                        <div className="bg-[#131e40] border border-purple-800/40 text-purple-100 p-4 rounded-2xl rounded-tl-none text-xs sm:text-sm leading-relaxed shadow-lg w-full">
                          {/* Mentor Header */}
                          <div className="flex items-center justify-between pb-2 border-b border-purple-800/40 mb-2.5 bg-purple-950/60 px-3 py-1.5 rounded-xl border border-purple-700/30">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-extrabold text-amber-300">
                                👨‍🏫 Infinity Study AI Mentor
                              </span>
                            </div>
                            <span className="text-[10px] text-purple-300/70 font-mono">{msg.timestamp}</span>
                          </div>

                          {/* Markdown & Code Content */}
                          <FormattedText content={msg.text} />

                          {/* Render Interactive Quiz Card if present */}
                          {(() => {
                            const quizData = parseQuizFromMessage(msg.text);
                            return quizData ? (
                              <InteractiveQuizCard quizData={quizData} onAskNewTopic={handleStartQuizPrompt} />
                            ) : null;
                          })()}

                          {/* Render PYQ Paper Download Button if PYQ discussed */}
                          {/pyq|previous year|board paper|most repeated|question paper/i.test(msg.text) && (
                            <div className="mt-3 p-3 bg-[#18133b] border border-blue-500/40 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2">
                              <div className="text-xs">
                                <span className="font-bold text-blue-200 block">CBSE PYQs & Most Repeated Questions Paper</span>
                                <span className="text-[11px] text-blue-300/80">Class 10 & 12 board exam analysis paper with model solutions.</span>
                              </div>
                              <button
                                onClick={() => {
                                  import('../lib/pdfUtils').then(m => m.generateCbsePyqPdf(selectedGrade));
                                }}
                                className="shrink-0 py-2 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 shadow"
                              >
                                <FileText size={14} />
                                <span>Download PYQ PDF</span>
                              </button>
                            </div>
                          )}

                          {/* Action Toolbar on AI message */}
                          <div className="mt-3 pt-2 border-t border-purple-800/40 flex items-center justify-between text-xs text-purple-300 flex-wrap gap-2">
                            <div className="flex items-center space-x-2 flex-wrap gap-1.5">
                              {/* 1. Listen */}
                              <button
                                onClick={() => handleSpeak(msg.text)}
                                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 border border-purple-700/30 transition cursor-pointer"
                                title="Listen to AI Explanation"
                              >
                                <Volume2 size={13} className="text-purple-300" />
                                <span className="text-[11px] font-bold">Listen</span>
                              </button>

                              {/* 2. Copy Notes */}
                              <button
                                onClick={() => handleCopy(msg.id, msg.text)}
                                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 border border-purple-700/30 transition cursor-pointer"
                                title="Copy Notes to Clipboard"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check size={13} className="text-emerald-400" />
                                    <span className="text-[11px] font-bold text-emerald-300">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={13} className="text-purple-300" />
                                    <span className="text-[11px] font-bold">Copy Notes</span>
                                  </>
                                )}
                              </button>

                              {/* 3. 1-Question Check */}
                              <button
                                onClick={() => handleSend(`Can you give me 1 quick conceptual check question with 4 options to test my understanding of your answer above?`)}
                                disabled={isLoading}
                                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-900/80 text-amber-200 border border-amber-500/40 transition cursor-pointer"
                                title="Generate 1-Question Check to test understanding"
                              >
                                <HelpCircle size={13} className="text-amber-400" />
                                <span className="text-[11px] font-bold">1-Question Check</span>
                              </button>

                              {/* 4. Save to Notes */}
                              <button
                                onClick={() => handleSaveToNotes(msg)}
                                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg transition cursor-pointer ${
                                  savedId === msg.id
                                    ? 'bg-green-600/30 text-green-300 border border-green-500/40'
                                    : 'bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 border border-purple-700/30'
                                }`}
                                title="Save into your Notes workspace"
                              >
                                {savedId === msg.id ? (
                                  <>
                                    <Check size={13} />
                                    <span className="text-[11px] font-bold">Saved!</span>
                                  </>
                                ) : (
                                  <>
                                    <BookmarkPlus size={13} />
                                    <span className="text-[11px] font-bold">Save to Notes</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {msg.text.includes('⚠️') && (
                              <button
                                onClick={handleRetryLast}
                                className="flex items-center space-x-1 text-[11px] text-amber-400 hover:text-amber-300 cursor-pointer"
                              >
                                <RotateCcw size={12} />
                                <span>Retry</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Pulsing Reasoning Indicator when waiting for stream start */}
            {isLoading && !messages[messages.length - 1]?.text && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shrink-0 shadow-lg text-white">
                  <Sparkles size={16} className="animate-spin" />
                </div>
                <div className="bg-[#131e40] border border-purple-800/40 p-3.5 rounded-2xl rounded-tl-none text-xs text-purple-300 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-2 font-medium text-purple-200">
                    Infinity Study AI is formulating response for {selectedGrade}...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Floating Jump to Bottom Button if User Scrolled Up */}
          {!isAtBottom && (
            <button
              onClick={() => scrollToBottom(true)}
              className="absolute bottom-24 right-6 p-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white shadow-xl border border-purple-400/50 transition active:scale-95 flex items-center space-x-1.5 text-xs font-bold z-10 animate-bounce"
              title="Scroll to latest messages"
            >
              <ArrowDown size={14} />
              <span>Scroll to bottom</span>
            </button>
          )}

          {/* File Upload Error Alert Toast */}
          {fileError && (
            <div className="px-4 py-2.5 bg-red-950/90 border-t border-red-500/50 flex items-center justify-between text-xs text-red-200 animate-in fade-in duration-200">
              <div className="flex items-center space-x-2">
                <span className="p-1 rounded bg-red-800 text-white font-bold">⚠️</span>
                <span className="font-medium">{fileError}</span>
              </div>
              <button
                onClick={() => setFileError(null)}
                className="p-1 hover:bg-red-850 rounded text-red-300 hover:text-white transition cursor-pointer"
                title="Dismiss error"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* PDF & Image Parsing Status Bar */}
          {isParsingFile && (
            <div className="px-4 py-2.5 bg-indigo-950/90 border-t border-cyan-500/40 flex items-center space-x-2 text-xs text-cyan-200 animate-pulse">
              <Sparkles size={15} className="animate-spin text-cyan-300" />
              <span className="font-semibold">Extracting and parsing textbook document with PDF.js...</span>
            </div>
          )}

          {/* Attachment Preview Chip above input bar */}
          {attachment && !isParsingFile && (
            <div className="px-4 py-2.5 bg-[#0f1733] border-t border-purple-900/50 flex items-center justify-between text-xs text-purple-200">
              <div className="flex items-center space-x-2.5 overflow-hidden">
                {attachment.previewUrl ? (
                  <img
                    src={attachment.previewUrl}
                    alt="Thumbnail"
                    className="w-8 h-8 object-cover rounded-lg border border-purple-400/40 shadow-sm shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-300 font-bold shrink-0">
                    <FileText size={16} />
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white truncate max-w-[200px] sm:max-w-[280px]">
                      {attachment.name}
                    </span>
                    {attachment.pageCount && (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-600/50 text-[10px] text-cyan-300 font-bold">
                        {attachment.pageCount} Pages
                      </span>
                    )}
                    {attachment.size && (
                      <span className="text-[10px] text-purple-300/70 font-mono hidden sm:inline">
                        {(attachment.size / 1024).toFixed(0)} KB
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-medium">
                    ✓ Attached & ready for AI doubt solving and explanation
                  </span>
                </div>
              </div>
              <button
                onClick={() => setAttachment(null)}
                className="p-1.5 hover:bg-purple-800/60 rounded-full text-purple-300 hover:text-white transition cursor-pointer"
                title="Remove attachment"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Bottom Input Area */}
          <div id="chat-input-container" className="p-3 sm:p-4 bg-[#0b1124] border-t border-purple-900/50">
            <div
              className={`relative flex items-center bg-[#131e40] border rounded-xl transition shadow-inner ${
                isLoading
                  ? 'border-purple-500/80 ring-1 ring-purple-500/40'
                  : 'border-purple-600/40 focus-within:border-purple-400 focus-within:ring-1 focus-within:ring-purple-400/50'
              }`}
            >
              {/* File / Image Upload Button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isStreaming}
                className="ml-2.5 p-2 rounded-lg text-purple-300 hover:text-white hover:bg-purple-800/50 disabled:opacity-40 disabled:cursor-not-allowed transition shrink-0"
                title="Upload textbook photo or PDF doubt"
              >
                <Paperclip size={18} />
              </button>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading || isStreaming}
                placeholder={
                  isLoading || isStreaming
                    ? 'Infinity Study AI is thinking & streaming answer...'
                    : `Ask or speak doubts for ${selectedGrade} math, science, formulas... (Enter or Ctrl+Enter)`
                }
                rows={1}
                className="w-full bg-transparent px-3 py-3 text-xs sm:text-sm text-white placeholder-purple-300/40 focus:outline-none resize-none max-h-24 custom-scrollbar disabled:opacity-50 disabled:cursor-not-allowed"
              />

              {/* Voice Recording Input Button */}
              <VoiceInputButton
                onTranscript={(transcript) => {
                  setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
                }}
                className="mr-1"
                title="Voice recording input: Speak your study question"
              />

              {/* Action Button: Stop or Send */}
              {isLoading ? (
                <button
                  onClick={handleStopGenerating}
                  className="mr-2 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition shrink-0 flex items-center space-x-1.5 cursor-pointer"
                  title="Stop Generating"
                >
                  <Square size={13} className="fill-white" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  onClick={() => handleSend()}
                  disabled={!inputText.trim() && !attachment}
                  className="mr-2 p-2.5 rounded-lg bg-[#4e6ed9] hover:bg-violet-600 disabled:opacity-40 disabled:hover:bg-[#4e6ed9] text-white shadow-md transition shrink-0 flex items-center justify-center cursor-pointer active:scale-95"
                  title="Send Message"
                >
                  <Send size={16} />
                </button>
              )}
            </div>

            <div className="mt-2 text-center flex items-center justify-between text-[11px] text-purple-400/60 px-1">
              <span>📎 Upload textbook photos/PDFs or use 🎙️ voice input</span>
              <div className="flex items-center space-x-2">
                {inputText.trim().length > 0 && (
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                      estimateTokenCount(inputText) > 3000
                        ? 'bg-red-950/80 text-red-300 border border-red-500/40'
                        : 'text-purple-400/70'
                    }`}
                  >
                    ~{estimateTokenCount(inputText)} tokens
                  </span>
                )}
                <span>Press Enter to send · Shift+Enter for new line</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

      {/* Email Export Modal */}
      <EmailExportModal
        isOpen={isOpenEmailModal}
        onClose={() => setIsOpenEmailModal(false)}
        messages={messages}
        user={user}
        selectedGrade={selectedGrade}
      />

      {/* Custom Topic Interactive Quiz Modal */}
      <InteractiveQuizModal
        isOpen={isOpenQuizModal}
        onClose={() => setIsOpenQuizModal(false)}
        selectedGrade={selectedGrade}
        selectedSubject={selectedSubject}
        user={user}
        onSaveToNotes={onSaveNote}
      />

      {/* Revision Flashcards Modal */}
      <FlashcardsModal
        isOpen={isOpenFlashcardsModal}
        onClose={() => setIsOpenFlashcardsModal(false)}
        selectedGrade={selectedGrade}
      />

      {/* Audio Explanation Modal */}
      <AudioExplanationModal
        isOpen={isOpenAudioModal}
        onClose={() => setIsOpenAudioModal(false)}
        selectedGrade={selectedGrade}
      />

      {/* Chapter Summary Modal */}
      <ChapterSummaryModal
        isOpen={isOpenSummaryModal}
        onClose={() => setIsOpenSummaryModal(false)}
        selectedGrade={selectedGrade}
        onSaveNote={onSaveNote}
      />

      {/* Podcast Modal */}
      <PodcastModal
        isOpen={isOpenPodcastModal}
        onClose={() => setIsOpenPodcastModal(false)}
        defaultGrade={selectedGrade}
        defaultSubject={selectedSubject}
        onSaveToNotes={onSaveNote}
      />

      {/* Cartoon Infographics Modal */}
      <InfographicsModal
        isOpen={isOpenInfographicsModal}
        onClose={() => setIsOpenInfographicsModal(false)}
        defaultGrade={selectedGrade}
        defaultSubject={selectedSubject}
        onSaveToNotes={onSaveNote}
      />

      {/* Real-World Application Simulator Modal */}
      <RealWorldSimulatorModal
        isOpen={isOpenRealWorldModal}
        onClose={() => setIsOpenRealWorldModal(false)}
        selectedGrade={selectedGrade}
        selectedSubject={selectedSubject}
        onSaveToNotes={onSaveNote}
      />

      {/* Class Selection Modal for PDF Downloads */}
      <ClassSelectModal
        isOpen={classSelectModalConfig.isOpen}
        onClose={() => setClassSelectModalConfig((prev) => ({ ...prev, isOpen: false }))}
        resourceType={classSelectModalConfig.resourceType}
        initialClass={selectedGrade}
      />
    </div>
  );
};
