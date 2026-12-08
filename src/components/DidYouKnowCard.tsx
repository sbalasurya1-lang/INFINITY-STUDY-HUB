import React, { useState } from 'react';
import { Lightbulb, Sparkles, Copy, Check, Star } from 'lucide-react';
import { formatTextbookMath } from '../lib/textbookMathFormatter';

interface DidYouKnowCardProps {
  facts?: string[] | string;
  topic?: string;
  className?: string;
  id?: string;
}

export const DidYouKnowCard: React.FC<DidYouKnowCardProps> = ({
  facts,
  topic,
  className = '',
  id = 'did-you-know-card',
}) => {
  const [copied, setCopied] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  // Normalize facts into an array of strings
  const factList: string[] = Array.isArray(facts)
    ? facts
    : typeof facts === 'string'
    ? facts
        .split(/\n+/)
        .map((f) => f.replace(/^[•\-\*\d\.]\s*/, '').trim())
        .filter((f) => f.length > 0)
    : [];

  if (factList.length === 0) return null;

  const handleCopy = async () => {
    const textToCopy = `💡 Did You Know? (${topic || 'Science & Math'})\n` +
      factList.map((f, i) => `${i + 1}. ${f}`).join('\n');
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Fallback
    }
  };

  return (
    <div
      id={id}
      className={`my-4 relative overflow-hidden rounded-2xl border-2 border-amber-400/40 bg-gradient-to-br from-amber-950/40 via-purple-950/60 to-slate-950/90 p-4 sm:p-5 shadow-[0_0_25px_rgba(245,158,11,0.15)] transition-all duration-300 hover:border-amber-400/70 hover:shadow-[0_0_35px_rgba(245,158,11,0.25)] ${className}`}
    >
      {/* Background ambient glow accent */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-24 h-24 bg-purple-500/10 rounded-full blur-xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 mb-3 border-b border-amber-500/20 pb-2.5">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.4)] text-amber-300 animate-pulse">
            <Lightbulb size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h4 className="text-sm sm:text-base font-black text-amber-300 tracking-wide uppercase flex items-center gap-1.5">
                <span>💡 Did You Know?</span>
                <Sparkles size={14} className="text-amber-400 animate-spin-slow" />
              </h4>
            </div>
            {topic && (
              <p className="text-[11px] font-medium text-amber-200/70">
                Fascinating Real-World Curiosity • {topic}
              </p>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1.5 rounded-lg border transition ${
              isStarred
                ? 'bg-amber-500/30 text-amber-300 border-amber-400'
                : 'bg-purple-950/60 text-purple-300 hover:text-amber-300 border-purple-800/50'
            }`}
            title="Bookmark Discovery"
          >
            <Star size={14} className={isStarred ? 'fill-amber-400' : ''} />
          </button>
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-purple-950/60 hover:bg-amber-950/70 text-purple-300 hover:text-amber-300 border border-purple-800/50 hover:border-amber-500/40 transition flex items-center space-x-1 text-xs font-semibold"
            title="Copy Did You Know Facts"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span className="hidden sm:inline text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Facts List */}
      <div className="space-y-2.5">
        {factList.map((fact, index) => {
          const formattedFact = formatTextbookMath(fact);
          return (
            <div
              key={index}
              className="flex items-start space-x-3 p-2.5 rounded-xl bg-slate-900/60 border border-amber-500/20 hover:border-amber-400/40 transition"
            >
              <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black">
                {index + 1}
              </span>
              <p className="text-xs sm:text-sm font-normal text-amber-100/90 leading-relaxed font-sans">
                {formattedFact}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DidYouKnowCard;
