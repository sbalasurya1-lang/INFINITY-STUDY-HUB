import React, { useState, useEffect, useRef } from 'react';
import {
  Youtube,
  FileText,
  Download,
  Printer,
  Sparkles,
  Play,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  Volume2,
  VolumeX,
  BookmarkPlus,
  RefreshCw,
  Zap,
  Copy,
  Check,
  Layers,
  ExternalLink,
  Clock,
  Image as ImageIcon,
  Search,
  Star,
  Eye,
  X,
  Tv,
  Compass,
  Award,
  Trash2,
  Upload,
  FileUp,
  MessageSquare,
  Send,
  AlertCircle,
  RotateCcw,
  CheckSquare
} from 'lucide-react';
import { UserProfile } from '../types';
import { FormattedText } from './FormattedText';

interface YouTubeAnalyzerViewProps {
  user: UserProfile;
  selectedGrade: string;
  onSaveNote: (title: string, content: string, subject: string, grade: string) => void;
  onOpenAuth: () => void;
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface Chapter {
  timecode: string;
  title: string;
  detailedExplanation: string;
  keyTerms: KeyTerm[];
  aiImagePrompt?: string;
  imageUrl?: string;
}

export interface ConceptDiagram {
  title: string;
  description: string;
  imageUrl: string;
}

export interface ImportantQA {
  question: string;
  answer: string;
}

export interface QuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VideoAnalysisResult {
  videoId: string;
  videoTitle: string;
  channelName: string;
  durationEstimate: string;
  videoLanguage?: string;
  grade: string;
  subject: string;
  executiveSummary: string;
  keyTakeaways: string[];
  chapters: Chapter[];
  conceptDiagrams: ConceptDiagram[];
  importantQandA: ImportantQA[];
  revisionQuiz: QuizItem[];
  // If analyzing a PDF document
  isPdf?: boolean;
  fileName?: string;
  pageEstimate?: string;
}

export interface CuratedVideo {
  rank: number;
  title: string;
  channel: string;
  duration: string;
  videoId: string;
  whyRecommended: string;
  category: string;
  rating: string;
}

export interface FinderResult {
  topic: string;
  curatedSummary: string;
  videos: CuratedVideo[];
}

/**
 * Robust Regex function to extract the YouTube Video ID from ALL standard formats:
 * - youtu.be/ID
 * - youtube.com/watch?v=ID (including ?feature=...&v=ID)
 * - youtube.com/shorts/ID
 * - youtube.com/embed/ID
 * - youtube.com/v/ID
 * - youtube.com/live/ID
 * - m.youtube.com / music.youtube.com
 * - query params with &v=ID or ?v=ID
 * - standalone 11-char ID
 */
export const extractYouTubeVideoId = (url: string): string | null => {
  if (!url) return null;
  const clean = url.trim();

  // Standalone 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;

  // Standard YouTube domains (watch, shorts, live, embed, v)
  const regExp = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?.*?[&?]v=))([a-zA-Z0-9_-]{11})/i;
  const match = clean.match(regExp);
  if (match && match[1]) return match[1];

  // Secondary search for v= parameter anywhere in URL
  const vMatch = clean.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (vMatch && vMatch[1]) return vMatch[1];

  // Path matches for /shorts/ or /live/ or /embed/
  const pathMatch = clean.match(/(?:\/shorts\/|\/embed\/|\/live\/|\/v\/)([a-zA-Z0-9_-]{11})/i);
  if (pathMatch && pathMatch[1]) return pathMatch[1];

  return null;
};

const DEFAULT_CURATED_VIDEOS: CuratedVideo[] = [
  {
    rank: 1,
    title: 'Atomic Habits for Students: Build Good Habits That Stick',
    channel: 'Ali Abdaal',
    duration: '14:20',
    videoId: 'v4m-K6_K8Cg',
    whyRecommended: 'Breakdown of micro-habits, habit loops, and daily routines designed for academic success.',
    category: 'Personal Growth',
    rating: '4.9/5 ⭐'
  },
  {
    rank: 2,
    title: '3Blue1Brown: But what is a neural network? | Deep learning chapter 1',
    channel: '3Blue1Brown',
    duration: '19:13',
    videoId: 'aircAruvnKk',
    whyRecommended: 'Visualizing neural network weights, biases, and matrix representations with unmatched mathematical intuition.',
    category: 'Computer Science & AI',
    rating: '5.0/5 ⭐'
  },
  {
    rank: 3,
    title: 'Veritasium: The Biggest Misconception About Electricity',
    channel: 'Veritasium',
    duration: '14:38',
    videoId: 'bHIhgxav9LY',
    whyRecommended: 'Deep dive into Poynting vectors, electric fields, and electrical current flow for Physics mastery.',
    category: 'Physics & Science',
    rating: '4.9/5 ⭐'
  },
  {
    rank: 4,
    title: 'Class 10 Physics: Electricity Complete Masterclass',
    channel: 'Physics Wallah',
    duration: '22:10',
    videoId: 'L_LUpnjgPso',
    whyRecommended: 'Ohm\'s law, series and parallel circuits, and power formulas with worked problems.',
    category: 'Science',
    rating: '4.8/5 ⭐'
  },
  {
    rank: 5,
    title: 'Khan Academy: Fractions & Algebra Visual Guide',
    channel: 'Khan Academy',
    duration: '10:45',
    videoId: 'kNYMbeL03X4',
    whyRecommended: 'Step-by-step visual arithmetic and algebraic foundations for students.',
    category: 'Mathematics',
    rating: '4.9/5 ⭐'
  },
  {
    rank: 5,
    title: 'Active Recall & Spaced Repetition Study Routine',
    channel: 'Kharma Medic',
    duration: '12:00',
    videoId: '1uN7N9XnJ0M',
    whyRecommended: 'How memory consolidation works and practical flashcard scheduling.',
    category: 'Memory Science',
    rating: '4.9/5 ⭐'
  }
];

export const YouTubeAnalyzerView: React.FC<YouTubeAnalyzerViewProps> = ({
  user,
  selectedGrade,
  onSaveNote,
  onOpenAuth,
}) => {
  // Mode selection: 'youtube' | 'pdf' | 'finder'
  const [mediaMode, setMediaMode] = useState<'youtube' | 'pdf' | 'finder'>('youtube');
  
  // Right Panel Sub-tab: 'summary' | 'chat' | 'quiz'
  const [analysisSubTab, setAnalysisSubTab] = useState<'summary' | 'chat' | 'quiz'>('summary');

  // YouTube State
  const [videoUrlInput, setVideoUrlInput] = useState(() => {
    return localStorage.getItem('infinity_last_yt_url') || 'https://www.youtube.com/watch?v=v4m-K6_K8Cg';
  });
  const [activeVideoId, setActiveVideoId] = useState<string>('v4m-K6_K8Cg');
  const [transcriptNotes, setTranscriptNotes] = useState('');
  const [showNotesInput, setShowNotesInput] = useState(false);

  // PDF Upload State
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string>('');
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [pdfDragOver, setPdfDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // General Analysis Config
  const [grade, setGrade] = useState(selectedGrade || 'Class 10');
  const [subject, setSubject] = useState('Science');
  const [detailLevel, setDetailLevel] = useState('Comprehensive Study Guide');

  // Status & Progress
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Analysis Result
  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(() => {
    try {
      const saved = localStorage.getItem('infinity_last_yt_analysis');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Localized Media Chat State
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Quiz Interaction State
  const [userQuizAnswers, setUserQuizAnswers] = useState<Record<number, number>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // AI Video Finder State
  const [searchTopic, setSearchTopic] = useState('');
  const [finderLoading, setFinderLoading] = useState(false);
  const [curatedResults, setCuratedResults] = useState<FinderResult | null>(null);

  // TTS State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [savedToNotes, setSavedToNotes] = useState(false);

  // Quick Paste Modal
  const [showQuickPasteModal, setShowQuickPasteModal] = useState(false);
  const [quickPasteText, setQuickPasteText] = useState('');

  // Synchronize initial video ID
  useEffect(() => {
    const extracted = extractYouTubeVideoId(videoUrlInput);
    if (extracted) {
      setActiveVideoId(extracted);
    }
  }, [videoUrlInput]);

  // Persist video URL
  useEffect(() => {
    if (videoUrlInput && videoUrlInput.trim()) {
      localStorage.setItem('infinity_last_yt_url', videoUrlInput);
    }
  }, [videoUrlInput]);

  // Persist analysis result
  useEffect(() => {
    if (analysisResult) {
      try {
        localStorage.setItem('infinity_last_yt_analysis', JSON.stringify(analysisResult));
      } catch (e) {
        console.warn('Could not save analysis result:', e);
      }
    }
  }, [analysisResult]);

  // Clean up PDF object URLs
  useEffect(() => {
    return () => {
      if (pdfPreviewUrl && pdfPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(pdfPreviewUrl);
      }
    };
  }, [pdfPreviewUrl]);

  // Strip markdown and emojis for clean TTS
  const cleanTextForTTS = (text: string): string => {
    return text
      .replace(/[*#_`~>[\]]/g, ' ')
      .replace(/\((https?:\/\/[^)]+)\)/g, '')
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const handleSpeakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = cleanTextForTTS(text);
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Female')));
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // PDF File Upload Handler via FileReader
  const handlePdfFileSelection = (file: File) => {
    if (!file) return;

    // Enforce .pdf extension
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setErrorMsg('Please select a valid .pdf file.');
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('PDF file size exceeds 5MB limit. Please upload a document under 5MB.');
      return;
    }

    setErrorMsg(null);
    setPdfFile(file);

    const blobUrl = URL.createObjectURL(file);
    setPdfPreviewUrl(blobUrl);

    // Read as Data URL with FileReader
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        // Strip data:application/pdf;base64, or any mime prefix
        const base64Clean = dataUrl.replace(/^data:[^;]+;base64,/, '');
        setPdfBase64(base64Clean);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read PDF file. Please try selecting the file again.');
    };
    reader.readAsDataURL(file);
  };

  const handlePdfDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setPdfDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePdfFileSelection(e.dataTransfer.files[0]);
    }
  };

  // Perform Analysis for PDF Document
  const handleAnalyzePdf = async () => {
    if (!pdfBase64 || !pdfFile) {
      setErrorMsg('Please select or upload a PDF document first.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);
    setLoadingStep(0);
    setSavedToNotes(false);
    setUserQuizAnswers({});
    setQuizCompleted(false);
    setChatMessages([]);

    const steps = [
      'Extracting document text, tables, and formula structures...',
      'Synthesizing key educational concepts with Gemini 3.7 Flash...',
      'Structuring chapter summaries, key definitions, and practice Q&As...',
      'Formulating interactive 5-question comprehension quiz...',
      'Finalizing high-yield study notes blueprint...',
    ];

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);

    try {
      const res = await fetch('/api/pdf-analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pdfBase64,
          fileName: pdfFile.name,
          grade,
          subject,
          detailLevel,
        }),
      });

      clearInterval(stepInterval);

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      const formattedResult: VideoAnalysisResult = {
        ...data,
        isPdf: true,
        fileName: pdfFile.name,
        videoId: 'pdf-doc',
        videoTitle: data.documentTitle || pdfFile.name.replace(/\.pdf$/i, ''),
        channelName: data.authorOrSource || 'Uploaded PDF Document',
        durationEstimate: data.pageEstimate || `${Math.ceil(pdfFile.size / 1024 / 50)} pages`,
      };

      setAnalysisResult(formattedResult);
      setAnalysisSubTab('summary');
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('PDF analyzer error:', err);
      setErrorMsg('Failed to process the PDF document. Please ensure it is a valid, readable PDF.');
    } finally {
      setLoading(false);
    }
  };

  // Perform Analysis for YouTube Video
  const handleAnalyzeVideo = async (urlOverride?: string) => {
    const targetUrl = urlOverride || videoUrlInput;
    const extractedId = extractYouTubeVideoId(targetUrl);

    if (!extractedId) {
      setErrorMsg('Please enter a valid YouTube video link (e.g., https://youtu.be/... or youtube.com/watch?v=...)');
      return;
    }

    setActiveVideoId(extractedId);
    setErrorMsg(null);
    setLoading(true);
    setLoadingStep(0);
    setSavedToNotes(false);
    setUserQuizAnswers({});
    setQuizCompleted(false);
    setChatMessages([]);

    const steps = [
      'Listening to the video in its original language (Hindi, Malayalam, Tamil, English...)...',
      'Synthesizing audio explanation cues & concept timeline...',
      'Deeply analyzing core syllabus principles with Infinity Study AI...',
      'Structuring chapter summaries, key definitions, and practice Q&As...',
      'Generating 5-question active recall revision quiz...',
    ];

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);

    try {
      const res = await fetch('/api/youtube-analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl: targetUrl,
          grade,
          subject,
          detailLevel,
          transcriptNotes: transcriptNotes.trim() || undefined,
        }),
      });

      clearInterval(stepInterval);

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data: VideoAnalysisResult = await res.json();
      setAnalysisResult({
        ...data,
        isPdf: false,
        videoId: extractedId,
      });
      setAnalysisSubTab('summary');
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('YouTube Analyzer error:', err);
      setErrorMsg('Could not analyze the YouTube video. Using smart conceptual fallback notes.');

      // Graceful fallback
      const fallbackData: VideoAnalysisResult = {
        videoId: extractedId,
        videoTitle: `YouTube Video Study Guide (${extractedId})`,
        channelName: 'Educational Video Creator',
        durationEstimate: '15 mins',
        grade,
        subject,
        executiveSummary: `This comprehensive study guide synthesizes key academic concepts for YouTube video ${extractedId}. It provides clear explanations, core principles, and review questions.`,
        keyTakeaways: [
          'Master foundational definitions and core mechanisms.',
          'Follow step-by-step worked examples and problem patterns.',
          'Review key terminology to maximize exam marks.',
          'Test yourself with the 5-question active recall revision quiz.'
        ],
        chapters: [
          {
            timecode: '00:00 - 05:00',
            title: 'Foundations & Primary Definitions',
            detailedExplanation: 'Core principles, formulas, and fundamental laws introduced in the lesson.',
            keyTerms: [{ term: 'Key Concept', definition: 'The central theoretical principle governing the topic.' }]
          },
          {
            timecode: '05:00 - 12:00',
            title: 'Worked Examples & Practical Applications',
            detailedExplanation: 'Step-by-step problem breakdown, formula substitution, and practical tips.',
            keyTerms: [{ term: 'Application', definition: 'How this concept applies to solving numericals or exam questions.' }]
          }
        ],
        conceptDiagrams: [],
        importantQandA: [
          {
            question: 'What is the primary formula or law explained in this video?',
            answer: 'The lesson explains core principles and step-by-step problem-solving methods.'
          }
        ],
        revisionQuiz: [
          {
            question: 'What is the most effective approach to mastering this material?',
            options: ['Active recall and spaced repetition practice', 'Passive re-watching', 'Cramming before exams', 'Skipping practice'],
            correctIndex: 0,
            explanation: 'Active recall strengthens long-term memory retention.'
          },
          {
            question: 'How should equations from this lesson be solved?',
            options: ['Systematically with correct SI units and steps', 'By guessing', 'Without writing formulas', 'By skipping steps'],
            correctIndex: 0,
            explanation: 'Showing full steps and SI units prevents silly marks deductions.'
          }
        ]
      };

      setAnalysisResult(fallbackData);
      setAnalysisSubTab('summary');
    } finally {
      setLoading(false);
    }
  };

  // Localized Media Chat Handler
  const handleSendMediaChat = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userText = chatInput.trim();
    const newMsg = {
      sender: 'user' as const,
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/media-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaType: mediaMode === 'pdf' ? 'pdf' : 'youtube',
          mediaTitle: analysisResult?.videoTitle || (mediaMode === 'pdf' ? pdfFile?.name : `YouTube ${activeVideoId}`),
          mediaContext: analysisResult?.executiveSummary || '',
          videoId: activeVideoId,
          pdfBase64: mediaMode === 'pdf' ? pdfBase64 : undefined,
          message: userText,
          history: chatMessages.slice(-6),
          grade,
          subject,
        }),
      });

      const data = await res.json();
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || 'Here is what I found in the study material: review the core summary sections or ask a more specific question.',
          time: data.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (e: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'I ran into an issue analyzing the media for this question. Please try asking again!',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Handle Quiz Option Selection
  const handleSelectQuizOption = (qIdx: number, optIdx: number) => {
    if (quizCompleted) return;
    setUserQuizAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx,
    }));
  };

  // Submit Quiz
  const handleSubmitQuiz = () => {
    if (!analysisResult || !analysisResult.revisionQuiz) return;
    let score = 0;
    analysisResult.revisionQuiz.forEach((q, idx) => {
      if (userQuizAnswers[idx] === q.correctIndex) {
        score += 1;
      }
    });
    setQuizScore(score);
    setQuizCompleted(true);
  };

  // Reset Quiz
  const handleResetQuiz = () => {
    setUserQuizAnswers({});
    setQuizCompleted(false);
    setQuizScore(0);
  };

  // PDF download (shared PDF engine)
  const handleDownloadPDF = async () => {
    if (!analysisResult) return;
    try {
      const { downloadPdf } = await import('../lib/pdfKit');
      const r: any = analysisResult;
      const blocks: any[] = [];
      blocks.push({ t: 'h1', text: 'Summary' }, { t: 'p', text: r.executiveSummary });
      if (r.keyTakeaways?.length) blocks.push({ t: 'h1', text: 'Key takeaways' }, { t: 'bullets', items: r.keyTakeaways, numbered: true });
      if (r.chapters?.length) {
        blocks.push({ t: 'h1', text: 'Section by section' });
        r.chapters.forEach((ch: any, idx: number) => {
          blocks.push({ t: 'h2', text: `${idx + 1}. ${ch.title}${ch.timecode ? `  (${ch.timecode})` : ''}` });
          if (ch.detailedExplanation) blocks.push({ t: 'p', text: ch.detailedExplanation });
          if (ch.keyTerms?.length) blocks.push({ t: 'table', head: ['Key term', 'Meaning'], rows: ch.keyTerms.map((k: any) => [k.term, k.definition]), widths: [1, 3] });
        });
      }
      await downloadPdf(
        {
          title: r.videoTitle || 'Study Notes',
          subtitle: 'Notes written in English from the video',
          kicker: 'Video Notes',
          meta: [`${r.grade || 'CBSE'} · ${r.subject || 'General'}`, `Source: ${r.channelName || 'YouTube'}`, ...(r.videoLanguage && !/english/i.test(r.videoLanguage) ? [`Original language: ${r.videoLanguage}`] : [])],
          blocks,
        },
        `${r.videoTitle || 'Study Notes'} Notes`
      );
    } catch (pdfErr) {
      console.error('PDF Generation Error:', pdfErr);
      alert('Could not create the PDF. Please try again.');
    }
  };

  // Save to Study Notes
  const handleSaveToStudyNotes = () => {
    if (!analysisResult) return;
    if (!user.email) {
      onOpenAuth();
      return;
    }

    const noteContent = `
# ${analysisResult.videoTitle}
**Grade**: ${analysisResult.grade} | **Subject**: ${analysisResult.subject}
**Source**: ${analysisResult.channelName}

## Executive Summary
${analysisResult.executiveSummary}

## Key Takeaways
${analysisResult.keyTakeaways.map((t) => `- ${t}`).join('\n')}

## Detailed Breakdown
${analysisResult.chapters
  .map(
    (c) => `### ${c.title} (${c.timecode})\n${c.detailedExplanation}\n` +
      (c.keyTerms.length ? `**Key Terms**:\n` + c.keyTerms.map((k) => `- **${k.term}**: ${k.definition}`).join('\n') : '')
  )
  .join('\n\n')}
    `.trim();

    onSaveNote(analysisResult.videoTitle, noteContent, analysisResult.subject, analysisResult.grade);
    setSavedToNotes(true);
    setTimeout(() => setSavedToNotes(false), 3000);
  };

  // AI Video Finder Search
  const handleFindVideos = async (queryToUse?: string) => {
    const q = queryToUse !== undefined ? queryToUse : searchTopic;
    if (!q || !q.trim()) {
      setCuratedResults(null);
      return;
    }

    setFinderLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/youtube-finder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, grade: selectedGrade }),
      });

      if (!res.ok) throw new Error('Server returned error response');
      const data: FinderResult = await res.json();
      setCuratedResults(data);
    } catch (err) {
      console.error('Finder error:', err);
      setCuratedResults({
        topic: q,
        curatedSummary: `Top recommended videos curated for "${q}".`,
        videos: DEFAULT_CURATED_VIDEOS,
      });
    } finally {
      setFinderLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="bg-[#0e1733]/90 border border-purple-800/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2.5 mb-2">
              <span className="px-3 py-1 bg-gradient-to-r from-red-600/30 to-purple-600/30 border border-red-500/30 text-red-300 text-xs font-black rounded-full uppercase tracking-wider flex items-center space-x-1.5">
                <Youtube size={14} className="text-red-400" />
                <span>YouTube & PDF AI Analyzer</span>
              </span>
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-bold rounded-full">
                100% Free
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              YouTube Video & PDF Study Guide Workspace
            </h1>
            <p className="text-sm text-purple-200/80 mt-1 max-w-2xl">
              Extract executive summaries, chapter-by-chapter breakdowns, interactive quizzes, and ask questions directly to any educational video or PDF document.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center bg-[#070c1b] p-1.5 rounded-2xl border border-purple-700/50 self-start md:self-auto shadow-inner">
            <button
              type="button"
              onClick={() => setMediaMode('youtube')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                mediaMode === 'youtube'
                  ? 'bg-gradient-to-r from-red-600 to-purple-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Youtube size={15} />
              <span>YouTube Video</span>
            </button>
            <button
              type="button"
              onClick={() => setMediaMode('pdf')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                mediaMode === 'pdf'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <FileUp size={15} />
              <span>Upload PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setMediaMode('finder')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                mediaMode === 'finder'
                  ? 'bg-gradient-to-r from-amber-500 to-purple-600 text-purple-950 shadow-md font-black'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Search size={15} />
              <span>AI Video Finder</span>
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="bg-red-950/80 border-2 border-red-500/60 rounded-2xl p-4 flex items-center justify-between text-red-200 text-xs sm:text-sm animate-in fade-in duration-200">
          <div className="flex items-center space-x-3">
            <AlertCircle size={20} className="text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-red-400 hover:text-white p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Loading Progress State */}
      {loading && (
        <div className="bg-[#0e1733]/95 border-2 border-purple-500 rounded-3xl p-8 backdrop-blur-xl shadow-2xl text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-purple-800 border-t-amber-400 animate-spin" />
            <div className="absolute inset-2 rounded-full border-4 border-pink-700 border-b-cyan-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
            <div className="absolute inset-0 flex items-center justify-center text-amber-400">
              <Sparkles size={22} className="animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-black text-white">
              {mediaMode === 'pdf' ? 'Analyzing PDF Document with Gemini AI...' : 'Analyzing YouTube Video with Infinity Study AI...'}
            </h2>
            <p className="text-xs text-purple-200/90 font-medium max-w-md mx-auto">
              Please wait while we extract core concepts, formulas, chapter notes, and formulate an interactive revision quiz.
            </p>
          </div>

          <div className="max-w-md mx-auto bg-[#070d1f] rounded-full h-2.5 overflow-hidden border border-purple-700/50">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 transition-all duration-500"
              style={{ width: `${Math.min(100, (loadingStep + 1) * 20)}%` }}
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 1 & 2: SPLIT-SCREEN WORKSPACE (Left: Media Viewer, Right: AI Panel) */}
      {/* ========================================================================= */}
      {mediaMode !== 'finder' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* ------------------------------------------------------------- */}
          {/* LEFT COLUMN: Media Viewer (Video or PDF)                       */}
          {/* ------------------------------------------------------------- */}
          <div className="space-y-4">
            {/* YouTube Mode Left Panel */}
            {mediaMode === 'youtube' && (
              <div className="bg-[#0e1733]/90 border border-purple-800/40 rounded-3xl p-5 backdrop-blur-xl shadow-xl space-y-4">
                {/* URL Input Bar */}
                <div className="space-y-2">
                  <label className="text-xs font-black text-purple-200 uppercase tracking-wider flex items-center justify-between">
                    <span>YouTube Video URL</span>
                    <span className="text-[11px] text-purple-400 font-normal">Supports youtu.be, shorts, & embeds</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-red-400">
                        <Youtube size={18} />
                      </div>
                      <input
                        type="text"
                        value={videoUrlInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setVideoUrlInput(val);
                          const extracted = extractYouTubeVideoId(val);
                          if (extracted) {
                            setActiveVideoId(extracted);
                            setErrorMsg(null);
                          } else if (val.trim().length > 0 && (val.includes('http') || val.includes('youtu') || val.includes('.'))) {
                            setErrorMsg('Please enter a valid YouTube URL.');
                          } else {
                            setErrorMsg(null);
                          }
                        }}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full bg-[#070d1f] border border-purple-700/60 focus:border-amber-400 rounded-2xl pl-10 pr-10 py-3 text-xs sm:text-sm text-white placeholder-purple-400/50 outline-none transition font-medium"
                      />
                      {videoUrlInput && (
                        <button
                          type="button"
                          onClick={() => setVideoUrlInput('')}
                          className="absolute inset-y-0 right-3 flex items-center text-purple-400 hover:text-white"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setShowQuickPasteModal(true)}
                      className="px-3 py-3 bg-purple-900/60 hover:bg-purple-800 border border-purple-700/50 text-purple-200 rounded-2xl text-xs font-bold transition flex items-center space-x-1 shrink-0"
                      title="Paste link from clipboard"
                    >
                      <Copy size={15} />
                      <span className="hidden sm:inline">Paste</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAnalyzeVideo()}
                      disabled={loading}
                      className="px-5 py-3 bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white rounded-2xl text-xs font-black shadow-lg hover:shadow-red-500/20 transition flex items-center space-x-1.5 shrink-0 active:scale-95 disabled:opacity-50"
                    >
                      <Sparkles size={15} />
                      <span>Analyze</span>
                    </button>
                  </div>
                </div>

                <p className="-mt-1 text-[11px] text-emerald-300/90 font-medium">
                  🌐 Works with videos in Hindi, Malayalam, Tamil, Telugu, Kannada, Bengali, Marathi, Gujarati, Punjabi, Urdu and more. The summary is always written in English.
                </p>

                {/* Quick Sample Video Pills */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-purple-300/80">Try Sample Lessons:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: '3Blue1Brown: Neural Nets', id: 'aircAruvnKk' },
                      { label: 'Veritasium: Electricity', id: 'bHIhgxav9LY' },
                      { label: 'Physics Wallah: Electricity Masterclass', id: 'L_LUpnjgPso' },
                      { label: 'Khan Academy: Algebra Foundations', id: 'kNYMbeL03X4' },
                      { label: 'Atomic Habits for Students', id: 'v4m-K6_K8Cg' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          const url = `https://www.youtube.com/watch?v=${item.id}`;
                          setVideoUrlInput(url);
                          handleAnalyzeVideo(url);
                        }}
                        className={`text-[11px] px-2.5 py-1 rounded-xl border transition ${
                          activeVideoId === item.id
                            ? 'bg-red-600/30 border-red-500/60 text-white font-bold'
                            : 'bg-purple-950/40 border-purple-800/40 text-purple-300 hover:bg-purple-900/60 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Video Embed Player */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-purple-800/60 bg-black shadow-2xl group">
                  {activeVideoId ? (
                    <>
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?rel=0`}
                        title="YouTube video player"
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                      <a
                        href={`https://www.youtube.com/watch?v=${activeVideoId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute top-2 right-2 z-10 px-2.5 py-1 bg-black/80 hover:bg-red-600 border border-white/20 text-white text-[11px] font-bold rounded-lg backdrop-blur-md opacity-80 group-hover:opacity-100 transition flex items-center space-x-1"
                        title="Open directly on YouTube"
                      >
                        <ExternalLink size={12} />
                        <span>Watch on YouTube</span>
                      </a>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-purple-400 p-6 text-center space-y-2">
                      <Youtube size={48} className="text-red-500/60" />
                      <p className="text-xs">Paste or select a video link to preview the player.</p>
                    </div>
                  )}
                </div>

                {/* Optional Transcript Notes Accordion (CORS Fallback Helper) */}
                <div className="border border-purple-800/40 rounded-2xl p-3 bg-[#070d1f]/60 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowNotesInput(!showNotesInput)}
                    className="w-full flex items-center justify-between text-xs font-bold text-purple-300 hover:text-white transition"
                  >
                    <span className="flex items-center space-x-1.5">
                      <FileText size={14} className="text-amber-400" />
                      <span>Add Custom Video Notes or Transcript (Optional)</span>
                    </span>
                    <span className="text-[11px] text-purple-400">{showNotesInput ? '▲ Hide' : '▼ Expand'}</span>
                  </button>

                  {showNotesInput && (
                    <div className="space-y-2 pt-2 border-t border-purple-800/40">
                      <textarea
                        value={transcriptNotes}
                        onChange={(e) => setTranscriptNotes(e.target.value)}
                        placeholder="Paste video description, chapter timestamps, or key talking points here if YouTube captions are disabled..."
                        className="w-full h-24 bg-[#0a122a] border border-purple-700/50 rounded-xl p-2.5 text-xs text-white placeholder-purple-400/40 focus:outline-none focus:border-amber-400 font-mono resize-none"
                      />
                      <p className="text-[10px] text-purple-400/80">
                        💡 Tip: Providing key points allows the AI to synthesize exact timestamps and formulas even for uncaptioned videos!
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PDF Mode Left Panel */}
            {mediaMode === 'pdf' && (
              <div className="bg-[#0e1733]/90 border border-purple-800/40 rounded-3xl p-5 backdrop-blur-xl shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-purple-200 uppercase tracking-wider flex items-center space-x-1.5">
                    <FileUp size={15} className="text-indigo-400" />
                    <span>Upload & Preview PDF Document</span>
                  </label>
                  <span className="text-[11px] text-amber-300 font-bold">Max 5MB (.pdf)</span>
                </div>

                {/* Dropzone & Upload Button */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setPdfDragOver(true);
                  }}
                  onDragLeave={() => setPdfDragOver(false)}
                  onDrop={handlePdfDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
                    pdfDragOver
                      ? 'border-amber-400 bg-amber-400/10'
                      : pdfFile
                      ? 'border-purple-600 bg-[#070d1f]'
                      : 'border-purple-700/60 bg-[#070d1f]/60 hover:border-purple-500 hover:bg-[#070d1f]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handlePdfFileSelection(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />

                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
                      {pdfFile ? <CheckCircle2 size={24} className="text-green-400" /> : <Upload size={24} />}
                    </div>
                    {pdfFile ? (
                      <div>
                        <p className="text-xs sm:text-sm font-black text-white truncate max-w-xs">{pdfFile.name}</p>
                        <p className="text-[11px] text-purple-300">
                          {(pdfFile.size / 1024 / 1024).toFixed(2)} MB • Ready for AI Analysis
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-white">Click to browse or drag & drop PDF here</p>
                        <p className="text-[11px] text-purple-300/80 mt-0.5">NCERT Textbooks, Question Papers, or Handwritten Notes</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* PDF Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-3 px-4 bg-purple-900/60 hover:bg-purple-800 border border-purple-700/50 text-purple-200 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
                  >
                    <Upload size={14} />
                    <span>{pdfFile ? 'Change PDF File' : 'Select PDF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAnalyzePdf}
                    disabled={!pdfBase64 || loading}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl text-xs font-black shadow-lg hover:shadow-indigo-500/20 transition flex items-center justify-center space-x-1.5 active:scale-95 disabled:opacity-50"
                  >
                    <Sparkles size={14} />
                    <span>Analyze PDF</span>
                  </button>
                </div>

                {/* PDF Preview Frame */}
                {pdfPreviewUrl ? (
                  <div className="h-80 w-full rounded-2xl overflow-hidden border border-purple-800/60 bg-[#070d1f] relative">
                    <object
                      data={pdfPreviewUrl}
                      type="application/pdf"
                      className="w-full h-full rounded-2xl"
                    >
                      <div className="p-6 text-center text-purple-300 space-y-3 flex flex-col items-center justify-center h-full">
                        <FileText size={36} className="text-indigo-400" />
                        <p className="text-xs">
                          {pdfFile?.name} ({(pdfFile ? pdfFile.size / 1024 : 0).toFixed(0)} KB)
                        </p>
                        <a
                          href={pdfPreviewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-purple-800 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition flex items-center space-x-1"
                        >
                          <span>Open PDF in New Window</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    </object>
                  </div>
                ) : (
                  <div className="h-64 w-full rounded-2xl border border-dashed border-purple-800/40 bg-[#070d1f]/40 flex flex-col items-center justify-center text-purple-400 p-6 text-center space-y-2">
                    <FileText size={40} className="text-purple-600" />
                    <p className="text-xs">Select a PDF file above to preview pages and structure.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ------------------------------------------------------------- */}
          {/* RIGHT COLUMN: AI Analysis Panel (Summary, Chat, Quiz)          */}
          {/* ------------------------------------------------------------- */}
          <div className="space-y-4">
            <div className="bg-[#0e1733]/90 border border-purple-800/40 rounded-3xl p-6 backdrop-blur-xl shadow-xl min-h-[580px] flex flex-col">
              {/* Right Panel Sub-tab Headers */}
              <div className="flex items-center justify-between border-b border-purple-800/50 pb-4 mb-5">
                <div className="flex items-center space-x-2 bg-[#070d1f] p-1 rounded-2xl border border-purple-700/50">
                  <button
                    type="button"
                    onClick={() => setAnalysisSubTab('summary')}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      analysisSubTab === 'summary'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    <BookOpen size={14} />
                    <span>Summary & Notes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnalysisSubTab('chat')}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      analysisSubTab === 'chat'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    <MessageSquare size={14} />
                    <span>Chat with Media</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnalysisSubTab('quiz')}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      analysisSubTab === 'quiz'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    <Award size={14} />
                    <span>Generate Quiz</span>
                  </button>
                </div>

                {/* Download / Save Actions */}
                {analysisResult && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleSpeakText(analysisResult.executiveSummary)}
                      className={`p-2 rounded-xl border text-xs font-bold transition ${
                        isSpeaking
                          ? 'bg-amber-500 text-purple-950 border-amber-400 animate-pulse'
                          : 'bg-purple-900/60 hover:bg-purple-800 text-purple-200 border-purple-700/50'
                      }`}
                      title={isSpeaking ? 'Stop voice readout' : 'Read executive summary aloud'}
                    >
                      {isSpeaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveToStudyNotes}
                      className="p-2 bg-purple-900/60 hover:bg-purple-800 border border-purple-700/50 text-purple-200 rounded-xl text-xs font-bold transition"
                      title="Save notes to Infinity Study Notes"
                    >
                      {savedToNotes ? <Check size={15} className="text-green-400" /> : <BookmarkPlus size={15} />}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      className="px-3 py-2 bg-gradient-to-r from-amber-400 to-purple-600 text-purple-950 font-black text-xs rounded-xl shadow hover:brightness-110 transition flex items-center space-x-1"
                      title="Download PDF Study Guide"
                    >
                      <Download size={14} />
                      <span className="hidden sm:inline">Download PDF</span>
                    </button>
                  </div>
                )}
              </div>

              {/* ----------------------------------------------------------- */}
              {/* SUB-TAB 1: Summary & Key Points                             */}
              {/* ----------------------------------------------------------- */}
              {analysisSubTab === 'summary' && (
                <div className="flex-1 space-y-6 overflow-y-auto max-h-[640px] pr-2 custom-scrollbar">
                  {analysisResult ? (
                    <>
                      {/* Document / Video Metadata Banner */}
                      <div className="bg-[#091025] border border-purple-800/40 rounded-2xl p-4 space-y-2">
                        <div className="flex items-center space-x-2 text-[11px] text-amber-300 font-bold">
                          <span className="px-2 py-0.5 bg-amber-400/20 rounded-md border border-amber-400/30">
                            {analysisResult.grade}
                          </span>
                          <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded-md border border-purple-500/30">
                            {analysisResult.subject}
                          </span>
                          <span className="text-purple-400">
                            {analysisResult.isPdf ? `📄 ${analysisResult.durationEstimate}` : `⏱️ ${analysisResult.durationEstimate}`}
                          </span>
                          {!analysisResult.isPdf && analysisResult.videoLanguage && !/^english$/i.test(analysisResult.videoLanguage.trim()) && (
                            <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-300 rounded-md border border-emerald-500/30" title="The video was understood in its original language; this summary is in English.">
                              🌐 {analysisResult.videoLanguage} → English
                            </span>
                          )}
                        </div>
                        <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                          {analysisResult.videoTitle}
                        </h2>
                        <p className="text-xs text-purple-300/80 font-medium">
                          Source: {analysisResult.channelName}
                        </p>
                      </div>

                      {/* Executive Summary Card */}
                      <div className="bg-[#0a122a] border border-purple-700/40 rounded-2xl p-4 sm:p-5 space-y-3 shadow-inner">
                        <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center space-x-2">
                          <BookOpen size={16} />
                          <span>1. Executive Summary</span>
                        </h3>
                        <div className="text-xs sm:text-sm text-purple-100/90 leading-relaxed font-normal">
                          <FormattedText text={analysisResult.executiveSummary} />
                        </div>
                      </div>

                      {/* Key Takeaways Card */}
                      <div className="bg-[#0a122a] border border-purple-700/40 rounded-2xl p-4 sm:p-5 space-y-3 shadow-inner">
                        <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center space-x-2">
                          <CheckCircle2 size={16} />
                          <span>2. Core Exam Takeaways</span>
                        </h3>
                        <div className="grid grid-cols-1 gap-2.5">
                          {analysisResult.keyTakeaways.map((takeaway, idx) => (
                            <div
                              key={idx}
                              className="flex items-start space-x-2.5 p-2.5 bg-[#070d1f] rounded-xl border border-purple-800/40 text-xs sm:text-sm text-purple-100"
                            >
                              <span className="w-5 h-5 rounded-full bg-purple-600/30 border border-purple-500/50 text-amber-300 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <div className="leading-snug">
                                <FormattedText text={takeaway} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Chapter / Section Breakdowns */}
                      <div className="space-y-4">
                        <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center space-x-2">
                          <Layers size={16} />
                          <span>3. Section Breakdown & Key Terminology</span>
                        </h3>

                        {analysisResult.chapters.map((chapter, cIdx) => (
                          <div
                            key={cIdx}
                            className="bg-[#091025] border border-purple-800/50 rounded-2xl p-4 sm:p-5 space-y-3"
                          >
                            <div className="flex items-center justify-between border-b border-purple-800/40 pb-2">
                              <span className="text-xs font-black text-white">
                                {chapter.title}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 bg-purple-900/60 text-purple-300 border border-purple-700/40 rounded-lg font-mono">
                                {chapter.timecode}
                              </span>
                            </div>

                            <div className="text-xs sm:text-sm text-purple-100/90 leading-relaxed font-normal">
                              <FormattedText text={chapter.detailedExplanation} />
                            </div>

                            {/* Key Terms */}
                            {chapter.keyTerms && chapter.keyTerms.length > 0 && (
                              <div className="pt-2 space-y-2 border-t border-purple-900/40">
                                <span className="text-[11px] font-bold text-amber-400">Key Terms & Definitions:</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {chapter.keyTerms.map((kt, kIdx) => (
                                    <div
                                      key={kIdx}
                                      className="p-2.5 bg-[#040816] rounded-xl border border-purple-800/40 space-y-1"
                                    >
                                      <span className="text-xs font-bold text-pink-300 block">{kt.term}</span>
                                      <span className="text-[11px] text-purple-200/90 leading-snug block">{kt.definition}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Important Questions & Answers */}
                      {analysisResult.importantQandA && analysisResult.importantQandA.length > 0 && (
                        <div className="bg-[#0a122a] border border-purple-700/40 rounded-2xl p-4 sm:p-5 space-y-3">
                          <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center space-x-2">
                            <HelpCircle size={16} />
                            <span>4. High-Yield Practice Questions</span>
                          </h3>
                          <div className="space-y-3">
                            {analysisResult.importantQandA.map((qa, qIdx) => (
                              <div key={qIdx} className="p-3 bg-[#070d1f] rounded-xl border border-purple-800/40 space-y-1.5">
                                <p className="text-xs font-black text-amber-300">Q: {qa.question}</p>
                                <p className="text-xs text-purple-100/90 leading-relaxed">A: {qa.answer}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-96 text-center space-y-4 text-purple-300">
                      <div className="w-16 h-16 rounded-3xl bg-purple-900/30 border border-purple-700/40 flex items-center justify-center text-purple-400">
                        <Sparkles size={32} />
                      </div>
                      <div className="space-y-1 max-w-sm">
                        <h3 className="text-sm font-black text-white">No Analysis Generated Yet</h3>
                        <p className="text-xs text-purple-400">
                          {mediaMode === 'pdf'
                            ? 'Upload a PDF document on the left and click "Analyze PDF" to generate notes.'
                            : 'Paste a YouTube video URL on the left and click "Analyze" to extract study notes.'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ----------------------------------------------------------- */}
              {/* SUB-TAB 2: Chat with Document / Video                       */}
              {/* ----------------------------------------------------------- */}
              {analysisSubTab === 'chat' && (
                <div className="flex-1 flex flex-col space-y-4 max-h-[640px]">
                  <div className="bg-[#091025] border border-purple-800/40 rounded-2xl p-3 text-xs text-purple-200 flex items-center justify-between">
                    <span>
                      Chatting about:{' '}
                      <strong className="text-amber-300">
                        {analysisResult?.videoTitle || (mediaMode === 'pdf' ? pdfFile?.name || 'Uploaded PDF' : `YouTube Video ${activeVideoId}`)}
                      </strong>
                    </span>
                    <span className="text-[10px] text-purple-400">Grounded in Media</span>
                  </div>

                  {/* Chat Messages List */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2 min-h-[320px] max-h-[420px] custom-scrollbar">
                    {chatMessages.length === 0 && (
                      <div className="flex flex-col items-center justify-center h-64 text-center space-y-3 text-purple-300">
                        <MessageSquare size={36} className="text-purple-600" />
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-white">Ask anything about this {mediaMode === 'pdf' ? 'PDF' : 'video'}!</p>
                          <p className="text-[11px] text-purple-400 max-w-xs">
                            Try asking for formula derivations, step-by-step explanations, or specific timestamp topics.
                          </p>
                        </div>

                        {/* Suggested Prompt Chips */}
                        <div className="flex flex-wrap justify-center gap-1.5 max-w-md pt-2">
                          {[
                            'Summarize the top 3 core points',
                            'What are common exam questions on this?',
                            'Explain the formulas with units',
                            'Simplify the main concept for revision'
                          ].map((chip, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setChatInput(chip);
                              }}
                              className="text-[11px] px-2.5 py-1 bg-purple-900/40 hover:bg-purple-800 border border-purple-700/40 text-purple-200 rounded-xl transition"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {chatMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                            msg.sender === 'user'
                              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-none shadow-md'
                              : 'bg-[#091025] border border-purple-800/50 text-purple-100 rounded-bl-none shadow-inner'
                          }`}
                        >
                          <p className="whitespace-pre-line">{msg.text}</p>
                        </div>
                        <span className="text-[10px] text-purple-400/70 mt-1 px-1">{msg.time}</span>
                      </div>
                    ))}

                    {chatLoading && (
                      <div className="flex items-center space-x-2 text-xs text-amber-300 font-bold p-2 bg-[#091025] rounded-xl border border-purple-800/40 w-max animate-pulse">
                        <Sparkles size={14} className="animate-spin" />
                        <span>Analyzing media context...</span>
                      </div>
                    )}
                  </div>

                  {/* Chat Input Field */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendMediaChat();
                    }}
                    className="flex items-center gap-2 pt-2 border-t border-purple-800/40"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder={`Ask a question about this ${mediaMode === 'pdf' ? 'document' : 'video'}...`}
                      className="flex-1 bg-[#070d1f] border border-purple-700/50 focus:border-amber-400 rounded-2xl px-4 py-3 text-xs text-white placeholder-purple-400/50 outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || chatLoading}
                      className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-2xl text-xs font-bold transition disabled:opacity-50 shadow-md"
                    >
                      <Send size={16} />
                    </button>
                  </form>
                </div>
              )}

              {/* ----------------------------------------------------------- */}
              {/* SUB-TAB 3: Generate Quiz & Interactive MCQs                 */}
              {/* ----------------------------------------------------------- */}
              {analysisSubTab === 'quiz' && (
                <div className="flex-1 space-y-5 overflow-y-auto max-h-[640px] pr-2 custom-scrollbar">
                  {analysisResult?.revisionQuiz && analysisResult.revisionQuiz.length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
                        <div>
                          <h3 className="text-sm font-black text-white flex items-center space-x-2">
                            <Award size={18} className="text-amber-400" />
                            <span>5-Question Active Recall Quiz</span>
                          </h3>
                          <p className="text-[11px] text-purple-300">
                            Derived strictly from the active {mediaMode === 'pdf' ? 'PDF document' : 'YouTube video'}.
                          </p>
                        </div>

                        {quizCompleted && (
                          <div className="flex items-center space-x-2">
                            <span className="px-3 py-1 bg-amber-400 text-purple-950 text-xs font-black rounded-xl shadow">
                              Score: {quizScore} / {analysisResult.revisionQuiz.length}
                            </span>
                            <button
                              type="button"
                              onClick={handleResetQuiz}
                              className="p-1.5 bg-purple-900 text-purple-200 rounded-xl hover:bg-purple-800 transition"
                              title="Retake Quiz"
                            >
                              <RotateCcw size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Quiz Question Cards */}
                      {analysisResult.revisionQuiz.map((q, qIdx) => {
                        const selectedOpt = userQuizAnswers[qIdx];
                        const isAnswered = selectedOpt !== undefined;
                        const isCorrect = selectedOpt === q.correctIndex;

                        return (
                          <div
                            key={qIdx}
                            className="bg-[#091025] border border-purple-800/50 rounded-2xl p-4 space-y-3"
                          >
                            <div className="flex items-start space-x-2">
                              <span className="w-6 h-6 rounded-full bg-purple-800/60 border border-purple-600/60 text-amber-300 font-black text-xs flex items-center justify-center shrink-0">
                                {qIdx + 1}
                              </span>
                              <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                                {q.question}
                              </p>
                            </div>

                            {/* Options */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                              {q.options.map((opt, optIdx) => {
                                const isThisSelected = selectedOpt === optIdx;
                                let btnStyle = 'bg-[#040816] border-purple-800/40 text-purple-200 hover:border-purple-600';

                                if (quizCompleted || isAnswered) {
                                  if (optIdx === q.correctIndex) {
                                    btnStyle = 'bg-green-950/70 border-green-500 text-green-200 font-bold';
                                  } else if (isThisSelected && !isCorrect) {
                                    btnStyle = 'bg-red-950/70 border-red-500 text-red-200';
                                  }
                                } else if (isThisSelected) {
                                  btnStyle = 'bg-purple-800/80 border-amber-400 text-white font-bold';
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    onClick={() => handleSelectQuizOption(qIdx, optIdx)}
                                    className={`text-left p-3 rounded-xl border text-xs transition flex items-center justify-between ${btnStyle}`}
                                  >
                                    <span className="leading-snug">{opt}</span>
                                    {quizCompleted && optIdx === q.correctIndex && (
                                      <CheckCircle2 size={15} className="text-green-400 shrink-0 ml-2" />
                                    )}
                                    {quizCompleted && isThisSelected && !isCorrect && (
                                      <X size={15} className="text-red-400 shrink-0 ml-2" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Explanation Reveal */}
                            {(quizCompleted || isAnswered) && (
                              <div className="p-2.5 bg-[#070d1f] rounded-xl border border-purple-900/60 text-[11px] text-purple-200 space-y-1">
                                <span className="font-bold text-amber-300">Explanation:</span>
                                <p>{q.explanation}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Submit Button */}
                      {!quizCompleted && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={handleSubmitQuiz}
                            disabled={Object.keys(userQuizAnswers).length === 0}
                            className="w-full py-3 bg-gradient-to-r from-amber-400 to-purple-600 text-purple-950 font-black text-xs rounded-2xl shadow-lg hover:brightness-110 transition disabled:opacity-50"
                          >
                            Submit Answers & Check Score ({Object.keys(userQuizAnswers).length}/{analysisResult.revisionQuiz.length} answered)
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-80 text-center space-y-3 text-purple-300">
                      <Award size={36} className="text-purple-600" />
                      <div className="space-y-1 max-w-sm">
                        <h3 className="text-sm font-black text-white">No Quiz Available Yet</h3>
                        <p className="text-xs text-purple-400">
                          Analyze a video or PDF first to generate a customized 5-question multiple choice revision quiz.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: AI YOUTUBE VIDEO FINDER (Topic Search Assistant)                  */}
      {/* ========================================================================= */}
      {mediaMode === 'finder' && (
        <div className="bg-[#0e1733]/90 border border-purple-800/40 rounded-3xl p-6 backdrop-blur-xl shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-800/40 pb-5">
            <div>
              <h2 className="text-lg font-black text-white flex items-center space-x-2">
                <Search size={20} className="text-amber-400" />
                <span>Curated Educational Video Finder</span>
              </h2>
              <p className="text-xs text-purple-200/80 mt-0.5">
                Find the top 10 highest-rated CBSE and student masterclass lessons for any concept or syllabus chapter.
              </p>
            </div>

            {/* Finder Search Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFindVideos();
              }}
              className="flex items-center gap-2 max-w-md w-full"
            >
              <input
                type="text"
                value={searchTopic}
                onChange={(e) => setSearchTopic(e.target.value)}
                placeholder="Search topic (e.g. Physics Electricity, Math Triangles, Atomic Habits)..."
                className="flex-1 bg-[#070d1f] border border-purple-700/50 focus:border-amber-400 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-purple-400/50 outline-none"
              />
              <button
                type="submit"
                disabled={finderLoading}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-purple-600 text-purple-950 font-black text-xs rounded-2xl shadow hover:brightness-110 transition disabled:opacity-50 shrink-0"
              >
                {finderLoading ? 'Searching...' : 'Find Videos'}
              </button>
            </form>
          </div>

          {/* Curated Video Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(curatedResults?.videos || DEFAULT_CURATED_VIDEOS).map((video) => (
              <div
                key={video.videoId}
                className="bg-[#091025] border border-purple-800/50 rounded-2xl p-4 space-y-3 flex flex-col justify-between hover:border-purple-500 transition group"
              >
                <div className="space-y-2">
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-purple-800/40">
                    <iframe
                      src={`https://www.youtube.com/embed/${video.videoId}`}
                      title={video.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-purple-300">
                    <span className="font-bold text-amber-300">{video.channel}</span>
                    <span className="font-mono">{video.duration}</span>
                  </div>

                  <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug">
                    {video.title}
                  </h3>

                  <p className="text-[11px] text-purple-200/80 line-clamp-2">
                    {video.whyRecommended}
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const url = `https://www.youtube.com/watch?v=${video.videoId}`;
                      setVideoUrlInput(url);
                      setActiveVideoId(video.videoId);
                      setMediaMode('youtube');
                      handleAnalyzeVideo(url);
                    }}
                    className="flex-1 py-2 bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white rounded-xl text-xs font-black shadow transition flex items-center justify-center space-x-1"
                  >
                    <Sparkles size={13} />
                    <span>Generate Notes</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Paste Modal */}
      {showQuickPasteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0e1733] border-2 border-purple-500 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-800/60 pb-3">
              <h2 className="text-sm font-black text-amber-300 flex items-center space-x-2">
                <Copy size={16} />
                <span>Paste YouTube Video Link</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowQuickPasteModal(false)}
                className="text-purple-400 hover:text-white p-1"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-purple-200 leading-relaxed">
              Paste your YouTube link below or press <kbd className="bg-purple-900 border border-purple-600 px-1.5 py-0.5 rounded text-amber-300 font-mono text-[11px]">Ctrl+V</kbd> / <kbd className="bg-purple-900 border border-purple-600 px-1.5 py-0.5 rounded text-amber-300 font-mono text-[11px]">Cmd+V</kbd>:
            </p>

            <input
              type="text"
              autoFocus
              value={quickPasteText}
              onChange={(e) => setQuickPasteText(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-[#070d1f] text-white p-3 rounded-xl border border-purple-600 focus:border-amber-400 focus:outline-none text-xs sm:text-sm font-medium"
            />

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowQuickPasteModal(false)}
                className="px-4 py-2 bg-purple-900/60 hover:bg-purple-800 text-purple-200 text-xs font-bold rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (quickPasteText.trim()) {
                    setVideoUrlInput(quickPasteText.trim());
                    setShowQuickPasteModal(false);
                    setErrorMsg(null);
                  }
                }}
                className="px-5 py-2 bg-gradient-to-r from-amber-400 to-purple-600 text-purple-950 font-black text-xs rounded-xl shadow-lg hover:brightness-110 transition"
              >
                Apply Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
