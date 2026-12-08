import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, RefreshCw, ZoomIn, ZoomOut, Maximize2, AlertCircle } from 'lucide-react';

interface MermaidViewerProps {
  chart: string;
  className?: string;
  title?: string;
}

export const MermaidViewer: React.FC<MermaidViewerProps> = ({ chart, className = '', title }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [scale, setScale] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const renderChart = async () => {
      if (!chart || !chart.trim()) {
        setSvgContent('');
        setError(null);
        return;
      }

      setError(null);
      setIsLoading(true);
      const cleanChart = chart.trim().replace(/^```mermaid\s*/i, '').replace(/```\s*$/i, '');
      const uniqueId = `mermaid-${Math.random().toString(36).substring(2, 9)}`;

      try {
        const [{ default: mermaid }, { default: DOMPurify }] = await Promise.all([
          import('mermaid'),
          import('dompurify'),
        ]);

        mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          themeVariables: {
            darkMode: true,
            background: '#091025',
            primaryColor: '#4e6ed9',
            primaryTextColor: '#ffffff',
            primaryBorderColor: '#6784e5',
            lineColor: '#91a7ef',
            secondaryColor: '#db2777',
            tertiaryColor: '#4f46e5',
          },
          securityLevel: 'loose',
        });

        const { svg } = await mermaid.render(uniqueId, cleanChart);
        if (isMounted) {
          // DOMPurify sanitization ensures AI-generated Mermaid SVG diagrams cannot execute malicious script vectors (B8 XSS hardening)
          const cleanSvg = DOMPurify.sanitize(svg, {
            USE_PROFILES: { svg: true, svgFilters: true },
          });
          setSvgContent(cleanSvg);
          setIsLoading(false);
        }
      } catch (err: unknown) {
        console.warn('Mermaid render error:', err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to render diagram syntax');
          setIsLoading(false);
        }
      }
    };

    renderChart();
    return () => {
      isMounted = false;
    };
  }, [chart]);

  const handleCopyCode = () => {
    const cleanChart = chart.trim().replace(/^```mermaid\s*/i, '').replace(/```\s*$/i, '');
    navigator.clipboard.writeText(cleanChart);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`bg-[#091025] border border-purple-800/60 rounded-2xl overflow-hidden shadow-xl ${className}`}>
      {/* Header controls */}
      <div className="bg-[#0f1731] px-4 py-2.5 border-b border-purple-800/40 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="text-xs font-bold text-purple-200 ml-2">
            {title || 'Mermaid.js Visual Concept Diagram'}
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.6, s - 0.15))}
            className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center hover:bg-purple-900/60 rounded-lg text-purple-300 hover:text-white transition"
            title="Zoom Out"
            aria-label="Zoom Out of diagram"
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            onClick={() => setScale(1)}
            className="px-2.5 py-1 min-h-[36px] text-[11px] font-mono text-purple-300 hover:bg-purple-900/60 rounded transition flex items-center justify-center"
            title="Reset Zoom"
            aria-label="Reset diagram zoom to 100%"
          >
            {Math.round(scale * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2, s + 0.15))}
            className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center hover:bg-purple-900/60 rounded-lg text-purple-300 hover:text-white transition"
            title="Zoom In"
            aria-label="Zoom In on diagram"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3 py-1.5 min-h-[36px] bg-purple-900/80 hover:bg-purple-800 text-purple-200 hover:text-white text-xs font-bold rounded-lg border border-purple-500/30 transition flex items-center space-x-1.5"
            title="Copy Mermaid syntax"
            aria-label="Copy Mermaid syntax"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div
        ref={containerRef}
        className="p-6 overflow-auto custom-scrollbar flex items-center justify-center min-h-[220px] bg-[#070c1b]"
      >
        {error ? (
          <div className="w-full text-left space-y-3 p-4 bg-red-950/40 border border-red-500/40 rounded-xl">
            <div className="flex items-center space-x-2 text-xs font-bold text-red-300">
              <AlertCircle size={15} className="shrink-0" />
              <span>Diagram Rendering Notice</span>
            </div>
            <pre className="p-3 bg-[#091025] rounded-lg text-[11px] font-mono text-purple-200 overflow-x-auto whitespace-pre-wrap">
              {chart}
            </pre>
          </div>
        ) : svgContent ? (
          <div
            className="transition-transform duration-200 origin-center max-w-full"
            style={{ transform: `scale(${scale})` }}
            dangerouslySetInnerHTML={{ __html: svgContent }}
          />
        ) : (
          <div className="text-xs text-purple-400 flex items-center space-x-2">
            <RefreshCw size={14} className="animate-spin text-purple-400" />
            <span>Rendering visual concept diagram...</span>
          </div>
        )}
      </div>
    </div>
  );
};
