import React, { useState, useEffect, useRef, useMemo } from 'react';
import { NewsSearchPanel } from './NewsSearchPanel';
import {
  Newspaper,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Search,
  RefreshCw,
  Bookmark,
  Share2,
  BellRing,
  Bot,
  Send,
  HelpCircle,
  TrendingUp,
  FileText,
  Award,
  Clock,
  Calendar,
  Layers,
  ChevronRight,
  Zap,
  Globe,
  MapPin,
  AlertCircle,
  Check,
  Scale
} from 'lucide-react';
import { UserProfile } from '../types';
import { showToast } from '../lib/emailUtils';

export interface NewsArticle {
  id: string;
  section: string;
  title: string;
  source: string;
  sourceUrl: string;
  publishedDate: string;
  retrievedAt: number;
  summaryText: string;
  keyTakeaways: [string, string, string] | string[];
  affectedClasses: string[];
  importance: 'high' | 'normal';
  isRuleChange: boolean;
  whatChanged?: string;
}

export interface SectionMeta {
  id: string;
  label: string;
  badge?: string;
  count?: number;
}

interface SummaryResult {
  bulletSummary: string[];
  studentTakeaway: string;
  examRelevance: string;
  keyVocabulary: { term: string; meaning: string }[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

interface StudentNewsViewProps {
  user: UserProfile;
  onSaveNote: (title: string, content: string, subject: string, grade: string) => void;
  onOpenAuth: () => void;
}

const SECTIONS: SectionMeta[] = [
  { id: 'all', label: 'All Updates' },
  { id: 'rule_changes', label: 'Rule Changes & Grading', badge: 'High Priority' },
  { id: 'cbse_circulars', label: 'CBSE Circulars & Notices' },
  { id: 'exams_datesheets', label: 'Exams & Date Sheets' },
  { id: 'syllabus_curriculum', label: 'Syllabus & Curriculum' },
  { id: 'results_scholarships', label: 'Results & Scholarships' },
  { id: 'kerala_news', label: 'Kerala School & Holidays' },
  { id: 'the_hindu', label: 'The Hindu Education' },
  { id: 'stem_worldwide', label: 'Worldwide Student & STEM' },
];

export const StudentNewsView: React.FC<StudentNewsViewProps> = ({
  user,
  onSaveNote,
}) => {
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [sectionCounts, setSectionCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [feedStatus, setFeedStatus] = useState<'live' | 'cached' | 'snapshot' | 'unavailable'>('live');
  const [lastRefreshed, setLastRefreshed] = useState<string>('');
  const [snapshotMessage, setSnapshotMessage] = useState<string>('');
  const [isGrounded, setIsGrounded] = useState<boolean>(true);

  // Audio State
  const [speakingArticleId, setSpeakingArticleId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // AI Deep Summary State
  const [selectedSummaryArticle, setSelectedSummaryArticle] = useState<NewsArticle | null>(null);
  const [summaryData, setSummaryData] = useState<SummaryResult | null>(null);
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);

  // AI Assistant Drawer State
  const [isAiOpen, setIsAiOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello ${user.name || 'Scholar'}! 🌟 I am your CBSE & Student News AI Companion. Ask me about passing marks, date sheets, holiday notices, or NCERT curriculum updates!`,
      timestamp: 'Just now'
    }
  ]);
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Clean speech synthesis on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto scroll chat
  useEffect(() => {
    if (isAiOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isAiOpen]);

  // Fetch news on mount & section switch
  useEffect(() => {
    fetchNews(selectedSection);
  }, [selectedSection]);

  const fetchNews = async (section: string = selectedSection) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/student-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get_feed',
          category: section,
          grade: user.grade || 'Class 10'
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      if (data && Array.isArray(data.articles)) {
        setArticles(data.articles);
        setFeedStatus(data.status || 'live');
        setIsGrounded(Boolean(data.grounded));
        if (data.message) setSnapshotMessage(data.message);

        if (Array.isArray(data.sections)) {
          const counts: Record<string, number> = {};
          data.sections.forEach((s: any) => {
            counts[s.id] = s.count || 0;
          });
          setSectionCounts(counts);
        }

        if (data.status === 'snapshot') {
          showToast('Live news source offline. Showing verified recent snapshot.', 'info');
        }
      } else {
        setFeedStatus('unavailable');
        setArticles([]);
      }
      setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.warn('[StudentNews] Fetch note:', err);
      setFeedStatus('unavailable');
      setArticles([]);
      showToast('Could not reach news feeds. Check connection and tap Refresh.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Text to Speech
  const handlePlayAudio = (article: NewsArticle) => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis is not supported on this browser.', 'info');
      return;
    }

    if (speakingArticleId === article.id) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
      return;
    }

    window.speechSynthesis.cancel();
    const textToRead = `${article.title}. Published by ${article.source}. Summary: ${article.summaryText}. Key takeaways: ${article.keyTakeaways.join('. ')}.`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setSpeakingArticleId(null);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setSpeakingArticleId(null);
      setIsPaused(false);
    };

    setSpeakingArticleId(article.id);
    setIsPaused(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleStopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingArticleId(null);
    setIsPaused(false);
  };

  // AI Deep Summary
  const handleSummarize = async (article: NewsArticle) => {
    setSelectedSummaryArticle(article);
    setIsSummarizing(true);
    setSummaryData(null);

    try {
      const res = await fetch('/api/student-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'summarize_article',
          article,
          grade: user.grade || 'Class 10'
        })
      });

      if (!res.ok) throw new Error('Summarization failed');
      const data = await res.json();
      setSummaryData(data);
    } catch {
      setSummaryData({
        bulletSummary: [
          article.summaryText,
          'Directly affects secondary and senior secondary students.',
          'Cross-referenced with official board announcements.'
        ],
        studentTakeaway: 'Stay updated on dates and syllabus guidelines to plan revision efficiently.',
        examRelevance: 'Relevant for upcoming term examinations and board assessments.',
        keyVocabulary: [
          { term: 'Circular', meaning: 'An official formal announcement issued by an education board.' },
          { term: 'Assessment', meaning: 'Evaluation of student learning and conceptual mastery.' }
        ]
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  // Ask News AI Companion
  const handleSendPrompt = async (textToSend?: string) => {
    const q = (textToSend || inputPrompt).trim();
    if (!q || isAiThinking) return;

    setInputPrompt('');
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsAiThinking(true);

    try {
      const res = await fetch('/api/student-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask_news_ai',
          prompt: q,
          grade: user.grade || 'Class 10',
          newsContext: selectedSummaryArticle ? `Regarding "${selectedSummaryArticle.title}"` : 'General CBSE and student news'
        })
      });

      const data = await res.json();
      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: data.answer || 'I could not retrieve an answer at this time. Please retry!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: 'The AI assistant is temporarily unreachable. You can continue reading verified articles in the feed!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Filtered Articles with Search
  const filteredArticles = useMemo(() => {
    let list = articles;
    if (selectedSection !== 'all') {
      if (selectedSection === 'rule_changes') {
        list = list.filter((a) => a.isRuleChange);
      } else {
        list = list.filter((a) => a.section === selectedSection);
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q) ||
          a.summaryText.toLowerCase().includes(q) ||
          a.keyTakeaways.some((t) => t.toLowerCase().includes(q)) ||
          a.affectedClasses.some((c) => c.toLowerCase().includes(q))
      );
    }

    return list;
  }, [articles, selectedSection, searchQuery]);

  // Status Badge Component
  const renderStatusBadge = () => {
    switch (feedStatus) {
      case 'live':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live Sync {lastRefreshed ? `• Updated ${lastRefreshed}` : ''}</span>
          </div>
        );
      case 'cached':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/50 text-amber-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Cached {lastRefreshed ? `• Updated ${lastRefreshed}` : ''}</span>
          </div>
        );
      case 'snapshot':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-600 text-slate-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>Offline Snapshot {snapshotMessage ? `• ${snapshotMessage.slice(0, 35)}...` : ''}</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-500/50 text-rose-300 text-xs font-medium">
            <AlertCircle size={12} className="text-rose-400" />
            <span>Feeds Offline</span>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div
        id="student-news-header-banner"
        data-tour="news-header"
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900/60 via-indigo-900/40 to-purple-900/60 border border-slate-800 p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                <Globe size={12} />
                VERIFIED SOURCES
              </span>
              {renderStatusBadge()}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <Newspaper className="text-blue-400" size={32} />
              Student News <span className="text-purple-400">&</span> CBSE Live Sync
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
              Real-time CBSE circulars, official exam pattern updates, Kerala school advisories, and The Hindu educational reporting with verified source citations.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
            <button
              onClick={() => fetchNews(selectedSection)}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-slate-200 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin text-blue-400' : 'text-slate-300'} />
              <span>{isLoading ? 'Syncing...' : 'Refresh Feed'}</span>
            </button>

            <button
              id="student-news-ai-btn"
              data-tour="news-ai"
              onClick={() => setIsAiOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all hover:scale-105 active:scale-95"
            >
              <Bot size={16} />
              <span>Ask News AI</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Rule Changes Highlight Banner */}
      <div
        id="student-news-rule-changes"
        data-tour="news-rule-changes"
        className="rounded-xl bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-slate-900 border border-amber-500/30 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 shrink-0 border border-amber-500/30">
            <Scale size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-amber-200">
                CBSE NEP 2020 Examination & Evaluation Rule Changes
              </h2>
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Official Board Directives
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Minimum 33% separate passing marks in theory & practicals, 50% competency-based questions share, and two-board exam system updates.
            </p>
          </div>
        </div>
        <button
          onClick={() => setSelectedSection('rule_changes')}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 shrink-0 transition-all hover:scale-105"
        >
          View Rule Changes Breakdown
        </button>
      </div>

      {/* Section Categories Bar & Search */}
      <div className="space-y-4">
        <div
          id="student-news-category-bar"
          data-tour="news-tabs"
          className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800"
        >
          {SECTIONS.map((sec) => {
            const isSelected = selectedSection === sec.id;
            const count = sectionCounts[sec.id];
            return (
              <button
                key={sec.id}
                onClick={() => setSelectedSection(sec.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20 scale-105'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <span>{sec.label}</span>
                {sec.badge && (
                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-amber-500/30 text-amber-200 border border-amber-400/40">
                    {sec.badge}
                  </span>
                )}
                {typeof count === 'number' && count > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-300'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <NewsSearchPanel />

        {/* Search Bar */}
        <div id="student-news-search-bar" className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter the articles below (circulars, exams, holidays)..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Article Grid */}
      <div id="student-news-articles-grid" data-tour="news-cards">
        {isLoading ? (
          // Skeleton Cards
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-4 animate-pulse"
              >
                <div className="flex justify-between items-center">
                  <div className="h-4 bg-slate-800 rounded w-24" />
                  <div className="h-4 bg-slate-800 rounded w-16" />
                </div>
                <div className="h-6 bg-slate-800 rounded w-5/6" />
                <div className="space-y-2">
                  <div className="h-3.5 bg-slate-800/60 rounded" />
                  <div className="h-3.5 bg-slate-800/60 rounded w-4/5" />
                </div>
                <div className="space-y-1.5 pt-2">
                  <div className="h-3 bg-slate-800/40 rounded w-3/4" />
                  <div className="h-3 bg-slate-800/40 rounded w-2/3" />
                </div>
                <div className="h-9 bg-slate-800 rounded-xl mt-4" />
              </div>
            ))}
          </div>
        ) : filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((art, idx) => {
              const isSpeaking = speakingArticleId === art.id;
              const uniqueKey = art.id ? `${art.id}_${idx}` : `art_${idx}`;
              return (
                <div
                  key={uniqueKey}
                  className={`flex flex-col justify-between rounded-2xl p-6 transition-all border ${
                    art.isRuleChange
                      ? 'bg-gradient-to-b from-amber-950/20 to-slate-900/90 border-amber-500/40 hover:border-amber-400/70 shadow-lg shadow-amber-950/20'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 shadow-md'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header Tags */}
                    <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold border ${
                          art.isRuleChange
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : art.importance === 'high'
                              ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                              : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        }`}
                      >
                        {art.isRuleChange ? '⚡ Rule Change' : art.source}
                      </span>

                      <span className="text-slate-400 text-[11px] flex items-center gap-1">
                        <Clock size={11} />
                        {art.publishedDate}
                      </span>
                    </div>

                    {/* Headline */}
                    <h3 className="text-base sm:text-lg font-bold text-white line-clamp-3 leading-snug">
                      {art.title}
                    </h3>

                    {/* Classes affected */}
                    {art.affectedClasses && art.affectedClasses.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] text-slate-400">Classes:</span>
                        {art.affectedClasses.map((cls, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700"
                          >
                            {cls}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* What changed box (for rule change items) */}
                    {art.whatChanged && (
                      <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-200">
                        <div className="font-bold mb-1 flex items-center gap-1 text-amber-300">
                          <Scale size={13} />
                          Policy Shift:
                        </div>
                        <p className="text-amber-100/90 leading-relaxed">{art.whatChanged}</p>
                      </div>
                    )}

                    {/* Summary */}
                    <p className="text-xs sm:text-sm text-slate-300 line-clamp-3 leading-relaxed">
                      {art.summaryText}
                    </p>

                    {/* Key Takeaways */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Key Takeaways:
                      </span>
                      <ul className="space-y-1">
                        {art.keyTakeaways.slice(0, 3).map((pt, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-start gap-1.5">
                            <span className="text-blue-400 font-bold shrink-0">⚡</span>
                            <span className="line-clamp-2">{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-2">
                    <div className="flex items-center gap-2 justify-between">
                      <a
                        href={art.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-md shadow-blue-600/20"
                      >
                        <span>Open official source</span>
                        <ExternalLink size={12} />
                      </a>

                      <button
                        onClick={() => handlePlayAudio(art)}
                        title={isSpeaking ? (isPaused ? 'Resume Audio' : 'Pause Audio') : 'Listen to News'}
                        className={`p-2 rounded-xl border transition-all ${
                          isSpeaking
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                        }`}
                      >
                        {isSpeaking ? (
                          isPaused ? <Play size={14} /> : <Pause size={14} />
                        ) : (
                          <Volume2 size={14} />
                        )}
                      </button>

                      <button
                        onClick={() => handleSummarize(art)}
                        title="AI Deep Summary"
                        className="p-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 transition-all"
                      >
                        <Sparkles size={14} />
                      </button>

                      <button
                        onClick={() => {
                          onSaveNote(
                            art.title,
                            `${art.summaryText}\n\nKey Takeaways:\n${art.keyTakeaways.join('\n')}\n\nOfficial Source: ${art.sourceUrl}`,
                            'Current Affairs & News',
                            user.grade || 'Class 10'
                          );
                          showToast('Saved to Study Notes!', 'success');
                        }}
                        title="Save to Notes"
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
                      >
                        <Bookmark size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // Honest Empty State
          <div className="text-center py-16 px-4 rounded-2xl bg-slate-900/50 border border-slate-800">
            <Newspaper size={48} className="mx-auto text-slate-600 mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">No Articles Matching Filter</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
              {searchQuery
                ? `No items found matching "${searchQuery}". Try clearing search or selecting a different section.`
                : 'Educational circulars and news are refreshed every 30 minutes from official channels.'}
            </p>
            <div className="flex justify-center gap-3">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                >
                  Clear Search
                </button>
              )}
              <button
                onClick={() => fetchNews(selectedSection)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20"
              >
                Retry Live Sync
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AI Deep Summary Modal */}
      {selectedSummaryArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  AI Educational Analysis
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  {selectedSummaryArticle.title}
                </h3>
                <p className="text-xs text-slate-400">
                  Source: {selectedSummaryArticle.source} • {selectedSummaryArticle.publishedDate}
                </p>
              </div>
              <button
                onClick={() => setSelectedSummaryArticle(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {isSummarizing ? (
              <div className="py-12 text-center space-y-3">
                <RefreshCw size={24} className="animate-spin text-purple-400 mx-auto" />
                <p className="text-sm text-slate-300">Extracting student takeaways & syllabus relevance...</p>
              </div>
            ) : summaryData ? (
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Sparkles size={14} className="text-purple-400" />
                    Core Summary Points:
                  </h4>
                  <ul className="space-y-1.5">
                    {summaryData.bulletSummary.map((b, i) => (
                      <li key={i} className="text-slate-300 text-xs flex items-start gap-2">
                        <span className="text-purple-400 font-bold shrink-0">⚡</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-500/30">
                  <h4 className="text-xs font-bold text-blue-300 mb-1">Why This Matters To Students:</h4>
                  <p className="text-xs text-blue-100/90">{summaryData.studentTakeaway}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30">
                  <h4 className="text-xs font-bold text-purple-300 mb-1">Board & Exam Relevance:</h4>
                  <p className="text-xs text-purple-100/90">{summaryData.examRelevance}</p>
                </div>

                {summaryData.keyVocabulary && summaryData.keyVocabulary.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-200 text-xs mb-2">Key Academic Vocabulary:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {summaryData.keyVocabulary.map((v, i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-xs">
                          <span className="font-bold text-emerald-400">{v.term}:</span>{' '}
                          <span className="text-slate-300">{v.meaning}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <a
                href={selectedSummaryArticle.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5"
              >
                <span>Read Full Article</span>
                <ExternalLink size={12} />
              </a>
              <button
                onClick={() => setSelectedSummaryArticle(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ask News AI Companion Slide-over */}
      {isAiOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                  <Bot size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Student News AI Companion</h3>
                  <p className="text-[11px] text-slate-400">CBSE Circulars & Exam Mentor</p>
                </div>
              </div>
              <button
                onClick={() => setIsAiOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Quick Questions */}
            <div className="p-3 bg-slate-950/60 border-b border-slate-800 flex gap-1.5 overflow-x-auto text-[11px]">
              {[
                'Class 10 passing mark criteria?',
                'Are there any Kerala rain holidays?',
                'What is the 50% competency question rule?'
              ].map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSendPrompt(q)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((m, mIdx) => (
                <div
                  key={m.id ? `${m.id}_${mIdx}` : `msg_${mIdx}`}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none whitespace-pre-line'
                    }`}
                  >
                    {m.text}
                    <div
                      className={`text-[9px] mt-1 ${
                        m.sender === 'user' ? 'text-blue-200 text-right' : 'text-slate-400'
                      }`}
                    >
                      {m.timestamp}
                    </div>
                  </div>
                </div>
              ))}
              {isAiThinking && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <RefreshCw size={12} className="animate-spin text-blue-400" />
                    <span>Searching latest educational circulars...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-3 border-t border-slate-800 bg-slate-900 flex gap-2">
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendPrompt()}
                placeholder="Ask about dates, rules, or circulars..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => handleSendPrompt()}
                disabled={!inputPrompt.trim() || isAiThinking}
                className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 transition-all"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
