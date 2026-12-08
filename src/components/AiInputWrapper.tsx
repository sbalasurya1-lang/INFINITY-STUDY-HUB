import React, { useMemo } from 'react';
import { Send, Loader2, Sparkles, AlertTriangle, Paperclip, Mic } from 'lucide-react';
import { estimateTokenCount } from '../lib/geminiApiHandler';

export interface AiInputWrapperProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder?: string;
  maxTokens?: number;
  onAttachClick?: () => void;
  onVoiceClick?: () => void;
  isVoiceListening?: boolean;
  attachmentName?: string;
  onRemoveAttachment?: () => void;
  disabled?: boolean;
  minRows?: number;
  maxRows?: number;
  className?: string;
  quickPrompts?: string[];
  onSelectQuickPrompt?: (prompt: string) => void;
  statusLabel?: string;
}

/**
 * High-performance, Accessible UI Component Wrapper for AI Text Inputs
 * - Enforces disabled states during API generation to prevent double submissions.
 * - Computes token approximations and shows real-time warning indicators.
 * - Manages clean keyboard shortcuts (Enter to submit, Shift+Enter for new line).
 */
export const AiInputWrapper: React.FC<AiInputWrapperProps> = ({
  value,
  onChange,
  onSubmit,
  isLoading,
  placeholder = 'Ask any question from NCERT syllabus...',
  maxTokens = 4000,
  onAttachClick,
  onVoiceClick,
  isVoiceListening = false,
  attachmentName,
  onRemoveAttachment,
  disabled = false,
  minRows = 2,
  className = '',
  quickPrompts = [],
  onSelectQuickPrompt,
  statusLabel,
}) => {
  // Estimate tokens in real-time
  const tokenCount = useMemo(() => estimateTokenCount(value), [value]);
  const tokenPercent = Math.min(100, Math.round((tokenCount / maxTokens) * 100));
  const isNearLimit = tokenPercent >= 80;
  const isOverLimit = tokenCount > maxTokens;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && !disabled && !isOverLimit && (value.trim() || attachmentName)) {
        onSubmit();
      }
    }
  };

  return (
    <div className={`w-full space-y-2.5 ${className}`}>
      {/* Quick Prompts Carousel if available */}
      {quickPrompts.length > 0 && !isLoading && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
          <span className="text-[10px] font-extrabold text-purple-300/60 uppercase shrink-0 flex items-center gap-1">
            <Sparkles size={11} className="text-amber-400" />
            Suggested:
          </span>
          {quickPrompts.slice(0, 4).map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectQuickPrompt && onSelectQuickPrompt(prompt)}
              className="px-2.5 py-1 rounded-full bg-purple-950/50 hover:bg-purple-900/60 border border-purple-700/40 text-[11px] font-medium text-purple-200 hover:text-white shrink-0 transition whitespace-nowrap cursor-pointer active:scale-95"
            >
              {prompt.length > 38 ? `${prompt.slice(0, 36)}...` : prompt}
            </button>
          ))}
        </div>
      )}

      {/* Main Input Container */}
      <div
        className={`relative rounded-2xl bg-[#0a122a] border transition-all duration-200 ${
          isLoading
            ? 'border-purple-500/50 ring-2 ring-purple-500/20 shadow-lg'
            : isOverLimit
            ? 'border-red-500 ring-2 ring-red-500/20'
            : isNearLimit
            ? 'border-amber-500/80 ring-1 ring-amber-500/30'
            : 'border-purple-700/50 focus-within:border-purple-400 focus-within:ring-2 focus-within:ring-purple-400/20'
        }`}
      >
        {/* Attachment Chip if file is loaded */}
        {attachmentName && (
          <div className="px-3.5 pt-3 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-900/60 border border-purple-600/40 text-xs font-semibold text-purple-200">
              <Paperclip size={13} className="text-amber-400" />
              <span className="max-w-[200px] truncate">{attachmentName}</span>
            </div>
            {onRemoveAttachment && !isLoading && (
              <button
                type="button"
                onClick={onRemoveAttachment}
                className="text-xs text-purple-400 hover:text-red-400 transition p-1"
                title="Remove attachment"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* Text Area */}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
          rows={minRows}
          placeholder={isLoading ? 'Infinity Study AI is generating response...' : placeholder}
          className={`w-full bg-transparent px-4 py-3.5 text-xs sm:text-sm font-medium text-white placeholder-purple-300/40 outline-none resize-none disabled:opacity-60 disabled:cursor-not-allowed ${
            attachmentName ? 'pt-2' : ''
          }`}
        />

        {/* Action Toolbar & Footer */}
        <div className="flex items-center justify-between px-3.5 pb-3 border-t border-purple-900/30 pt-2.5">
          {/* Left Controls: File upload & Mic */}
          <div className="flex items-center space-x-1.5">
            {onAttachClick && (
              <button
                type="button"
                onClick={onAttachClick}
                disabled={disabled || isLoading}
                className="p-2 rounded-xl text-purple-300 hover:text-white hover:bg-purple-800/40 disabled:opacity-40 transition cursor-pointer"
                title="Attach photo of question or textbook PDF"
              >
                <Paperclip size={16} />
              </button>
            )}

            {onVoiceClick && (
              <button
                type="button"
                onClick={onVoiceClick}
                disabled={disabled || isLoading}
                className={`p-2 rounded-xl transition cursor-pointer ${
                  isVoiceListening
                    ? 'bg-pink-600 text-white animate-pulse shadow-md shadow-pink-600/50'
                    : 'text-purple-300 hover:text-white hover:bg-purple-800/40 disabled:opacity-40'
                }`}
                title={isVoiceListening ? 'Listening... Speak now' : 'Voice Input (Dictate question)'}
              >
                <Mic size={16} />
              </button>
            )}

            {statusLabel && (
              <span className="text-[11px] text-purple-300/70 font-medium pl-1 hidden sm:inline">
                {statusLabel}
              </span>
            )}
          </div>

          {/* Right Controls: Token counter warning & Send button */}
          <div className="flex items-center space-x-3">
            {/* Token Counter Meter */}
            <div
              className={`flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                isOverLimit
                  ? 'bg-red-950/60 text-red-300 border-red-500/50'
                  : isNearLimit
                  ? 'bg-amber-950/60 text-amber-300 border-amber-500/50'
                  : 'bg-purple-950/40 text-purple-300/60 border-purple-800/40'
              }`}
              title={`Context usage: ~${tokenCount} tokens of ${maxTokens} max (~${tokenPercent}%)`}
            >
              {isNearLimit && <AlertTriangle size={11} />}
              <span>{tokenCount} tokens</span>
            </div>

            {/* Send / Generate Button */}
            <button
              type="button"
              onClick={onSubmit}
              disabled={disabled || isLoading || isOverLimit || (!value.trim() && !attachmentName)}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 disabled:hover:from-purple-600 disabled:hover:to-indigo-600 text-white rounded-xl text-xs font-black shadow-md shadow-purple-950/50 transition flex items-center space-x-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin text-purple-200" />
                  <span>Thinking...</span>
                </>
              ) : (
                <>
                  <span>Send</span>
                  <Send size={13} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
