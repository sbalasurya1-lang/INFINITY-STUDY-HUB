import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  Layers,
  Sparkles,
  Grid,
  Search,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Share2,
  Download,
  RotateCcw
} from 'lucide-react';
import { MASTER_DECK_SLIDES, MASTER_DECK_SECTIONS, SlideContent } from '../data/masterDeckSlides';
import { useScrollLock } from '../hooks/useScrollLock';

interface MasterDeckPresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSlideId?: number;
  onGetStarted?: () => void;
}

export const MasterDeckPresentationModal: React.FC<MasterDeckPresentationModalProps> = ({
  isOpen,
  onClose,
  initialSlideId = 1,
  onGetStarted
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(() => {
    const idx = MASTER_DECK_SLIDES.findIndex((s) => s.id === initialSlideId);
    return idx >= 0 ? idx : 0;
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showThumbnails, setShowThumbnails] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSectionId, setActiveSectionId] = useState<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useScrollLock(isOpen);

  // Sync initial slide
  useEffect(() => {
    if (isOpen) {
      const idx = MASTER_DECK_SLIDES.findIndex((s) => s.id === initialSlideId);
      if (idx >= 0) setCurrentSlideIndex(idx);
    }
  }, [isOpen, initialSlideId]);

  const currentSlide = MASTER_DECK_SLIDES[currentSlideIndex] || MASTER_DECK_SLIDES[0];

  // Auto detect current section
  useEffect(() => {
    const slideNumber = currentSlideIndex + 1;
    const sec = MASTER_DECK_SECTIONS.find(
      (s) => slideNumber >= s.startSlide && slideNumber <= s.endSlide
    );
    if (sec) {
      setActiveSectionId(sec.id);
    }
  }, [currentSlideIndex]);

  // Autoplay interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && isOpen) {
      interval = setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % MASTER_DECK_SLIDES.length);
      }, 4500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setCurrentSlideIndex((prev) => Math.min(MASTER_DECK_SLIDES.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFullscreen, onClose]);

  const filteredSlides = useMemo(() => {
    if (!searchQuery.trim()) return MASTER_DECK_SLIDES;
    const q = searchQuery.toLowerCase();
    return MASTER_DECK_SLIDES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.subtitle && s.subtitle.toLowerCase().includes(q)) ||
        s.category.toLowerCase().includes(q) ||
        (s.items && s.items.some((i) => i.description.toLowerCase().includes(q) || (i.title && i.title.toLowerCase().includes(q))))
    );
  }, [searchQuery]);

  if (!isOpen) return null;

  const handleNext = () => {
    setCurrentSlideIndex((prev) => Math.min(MASTER_DECK_SLIDES.length - 1, prev + 1));
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
  };

  const handleJumpToSection = (sectionId: number) => {
    const sec = MASTER_DECK_SECTIONS.find((s) => s.id === sectionId);
    if (sec) {
      setCurrentSlideIndex(sec.startSlide - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050e]/95 backdrop-blur-xl animate-in fade-in duration-200">
      <div
        ref={containerRef}
        className={`w-full ${
          isFullscreen
            ? 'h-full max-w-none rounded-none'
            : 'max-w-6xl h-[92vh] max-h-[850px] rounded-3xl mx-3 sm:mx-6 border border-purple-500/50 shadow-[0_0_80px_rgba(71, 104, 214,0.35)]'
        } bg-[#060a19] flex flex-col overflow-hidden text-white relative`}
      >
        {/* Top Control Bar */}
        <div className="bg-[#0a1127]/95 border-b border-purple-800/60 px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-black text-white text-base shadow-md">
              <span>∞</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs sm:text-sm font-black text-white tracking-tight">
                  Infinity study . hub — 50-Slide Master Deck
                </span>
                <span className="text-[10px] bg-purple-900/80 text-purple-300 px-2 py-0.5 rounded-full border border-purple-700 font-bold hidden sm:inline">
                  Slide {currentSlideIndex + 1} of {MASTER_DECK_SLIDES.length}
                </span>
              </div>
              <span className="text-[11px] text-purple-300 font-medium hidden md:block">
                {currentSlide.category} • Complete Feature Manual & Pedagogical Charter
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            {/* Auto Play Toggle */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                isPlaying
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/40'
                  : 'bg-purple-900/60 text-purple-200 hover:bg-purple-800'
              }`}
              title={isPlaying ? 'Pause auto-play' : 'Start slide auto-play (4.5s)'}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
              <span className="hidden sm:inline">{isPlaying ? 'Playing' : 'Auto-Play'}</span>
            </button>

            {/* Thumbnail Grid Toggle */}
            <button
              onClick={() => setShowThumbnails(!showThumbnails)}
              className={`p-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                showThumbnails
                  ? 'bg-indigo-600 text-white'
                  : 'bg-purple-900/60 text-purple-200 hover:bg-purple-800'
              }`}
              title="Toggle 50-Slide Grid View"
            >
              <Grid size={14} />
              <span className="hidden sm:inline">Slides</span>
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white transition cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-purple-900/80 hover:bg-rose-600 text-purple-200 hover:text-white transition cursor-pointer"
              title="Close Presentation"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Section Navigation Quick Jump Pills */}
        <div className="bg-[#080d20] border-b border-purple-900/50 px-3 py-2 overflow-x-auto flex items-center gap-2 no-scrollbar shrink-0 text-[11px]">
          <span className="text-purple-400 font-bold uppercase tracking-wider text-[9px] shrink-0 pl-1">
            Sections:
          </span>
          {MASTER_DECK_SECTIONS.map((sec) => {
            const isCurrent = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => handleJumpToSection(sec.id)}
                className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition cursor-pointer flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-sm'
                    : 'bg-purple-950/60 text-purple-300 hover:bg-purple-900 hover:text-white border border-purple-800/40'
                }`}
              >
                <span>{sec.id}.</span>
                <span>{sec.title}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content Area: Slide Canvas OR Thumbnail Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex items-center justify-center relative bg-gradient-to-b from-[#080d20] via-[#050916] to-[#030610]">
          {showThumbnails ? (
            /* 50-Slide Thumbnail Grid View */
            <div className="w-full max-w-5xl py-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-white">All 50 Presentation Slides</h3>
                  <p className="text-xs text-purple-300">Click any slide to jump directly</p>
                </div>
                <div className="relative w-64">
                  <Search size={14} className="absolute left-3 top-2.5 text-purple-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search slides & topics..."
                    className="w-full bg-purple-950/80 border border-purple-800/80 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-purple-400 focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[58vh] overflow-y-auto pr-1">
                {filteredSlides.map((s, idx) => {
                  const isSelected = s.id === currentSlide.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => {
                        const originalIdx = MASTER_DECK_SLIDES.findIndex((item) => item.id === s.id);
                        if (originalIdx >= 0) setCurrentSlideIndex(originalIdx);
                        setShowThumbnails(false);
                      }}
                      className={`p-3 rounded-2xl border transition cursor-pointer text-left flex flex-col justify-between h-32 ${
                        isSelected
                          ? 'bg-purple-900/80 border-pink-500 ring-2 ring-pink-500/50 shadow-lg'
                          : 'bg-[#0a1128]/80 border-purple-800/60 hover:border-purple-500 hover:bg-purple-950'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-black text-pink-400 block mb-1">
                          Slide #{s.id}
                        </span>
                        <h4 className="text-xs font-bold text-white line-clamp-2 leading-tight">
                          {s.title}
                        </h4>
                      </div>
                      <span className="text-[9px] text-purple-300/80 truncate">
                        {s.category}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Live Slide Visual Canvas matching exact presentation design */
            <div className="w-full max-w-4xl aspect-[16/9] min-h-[360px] max-h-[620px] bg-gradient-to-br from-[#0b122a] via-[#060c1f] to-[#030712] border border-purple-600/40 rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] flex flex-col justify-between relative overflow-hidden transition-all duration-300 animate-in zoom-in-95">
              {/* Background ambient glow */}
              <div className="absolute -top-24 -left-24 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />

              {/* Slide Header */}
              <div className="relative z-10">
                {currentSlide.type === 'title' ? (
                  <div className="text-center pt-8 sm:pt-14 pb-4 space-y-4">
                    <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-purple-900/60 border border-purple-500/40 text-cyan-300 text-xs font-bold">
                      <span>∞ INFINITY STUDY HUB</span>
                    </div>
                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight">
                      {currentSlide.title}
                    </h1>
                    <p className="text-sm sm:text-base md:text-lg text-purple-200/90 max-w-2xl mx-auto leading-relaxed">
                      {currentSlide.subtitle}
                    </p>
                    {currentSlide.heroStat && (
                      <div className="pt-4 flex flex-col items-center">
                        <div className="text-4xl sm:text-6xl font-black text-amber-300 drop-shadow-[0_0_20px_rgba(251,191,36,0.5)]">
                          {currentSlide.heroStat.value}
                        </div>
                        <div className="text-sm sm:text-base font-bold text-white mt-1">
                          {currentSlide.heroStat.label}
                        </div>
                        {currentSlide.heroStat.sublabel && (
                          <div className="text-xs text-purple-300 max-w-md text-center mt-2 leading-relaxed">
                            {currentSlide.heroStat.sublabel}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : currentSlide.type === 'section-divider' ? (
                  <div className="text-center pt-10 sm:pt-16 pb-4 space-y-4">
                    <div className="w-16 h-1 bg-cyan-400 mx-auto rounded-full mb-6" />
                    <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                      {currentSlide.title}
                    </h2>
                    <p className="text-sm sm:text-lg text-purple-200/90 max-w-2xl mx-auto leading-relaxed">
                      {currentSlide.subtitle}
                    </p>
                  </div>
                ) : currentSlide.type === 'conclusion' ? (
                  <div className="text-center pt-8 sm:pt-14 pb-4 space-y-5">
                    <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                      {currentSlide.title}
                    </h2>
                    <p className="text-base sm:text-xl font-bold text-pink-300 max-w-xl mx-auto">
                      100% Free AI Academic Suite for Class 1 to 12 Students
                    </p>
                    <p className="text-xs sm:text-sm font-mono text-cyan-300">
                      www.infinitystudyhub.app | Empowering Every Student Worldwide
                    </p>

                    {onGetStarted && (
                      <div className="pt-4">
                        <button
                          onClick={() => {
                            onClose();
                            onGetStarted();
                          }}
                          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-slate-950 font-black text-sm shadow-xl shadow-purple-600/50 active:scale-95 transition cursor-pointer inline-flex items-center gap-2"
                        >
                          <span>Launch Academic Suite</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="border-b border-purple-800/70 pb-3 mb-5">
                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
                        {currentSlide.title}
                      </h2>
                    </div>

                    {/* Subtitle / Sub-headline */}
                    {currentSlide.subtitle && currentSlide.type !== 'matrix-table' && (
                      <p className="text-xs sm:text-sm text-cyan-300 font-bold mb-4">
                        {currentSlide.subtitle}
                      </p>
                    )}

                    {/* Feature Grid / Bullet list rendering */}
                    {currentSlide.type === 'feature-grid' && currentSlide.items && (
                      <div
                        className={`grid gap-4 ${
                          currentSlide.items.length === 2
                            ? 'grid-cols-1 sm:grid-cols-2'
                            : 'grid-cols-1 sm:grid-cols-3'
                        }`}
                      >
                        {currentSlide.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-4 sm:p-5 rounded-2xl bg-purple-950/50 border border-purple-800/50 backdrop-blur-sm space-y-2"
                          >
                            {item.icon && (
                              <div className="text-2xl sm:text-3xl mb-1">{item.icon}</div>
                            )}
                            {item.title && (
                              <h3 className="text-sm sm:text-base font-black text-cyan-300">
                                {item.title}
                              </h3>
                            )}
                            <p className="text-xs text-purple-200/90 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {currentSlide.type === 'bullet-list' && currentSlide.items && (
                      <div className="space-y-3.5">
                        {currentSlide.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start space-x-3.5 p-3 rounded-xl bg-purple-950/40 border border-purple-800/40"
                          >
                            {item.icon && (
                              <span className="text-lg sm:text-xl shrink-0 mt-0.5">
                                {item.icon}
                              </span>
                            )}
                            <div className="space-y-0.5">
                              {item.title && (
                                <span className="text-xs sm:text-sm font-black text-white mr-2">
                                  {item.title}:
                                </span>
                              )}
                              <span className="text-xs text-purple-200/90 leading-relaxed">
                                {item.description}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Matrix Comparison Table (Slide 44) */}
                    {currentSlide.type === 'matrix-table' && currentSlide.tableData && (
                      <div className="overflow-hidden rounded-2xl border border-purple-800/60 bg-purple-950/40">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="bg-purple-900/60 border-b border-purple-800 text-cyan-300 font-black">
                              {currentSlide.tableData.headers.map((h, idx) => (
                                <th key={idx} className="p-3">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-purple-900/50">
                            {currentSlide.tableData.rows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-purple-900/30 transition">
                                <td className="p-3 font-semibold text-purple-200">{row.feature}</td>
                                <td className="p-3 font-black text-emerald-400">{row.infinity}</td>
                                <td className="p-3 text-purple-400">{row.others}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Metric Bar (Slide 46) */}
                    {currentSlide.type === 'metric-bar' && currentSlide.metrics && (
                      <div className="space-y-3.5">
                        {currentSlide.metrics.map((m, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="text-white">{m.label}</span>
                              <span className="text-cyan-300 font-mono font-black">
                                {m.percentage}%
                              </span>
                            </div>
                            <div className="w-full h-3 bg-purple-950 rounded-full overflow-hidden border border-purple-800/60">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${m.percentage}%`,
                                  backgroundColor: m.color,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Split info with visual block */}
                    {currentSlide.type === 'split-info' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="space-y-3">
                          {currentSlide.items?.map((item, idx) => (
                            <div key={idx} className="space-y-2">
                              {item.title && (
                                <h3 className="text-base font-black text-cyan-300">
                                  {item.title}
                                </h3>
                              )}
                              <p className="text-xs text-purple-200 leading-relaxed whitespace-pre-line">
                                {item.description}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="p-6 rounded-2xl bg-purple-950/60 border border-purple-800/60 flex flex-col items-center justify-center text-center h-48 sm:h-56">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-white text-2xl mb-3 shadow-lg">
                            <span>🏛️</span>
                          </div>
                          <span className="text-xs font-black text-white">
                            {currentSlide.imagePlaceholder?.title || 'Interactive Academic Visualization'}
                          </span>
                          <span className="text-[10px] text-purple-300 mt-1">
                            {currentSlide.imagePlaceholder?.category || 'Infinity Study Suite'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Slide Footer */}
              <div className="relative z-10 pt-4 mt-auto border-t border-purple-900/40 flex items-center justify-between text-[10px] text-purple-400">
                <span>
                  {currentSlide.footerNote || `Slide ${currentSlideIndex + 1} of ${MASTER_DECK_SLIDES.length}`}
                </span>
                <span className="font-mono">Infinity study . hub ♾️</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Slide Controller Footer */}
        <div className="bg-[#0a1127]/95 border-t border-purple-800/60 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrev}
              disabled={currentSlideIndex === 0}
              className="p-2 rounded-xl bg-purple-950 hover:bg-purple-900 disabled:opacity-40 disabled:cursor-not-allowed text-purple-200 hover:text-white transition cursor-pointer flex items-center gap-1 text-xs font-bold"
            >
              <ChevronLeft size={16} />
              <span className="hidden sm:inline">Previous</span>
            </button>
            <button
              onClick={handleNext}
              disabled={currentSlideIndex === MASTER_DECK_SLIDES.length - 1}
              className="p-2 rounded-xl bg-purple-950 hover:bg-purple-900 disabled:opacity-40 disabled:cursor-not-allowed text-purple-200 hover:text-white transition cursor-pointer flex items-center gap-1 text-xs font-bold"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Slide Progress Slider */}
          <div className="flex-1 max-w-md mx-4 hidden sm:flex items-center space-x-3">
            <span className="text-[11px] font-mono text-purple-300">
              {currentSlideIndex + 1}
            </span>
            <input
              type="range"
              min={0}
              max={MASTER_DECK_SLIDES.length - 1}
              value={currentSlideIndex}
              onChange={(e) => setCurrentSlideIndex(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-pink-500"
            />
            <span className="text-[11px] font-mono text-purple-300">
              {MASTER_DECK_SLIDES.length}
            </span>
          </div>

          {/* Right action button */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentSlideIndex(0)}
              className="p-2 rounded-xl bg-purple-950 hover:bg-purple-900 text-purple-300 hover:text-white transition cursor-pointer"
              title="Restart Deck from Slide 1"
            >
              <RotateCcw size={14} />
            </button>
            {onGetStarted && (
              <button
                onClick={() => {
                  onClose();
                  onGetStarted();
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 hover:brightness-110 text-slate-950 font-black text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <span>Get Started</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
