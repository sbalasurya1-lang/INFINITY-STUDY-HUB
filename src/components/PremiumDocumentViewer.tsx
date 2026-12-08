import React, { useState, useEffect, useRef } from 'react';
import 'katex/dist/katex.min.css';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookOpen,
  Download,
  Copy,
  Check,
  Printer,
  Maximize2,
  Minimize2,
  Bookmark,
  Layers,
  GraduationCap,
  Lightbulb,
  FileText,
} from 'lucide-react';
import { VaultDocument, VaultPage } from '../data/vaultTenPagesData';

interface PremiumDocumentViewerProps {
  document: VaultDocument;
  onDownloadPdf?: () => void;
  onClose?: () => void;
}

// Inline KaTeX rendering component
const KatexFormula: React.FC<{ math: string; block?: boolean; className?: string }> = ({
  math,
  block = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let isMounted = true;
    if (containerRef.current) {
      import('katex')
        .then(({ default: katex }) => {
          if (isMounted && containerRef.current) {
            katex.render(math, containerRef.current, {
              throwOnError: false,
              displayMode: block,
            });
          }
        })
        .catch(() => {
          if (isMounted && containerRef.current) {
            containerRef.current.innerText = math;
          }
        });
    }
    return () => {
      isMounted = false;
    };
  }, [math, block]);

  return (
    <span
      ref={containerRef}
      className={`${block ? 'block my-1.5 overflow-x-auto py-1 text-cyan-200' : 'inline-block text-cyan-300 font-mono'} ${className}`}
    />
  );
};

// Fun Fact Widget Component
const FunFactWidget: React.FC<{
  headline: string;
  text: string;
  tag: string;
  pageNumber: number;
}> = ({ headline, text, tag, pageNumber }) => {
  return (
    <div
      id={`fun-fact-widget-page-${pageNumber}`}
      className="mt-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-cyan-500/15 border border-amber-400/40 backdrop-blur-xl shadow-[0_0_25px_rgba(245,158,11,0.15)] relative overflow-hidden group"
    >
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none group-hover:bg-amber-400/20 transition-all" />

      <div className="flex items-start gap-3.5 relative z-10">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 font-black text-lg flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/30 group-hover:scale-105 transition-transform">
          🧠
        </div>

        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-600/50 flex items-center gap-1.5">
              <Lightbulb size={11} className="text-amber-400" />
              🧠 Did You Know? • Page {pageNumber} of 10
            </span>
            <span className="text-[10px] font-bold text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded-full border border-cyan-800/40">
              {tag}
            </span>
          </div>

          <h4 className="text-sm sm:text-base font-black text-amber-100 group-hover:text-white transition-colors">
            {headline}
          </h4>

          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
            {text}
          </p>
        </div>
      </div>
    </div>
  );
};

export const PremiumDocumentViewer: React.FC<PremiumDocumentViewerProps> = ({
  document,
  onDownloadPdf,
  onClose,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const pageContainerRef = useRef<HTMLDivElement>(null);

  const activePageData: VaultPage =
    document.pages.find((p) => p.pageNumber === currentPage) || document.pages[0];

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= document.totalPages) {
      setCurrentPage(newPage);
      if (pageContainerRef.current) {
        pageContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Keyboard navigation (Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        handlePageChange(currentPage + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        handlePageChange(currentPage - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage]);

  return (
    <div
      id="premium-document-viewer-container"
      className="w-full flex flex-col h-full bg-[#0a0718] text-white rounded-3xl border border-purple-800/60 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden relative"
    >
      {/* Top Ambient Glow Radiants */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* VIEWER TOP CONTROL BAR */}
      <div className="p-4 sm:p-5 border-b border-purple-900/60 bg-[#080e22]/90 backdrop-blur-xl flex items-center justify-between gap-3 relative z-20 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-0.5 shrink-0 shadow-lg shadow-purple-900/40">
            <div className="w-full h-full bg-[#060a19] rounded-[14px] flex items-center justify-center text-cyan-300">
              <FileText size={20} />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800/60 truncate">
                {document.subject}
              </span>
              <span className="text-[10px] font-bold text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded-full border border-purple-800/40 hidden sm:inline">
                {document.grade}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-black text-white truncate">
              {document.title}
            </h2>
          </div>
        </div>

        {/* Action Controls (Download, Bookmark, Print) */}
        <div className="flex items-center gap-2 shrink-0">
          {onDownloadPdf && (
            <button
              type="button"
              id="btn-viewer-download-pdf"
              onClick={onDownloadPdf}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-900/40 transition active:scale-95 cursor-pointer"
              title="Download Master PDF Document"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Export PDF</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              isBookmarked
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-white/5 border-white/10 text-gray-300 hover:text-white hover:bg-white/10'
            }`}
            title={isBookmarked ? 'Bookmarked' : 'Bookmark Page'}
          >
            <Bookmark size={16} className={isBookmarked ? 'fill-amber-300' : ''} />
          </button>
        </div>
      </div>

      {/* 10-PAGE INTERACTIVE NAVIGATION STRIP */}
      <div className="px-4 py-2.5 bg-[#050a1a]/95 border-b border-purple-900/40 flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar relative z-20 shrink-0">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="text-[11px] font-black text-cyan-400 mr-2 flex items-center gap-1 shrink-0">
            <Layers size={13} />
            <span>PAGES:</span>
          </span>
          {document.pages.map((p) => {
            const isActive = p.pageNumber === currentPage;
            return (
              <button
                key={p.pageNumber}
                type="button"
                id={`btn-page-tab-${p.pageNumber}`}
                onClick={() => handlePageChange(p.pageNumber)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-black text-xs transition-all flex items-center justify-center cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-tr from-cyan-400 to-blue-600 text-slate-950 shadow-[0_0_12px_rgba(0,245,255,0.5)] scale-105 border border-cyan-300'
                    : 'bg-white/5 hover:bg-white/15 text-purple-200 hover:text-white border border-white/5'
                }`}
                title={`Jump to Page ${p.pageNumber}: ${p.pageTitle}`}
              >
                {p.pageNumber}
              </button>
            );
          })}
        </div>

        {/* Page Indicator & Next/Prev Controls */}
        <div className="flex items-center gap-2 shrink-0 ml-auto pl-2">
          <span className="text-xs font-mono font-bold text-purple-200">
            <span className="text-cyan-300 font-black">{currentPage}</span> / {document.totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              id="btn-prev-page"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                currentPage === 1
                  ? 'opacity-30 cursor-not-allowed border-white/5 text-gray-500'
                  : 'bg-white/10 hover:bg-white/20 border-white/15 text-white shadow-md active:scale-95'
              }`}
              title="Previous Page (Left Arrow)"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              id="btn-next-page"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === document.totalPages}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                currentPage === document.totalPages
                  ? 'opacity-30 cursor-not-allowed border-white/5 text-gray-500'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold border-cyan-400/50 shadow-[0_0_10px_rgba(0,245,255,0.4)] active:scale-95'
              }`}
              title="Next Page (Right Arrow)"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* TYPESET TEXTBOOK PAGE CANVAS */}
      <div
        ref={pageContainerRef}
        id="textbook-page-canvas"
        className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-6 custom-scrollbar relative z-10"
      >
        {/* Page Header Header Card */}
        <div className="p-5 rounded-3xl bg-gradient-to-r from-[#0b122a]/90 via-[#080d20]/90 to-[#0d152e]/90 border border-purple-800/50 shadow-xl backdrop-blur-xl relative overflow-hidden">
          <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                {activePageData.subjectTag}
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/70 px-3 py-1 rounded-full border border-amber-600/40">
              PAGE {activePageData.pageNumber} OF {document.totalPages}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-1.5">
            {activePageData.pageTitle}
          </h1>

          <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed font-medium">
            {activePageData.summaryNote}
          </p>
        </div>

        {/* SECTIONS RENDERING */}
        <div className="space-y-6">
          {activePageData.sections.map((sec, secIdx) => {
            return (
              <div
                key={secIdx}
                className="p-5 sm:p-6 rounded-3xl bg-[#080e21]/90 border border-purple-900/60 shadow-lg backdrop-blur-xl space-y-4"
              >
                {/* Section Header */}
                <div className="flex items-center justify-between gap-3 flex-wrap border-b border-purple-900/40 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-5 rounded-full bg-gradient-to-b from-cyan-400 to-purple-600" />
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {sec.title}
                    </h3>
                  </div>
                  {sec.badge && (
                    <span className="text-[11px] font-black uppercase tracking-wider text-purple-200 bg-purple-950/80 px-2.5 py-1 rounded-full border border-purple-800/60">
                      {sec.badge}
                    </span>
                  )}
                </div>

                {/* Section Content: Table */}
                {sec.type === 'table' && sec.content.headers && sec.content.rows && (
                  <div className="overflow-x-auto rounded-2xl border border-purple-900/50 custom-scrollbar">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[#0e1735] text-cyan-300 font-black border-b border-purple-900/60">
                        <tr>
                          {sec.content.headers.map((h, hIdx) => (
                            <th key={hIdx} className="p-3.5 whitespace-nowrap font-black">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-950/60 bg-[#060a19]/90">
                        {sec.content.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="hover:bg-purple-900/20 transition-colors group"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`p-3.5 leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-bold text-cyan-200 group-hover:text-cyan-100 whitespace-nowrap'
                                    : cIdx === 1
                                    ? 'text-purple-100 font-mono'
                                    : 'text-purple-200/90'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Section Content: Formula Box */}
                {sec.type === 'formula_box' && sec.content.items && (
                  <div className="grid grid-cols-1 gap-3.5">
                    {sec.content.items.map((item, itmIdx) => (
                      <div
                        key={itmIdx}
                        className="p-4 rounded-2xl bg-[#060b1a] border border-purple-900/60 hover:border-cyan-500/50 transition-all space-y-2 group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-xs sm:text-sm text-cyan-200 group-hover:text-cyan-100">
                            {item.label}
                          </h4>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                item.formula || item.latex || item.label,
                                `${secIdx}-${itmIdx}`
                              )
                            }
                            className="text-[10px] font-bold text-purple-300 hover:text-white px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 transition flex items-center gap-1 cursor-pointer border border-white/5"
                            title="Copy formula text"
                          >
                            {copiedKey === `${secIdx}-${itmIdx}` ? (
                              <>
                                <Check size={11} className="text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        {item.latex ? (
                          <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-800/40 overflow-x-auto text-sm">
                            <KatexFormula math={item.latex} block />
                          </div>
                        ) : item.formula ? (
                          <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-800/40 font-mono text-xs sm:text-sm text-cyan-200 font-bold overflow-x-auto">
                            {item.formula}
                          </div>
                        ) : null}

                        {item.note && (
                          <p className="text-xs text-purple-200/80 leading-relaxed italic">
                            💡 {item.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* CRITICAL MANDATE: Colorful Glassmorphic Fun Fact Widget on EVERY Page */}
        <FunFactWidget
          headline={activePageData.didYouKnowFunFact.headline}
          text={activePageData.didYouKnowFunFact.text}
          tag={activePageData.didYouKnowFunFact.tag}
          pageNumber={activePageData.pageNumber}
        />
      </div>

      {/* BOTTOM PAGINATION FOOTER */}
      <div className="p-4 sm:p-5 border-t border-purple-900/60 bg-[#070d22]/95 backdrop-blur-xl flex items-center justify-between gap-3 relative z-20 shrink-0">
        <button
          type="button"
          id="btn-footer-prev"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
            currentPage === 1
              ? 'opacity-30 cursor-not-allowed text-gray-500 bg-white/5 border border-white/5'
              : 'bg-white/10 hover:bg-white/20 text-white border border-white/15 active:scale-95 shadow-md'
          }`}
        >
          <ChevronLeft size={16} />
          <span>Previous Page</span>
        </button>

        <div className="text-center hidden sm:block">
          <span className="text-xs font-mono font-bold text-purple-300">
            Page <span className="text-cyan-300 font-black">{currentPage}</span> of{' '}
            <span className="text-white font-bold">{document.totalPages}</span>
          </span>
        </div>

        <button
          type="button"
          id="btn-footer-next"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === document.totalPages}
          className={`px-5 py-2 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
            currentPage === document.totalPages
              ? 'opacity-30 cursor-not-allowed text-gray-500 bg-white/5 border border-white/5'
              : 'bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 border border-cyan-300 shadow-[0_0_18px_rgba(0,245,255,0.4)] active:scale-95'
          }`}
        >
          <span>Next Page</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
