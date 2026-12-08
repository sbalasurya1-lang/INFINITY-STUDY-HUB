import React, { useState } from 'react';
import {
  Video,
  VideoOff,
  MicOff,
  Lock,
  LogOut,
  Music,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  LayoutGrid,
  Sparkles,
  Info,
} from 'lucide-react';

interface HardwareControlsProps {
  isCameraOn: boolean;
  onToggleCamera: () => void;
  onLeaveRoom: () => void;
  isLoFiPlaying: boolean;
  onToggleLoFi: () => void;
  loFiVolume: number;
  onChangeLoFiVolume: (val: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  layoutMode: 'grid' | 'spotlight';
  onToggleLayout: () => void;
  cameraError?: string | null;
}

export const HardwareControls: React.FC<HardwareControlsProps> = ({
  isCameraOn,
  onToggleCamera,
  onLeaveRoom,
  isLoFiPlaying,
  onToggleLoFi,
  loFiVolume,
  onChangeLoFiVolume,
  isFullscreen,
  onToggleFullscreen,
  layoutMode,
  onToggleLayout,
  cameraError,
}) => {
  const [showMicTooltip, setShowMicTooltip] = useState<boolean>(false);
  const [showAudioPopover, setShowAudioPopover] = useState<boolean>(false);

  return (
    <div
      id="hardware-controls-dock"
      className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 sm:gap-3 bg-[#0b1125]/90 backdrop-blur-2xl border border-purple-500/40 px-3 sm:px-5 py-2.5 rounded-full shadow-[0_10px_35px_rgba(0,0,0,0.8)] text-white animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      {/* 1. CAMERA TOGGLE */}
      <div className="relative group">
        <button
          type="button"
          onClick={onToggleCamera}
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95 ${
            isCameraOn
              ? 'bg-purple-600/80 hover:bg-purple-500 text-white ring-2 ring-purple-400/40'
              : 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/50'
          }`}
          title={isCameraOn ? 'Turn Camera Off' : 'Turn Camera On (Webcam)'}
        >
          {isCameraOn ? <Video size={18} /> : <VideoOff size={18} />}
        </button>
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-950/90 text-[10px] font-bold text-gray-200 border border-purple-800/60 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          {isCameraOn ? 'Camera ON' : 'Camera OFF'}
        </span>
      </div>

      {/* 2. MICROPHONE (PERMANENTLY DISABLED / LOCKED FOR SILENT FOCUS) */}
      <div
        className="relative"
        onMouseEnter={() => setShowMicTooltip(true)}
        onMouseLeave={() => setShowMicTooltip(false)}
      >
        <button
          type="button"
          onClick={() => setShowMicTooltip((prev) => !prev)}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-slate-900/90 border border-slate-700/60 text-gray-400 cursor-not-allowed opacity-85 relative shadow-inner"
          aria-disabled="true"
          title="Microphones strictly locked"
        >
          <MicOff size={17} className="text-rose-400" />
          <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-slate-950 border border-rose-500/80 flex items-center justify-center text-rose-400">
            <Lock size={8} />
          </span>
        </button>

        {/* LOCKED MIC TOOLTIP */}
        {showMicTooltip && (
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 bg-[#0d1633] border border-rose-500/60 rounded-xl p-2.5 shadow-2xl text-[11px] text-rose-200 text-center font-medium pointer-events-none animate-in fade-in zoom-in-95 duration-150 z-50">
            <div className="flex items-center justify-center space-x-1 text-rose-400 font-bold mb-0.5">
              <Lock size={12} />
              <span>Silent Room Rule</span>
            </div>
            Microphones are disabled in the Silent Focus Room to ensure 100% deep concentration.
          </div>
        )}
      </div>

      <div className="h-6 w-[1px] bg-purple-800/60 mx-0.5 sm:mx-1" />

      {/* 3. LO-FI BEATS TOGGLE & AUDIO SLIDER */}
      <div className="relative">
        <button
          type="button"
          onClick={onToggleLoFi}
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95 ${
            isLoFiPlaying
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white ring-2 ring-emerald-400/50 shadow-emerald-950/60'
              : 'bg-purple-950/70 hover:bg-purple-900 text-purple-300 border border-purple-700/50'
          }`}
          title={isLoFiPlaying ? 'Pause Lo-Fi Ambient Beats' : 'Play 24/7 Lo-Fi Study Radio'}
        >
          <Music size={17} className={isLoFiPlaying ? 'animate-bounce' : ''} />
        </button>

        {/* Floating volume pill on hover/click */}
        <button
          type="button"
          onClick={() => setShowAudioPopover((prev) => !prev)}
          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-purple-900 border border-purple-500 flex items-center justify-center text-[9px] text-purple-200 cursor-pointer"
          title="Lo-Fi volume settings"
        >
          {loFiVolume > 0 ? <Volume2 size={9} /> : <VolumeX size={9} />}
        </button>

        {showAudioPopover && (
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-44 bg-[#111a36] border border-purple-500/50 rounded-2xl p-3 shadow-2xl z-50 text-white flex flex-col gap-2">
            <div className="flex items-center justify-between text-[10px] text-purple-300 font-bold">
              <span>Lo-Fi Volume</span>
              <span>{Math.round(loFiVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={loFiVolume}
              onChange={(e) => onChangeLoFiVolume(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
          </div>
        )}
      </div>

      {/* 4. LAYOUT TOGGLE (Grid vs Focus Spotlight) */}
      <button
        type="button"
        onClick={onToggleLayout}
        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95 ${
          layoutMode === 'spotlight'
            ? 'bg-indigo-600 text-white ring-2 ring-indigo-400/40'
            : 'bg-purple-950/70 hover:bg-purple-900 text-purple-300 border border-purple-700/50'
        }`}
        title={`Switch layout (Current: ${layoutMode === 'spotlight' ? 'Spotlight Focus' : 'Gallery Grid'})`}
      >
        <LayoutGrid size={17} />
      </button>

      {/* 5. FULLSCREEN TOGGLE */}
      <button
        type="button"
        onClick={onToggleFullscreen}
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-purple-950/70 hover:bg-purple-900 text-purple-300 border border-purple-700/50 transition-all cursor-pointer shadow-md active:scale-95 hidden sm:flex"
        title={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
      >
        {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
      </button>

      <div className="h-6 w-[1px] bg-purple-800/60 mx-0.5 sm:mx-1" />

      {/* 6. LEAVE ROOM BUTTON */}
      <button
        type="button"
        onClick={onLeaveRoom}
        className="flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-xs font-black px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full shadow-lg shadow-rose-950/60 transition cursor-pointer"
        title="Leave Silent Study Room & return to Table view"
      >
        <LogOut size={15} />
        <span className="hidden sm:inline">Leave Room</span>
      </button>
    </div>
  );
};
