import React from 'react';
import { Sparkles } from 'lucide-react';

export const TabLoadingSkeleton: React.FC<{ message?: string }> = ({ message = 'Loading workspace...' }) => {
  return (
    <div className="w-full min-h-[400px] flex flex-col items-center justify-center p-8 text-center animate-pulse">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600/30 to-pink-500/30 border border-purple-500/30 flex items-center justify-center mb-4 shadow-lg shadow-purple-900/30">
        <Sparkles className="w-7 h-7 text-purple-300 animate-spin" style={{ animationDuration: '3s' }} />
      </div>
      <h3 className="text-sm font-semibold text-purple-200 mb-1">{message}</h3>
      <p className="text-xs text-purple-400/70">Infinity study . hub ♾️</p>
    </div>
  );
};
