import React from 'react';
import {
  History,
  X,
  Trash2,
  Download,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  FlaskConical
} from 'lucide-react';
import { ReactionHistoryEntry } from './types';

interface ReactionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ReactionHistoryEntry[];
  onClearHistory: () => void;
}

export const ReactionHistoryDrawer: React.FC<ReactionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  const handleExportLabReport = () => {
    if (history.length === 0) return;

    let content = `========================================================================\n`;
    content += `          INFINITY STUDY . HUB - MYCHEMLAB VIRTUAL AI REPORT             \n`;
    content += `========================================================================\n\n`;
    content += `Date Generated: ${new Date().toLocaleString()}\n`;
    content += `Total Reactions Simulated: ${history.length}\n\n`;

    history.forEach((entry, idx) => {
      content += `------------------------------------------------------------------------\n`;
      content += `EXPERIMENT #${idx + 1}: ${entry.result.reactantsFormatted} ➔ ${entry.result.productsFormatted}\n`;
      content += `Timestamp: ${entry.timestamp}\n`;
      content += `Conditions: Temperature = ${entry.conditions.tempK} K (${entry.conditions.tempK - 273}°C), Pressure = ${entry.conditions.pressureAtm} atm\n`;
      content += `Reaction Type: ${entry.result.reactionType} [${entry.result.deltaH}]\n`;
      content += `Status: ${entry.result.statusLabel}\n`;
      content += `Balanced Equation:\n  ${entry.result.equation}\n\n`;
      content += `Observable Changes:\n`;
      entry.result.observableChanges.forEach((c) => {
        content += `  - ${c}\n`;
      });
      content += `\nDr. Sam AI Mentor Explanation:\n  ${entry.result.drSamExplanation}\n\n`;
    });

    content += `========================================================================\n`;
    content += `End of Lab Journal Report • Infinity study . hub MyChemLab AI Suite\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MyChemLab_Journal_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border-l border-purple-500/30 h-full flex flex-col justify-between shadow-2xl p-4 sm:p-5 space-y-4">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-purple-500/20">
          <div className="flex items-center space-x-2">
            <History size={18} className="text-cyan-400" />
            <h2 className="text-sm font-black text-white uppercase tracking-wider">
              Reaction History & Logs
            </h2>
            <span className="text-xs font-mono font-bold bg-cyan-950 px-2 py-0.5 rounded-full text-cyan-300 border border-cyan-500/30">
              {history.length}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable History List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
          {history.length === 0 ? (
            <div className="text-center py-16 space-y-2 text-slate-500">
              <FlaskConical size={32} className="mx-auto text-slate-600" />
              <p className="text-xs">No reactions logged yet in this session.</p>
              <p className="text-[11px] text-slate-600">
                Execute a reaction in the Reaction Lab to see entries here!
              </p>
            </div>
          ) : (
            history.map((entry) => (
              <div
                key={entry.id}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-mono text-slate-400">{entry.timestamp}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold uppercase ${
                      entry.result.status === 'verified'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                        : entry.result.status === 'hazard'
                        ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    {entry.result.statusLabel}
                  </span>
                </div>

                <div>
                  <span className="text-xs font-mono font-black text-cyan-300 block">
                    {entry.result.equation}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {entry.conditions.tempK} K • {entry.conditions.pressureAtm} atm • {entry.result.deltaH}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Action Buttons footer */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          {history.length > 0 && (
            <>
              <button
                onClick={handleExportLabReport}
                className="w-full py-2.5 px-3 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 flex items-center justify-center space-x-1.5 transition active:scale-95 cursor-pointer font-black shadow-md"
              >
                <Download size={14} />
                <span>Export Scientific Lab Report (.txt)</span>
              </button>

              <button
                onClick={onClearHistory}
                className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-rose-300 hover:text-white bg-rose-950/60 hover:bg-rose-900 border border-rose-600/40 flex items-center justify-center space-x-1.5 transition active:scale-95 cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Clear History Logs</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
