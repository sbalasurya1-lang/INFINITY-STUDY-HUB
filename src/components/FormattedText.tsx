import React, { useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check } from 'lucide-react';
import { formatTextbookMath } from '../lib/textbookMathFormatter';

interface FormattedTextProps {
  content?: string;
  text?: string;
  className?: string;
}

export const cleanHumanText = (rawText: string): string => {
  if (!rawText) return '';

  let cleaned = rawText;

  // Strip quiz JSON blocks if present
  cleaned = cleaned.replace(/```json:quiz[\s\S]*?```/gi, '');
  cleaned = cleaned.replace(/```json[\s\S]*?```/gi, '');
  cleaned = cleaned.replace(/```json:quiz[\s\S]*$/gi, '');

  // Convert common LaTeX arrows and math symbols to plain unicode text
  cleaned = cleaned
    .replace(/\\rightarrow/g, ' -> ')
    .replace(/\\longrightarrow/g, ' -> ')
    .replace(/\\leftarrow/g, ' <- ')
    .replace(/\\longleftarrow/g, ' <- ')
    .replace(/\\leftrightarrow/g, ' <-> ')
    .replace(/\\to\b/g, ' -> ')
    .replace(/\\pm/g, '±')
    .replace(/\\times/g, ' × ')
    .replace(/\\div/g, ' ÷ ')
    .replace(/\\cdot/g, ' · ')
    .replace(/\\neq/g, ' ≠ ')
    .replace(/\\le(q)?\b/g, ' ≤ ')
    .replace(/\\ge(q)?\b/g, ' ≥ ')
    .replace(/\\approx/g, ' ≈ ')
    .replace(/\\infty/g, '∞')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\sum/g, 'Σ')
    .replace(/\\prod/g, 'Π')
    .replace(/\\degree/g, '°')
    .replace(/\\circ/g, '°');

  // Fractions: \frac{a}{b} -> (a / b)
  cleaned = cleaned.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');
  // Square root: \sqrt{a} -> √(a) or \sqrt[n]{a} -> (a)^(1/n)
  cleaned = cleaned.replace(/\\sqrt\[([^}]+)\]\{([^}]+)\}/g, '($2)^(1/$1)');
  cleaned = cleaned.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
  cleaned = cleaned.replace(/\\sqrt\s+([a-zA-Z0-9]+)/g, '√$1');

  // Text inside math blocks: \text{...}, \mathbf{...}, \mathrm{...}
  cleaned = cleaned
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '**$1**')
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\mathit\{([^}]+)\}/g, '*$1*')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '')
    .replace(/\\\[/g, '')
    .replace(/\\\]/g, '')
    .replace(/\\\(/g, '')
    .replace(/\\\)/g, '');

  // Strip raw LaTeX dollar signs ($ or $$)
  cleaned = cleaned.replace(/\$\$/g, '');
  cleaned = cleaned.replace(/\$([^$\n]+)\$/g, '$1');
  cleaned = cleaned.replace(/\$/g, '');

  // Ensure headings start with standard markdown header format without trailing hashes or raw hashtags
  cleaned = cleaned.replace(/^#+\s*(.*?)\s*#*$/gm, '### $1');

  // Replace floating standalone hashtags like "# " in middle of sentences
  cleaned = cleaned.replace(/(?<=\s)#(?=\s)/g, '');

  // Apply textbook math & formula formatting (superscripts, subscripts, chemical compounds)
  cleaned = formatTextbookMath(cleaned);

  return cleaned.trim();
};


const CodeBlock: React.FC<{ codeText: string; language?: string }> = ({ codeText, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(codeText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        return;
      }
    } catch (err) {
      console.warn('navigator.clipboard failed, attempting fallback', err);
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = codeText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (fallbackErr) {
      console.error('All copy methods failed:', fallbackErr);
    }
  };

  return (
    <div className="relative my-3 rounded-xl overflow-hidden border border-purple-800/40 bg-[#070c1b]/90 shadow-lg">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-purple-950/80 border-b border-purple-800/40 text-[11px] font-mono text-purple-300">
        <span>{language || 'code'}</span>
        <button
          id={`copy-code-${language || 'generic'}-${Math.random().toString(36).substr(2, 5)}`}
          onClick={handleCopy}
          className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white transition cursor-pointer"
          title="Copy Code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-xs font-mono text-purple-100 leading-relaxed no-scrollbar">
        <code>{codeText}</code>
      </pre>
    </div>
  );
};

export const FormattedText: React.FC<FormattedTextProps> = ({ content, text, className = '' }) => {
  const processedText = cleanHumanText(content || text || '');

  return (
    <div className={`formatted-human-text text-xs sm:text-sm leading-relaxed ${className}`}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <span className="block font-black text-amber-300 text-sm sm:text-base my-2 pb-1 border-b border-amber-400/20">
              {children}
            </span>
          ),
          h2: ({ children }) => (
            <span className="block font-extrabold text-amber-300 text-xs sm:text-sm my-2">
              {children}
            </span>
          ),
          h3: ({ children }) => (
            <span className="block font-bold text-amber-200 text-xs sm:text-sm my-1.5">
              {children}
            </span>
          ),
          p: ({ children }) => (
            <p className="font-normal text-purple-100 text-xs sm:text-sm leading-relaxed my-1.5">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-amber-300">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-purple-200 font-normal">
              {children}
            </em>
          ),
          ul: ({ children }) => (
            <ul className="space-y-1.5 my-2 text-purple-100 font-normal pl-1 list-none">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="space-y-1.5 my-2 text-purple-100 font-normal pl-1 list-none">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="font-normal text-purple-100 leading-relaxed my-0.5 flex items-start space-x-1.5">
              <span>{children}</span>
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-amber-400/60 pl-3 my-2 text-purple-200 italic bg-purple-950/40 py-1.5 rounded-r-lg">
              {children}
            </blockquote>
          ),
          pre: ({ children }) => {
            return <>{children}</>;
          },
          code: ({ className: codeClassName, children, ...props }) => {
            const match = /language-(\w+)/.exec(codeClassName || '');
            const codeString = String(children).replace(/\n$/, '');
            const isMultiLine = codeString.includes('\n');

            if (match || isMultiLine) {
              return <CodeBlock codeText={codeString} language={match ? match[1] : undefined} />;
            }

            return (
              <code className="bg-purple-950/90 text-amber-300 font-mono px-1.5 py-0.5 rounded border border-purple-700/50 text-[11px]" {...props}>
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="overflow-x-auto my-3 rounded-lg border border-purple-800/40">
              <table className="w-full text-left text-xs border-collapse">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-purple-950/80 text-amber-300 border-b border-purple-800">{children}</thead>,
          tbody: ({ children }) => <tbody className="divide-y divide-purple-900/40">{children}</tbody>,
          tr: ({ children }) => <tr className="hover:bg-purple-900/20">{children}</tr>,
          th: ({ children }) => <th className="p-2 font-bold">{children}</th>,
          td: ({ children }) => <td className="p-2 text-purple-200">{children}</td>,
        }}
      >
        {processedText}
      </Markdown>
    </div>
  );
};
