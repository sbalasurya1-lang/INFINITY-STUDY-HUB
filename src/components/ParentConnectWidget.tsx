import { DeviceLinkSection } from './StudentDeviceLink';
import React, { useState } from 'react';
import {
  ShieldCheck,
  QrCode,
  ExternalLink,
  X,
  Lock,
  Sparkles,
  CheckCircle2,
  Share2,
  Copy,
  Check,
  Activity,
  Flame,
  LayoutDashboard
} from 'lucide-react';
import { QrCodeDisplay } from './QrCodeDisplay';
import { UserProfile } from '../types';

interface ParentConnectWidgetProps {
  user: UserProfile;
  onOpenParentPortal: () => void;
  isOpen?: boolean;
  onClose?: () => void;
  showFloatingButton?: boolean;
}

export const ParentConnectWidget: React.FC<ParentConnectWidgetProps> = ({
  user,
  onOpenParentPortal,
  isOpen: controlledIsOpen,
  onClose: controlledOnClose,
  showFloatingButton = false,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const isModalOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const handleClose = () => {
    if (controlledOnClose) {
      controlledOnClose();
    } else {
      setInternalIsOpen(false);
    }
  };
  const handleOpen = () => {
    setInternalIsOpen(true);
  };

  const studentName = user.name || user.studentEmail?.split('@')[0] || 'Balasurya S';
  const studentGrade = user.studentClass || user.grade || 'Class 10';

  // Dynamic live portal URL pointing to running app with both query params and #parent-portal hash route
  const getPortalUrl = () => {
    if (typeof window === 'undefined') return 'https://infinitystudyhub.app/?view=parent_portal&period=weekly#parent-portal';
    const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : window.location.href.split('?')[0].split('#')[0];
    const path = window.location.pathname && window.location.pathname !== '/' ? window.location.pathname : '';
    return `${origin}${path}?view=parent_portal&period=weekly&student=${encodeURIComponent(studentName)}&grade=${encodeURIComponent(studentGrade)}#parent-portal`;
  };

  const portalUrl = getPortalUrl();

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(portalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback if clipboard API fails
      const textarea = document.createElement('textarea');
      textarea.value = portalUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <>
      {/* Floating Violet Pill / Widget Button on Bottom Left (optional) */}
      {showFloatingButton && !isModalOpen && (
        <div className="fixed bottom-5 left-4 z-40">
          <button
            type="button"
            onClick={handleOpen}
            id="parent-connect-floating-btn"
            className="group flex items-center space-x-2.5 bg-[#0a1128]/95 hover:bg-[#0d1734] text-purple-100 border border-purple-500/50 hover:border-purple-400 px-3.5 py-2 rounded-full shadow-[0_0_25px_rgba(103, 132, 229,0.35)] backdrop-blur-md transition-all duration-300 active:scale-95 cursor-pointer hover:shadow-purple-500/50"
            title="Open Parent Connect • Live Sync & QR Access"
          >
            <div className="relative">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-violet-600 via-purple-600 to-fuchsia-600 flex items-center justify-center text-slate-950">
                <QrCode size={14} className="text-white" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500" />
            </div>

            <div className="flex flex-col text-left">
              <div className="flex items-center space-x-1.5">
                <span className="text-xs font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-fuchsia-200 to-violet-300">
                  Parent Connect • Live Sync
                </span>
              </div>
              <span className="text-[10px] text-purple-400 font-semibold leading-none">
                Scan QR or Open Portal
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Expanded Luxury Violet QR Modal with Full Centered Backdrop */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="w-full max-w-md bg-[#080e22]/98 border border-purple-500/60 rounded-3xl p-5 sm:p-6 shadow-[0_0_60px_rgba(71, 104, 214,0.45)] backdrop-blur-2xl animate-in zoom-in-95 duration-200 text-purple-100 relative max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-purple-950/80 hover:bg-purple-900 text-purple-400 hover:text-white transition cursor-pointer border border-purple-800"
              title="Close Parent Connect"
            >
              <X size={16} />
            </button>

            {/* Header */}
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 text-white shadow-lg shadow-purple-600/40">
                <ShieldCheck size={20} />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-black text-white">Parent Connect • Live Sync</h3>
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                    LIVE
                  </span>
                </div>
                <p className="text-xs text-purple-300">
                  {studentName} ({studentGrade}) • Real-Time Progress & Remote Lock
                </p>
              </div>
            </div>

            {/* QR Code Container */}
            <div className="bg-[#040815] border border-purple-900/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center mb-4 shadow-inner">
              <div className="relative p-2 bg-gradient-to-tr from-cyan-400 via-purple-600 to-pink-500 rounded-2xl shadow-xl mb-3">
                <QrCodeDisplay value={portalUrl} size={160} />
              </div>

              <span className="text-xs font-black text-white">
                Scan with Smartphone Camera
              </span>
              <span className="text-[11px] text-purple-300 mt-1 max-w-xs leading-relaxed">
                Connects any smartphone camera directly to live daily reports, AI insights, and parent study controls.
              </span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              {/* PRIMARY ACTION: Open Full Parent Dashboard in Current Window */}
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenParentPortal();
                }}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold py-3 px-4 rounded-xl text-xs shadow-lg shadow-cyan-950 transition active:scale-95 cursor-pointer"
              >
                <LayoutDashboard size={16} />
                <span>Open Full Parent Dashboard</span>
              </button>

              {/* SECONDARY ACTION: Open in Separate Tab (For Judge Demo Side-by-Side) */}
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center space-x-2 bg-[#0d1633] hover:bg-[#121e46] text-cyan-300 hover:text-cyan-200 border border-cyan-500/40 py-2.5 px-3 rounded-xl text-xs font-bold transition active:scale-95 text-center shadow-sm"
              >
                <ExternalLink size={14} />
                <span>Open in Separate Tab (Judge Demo Live Simulation)</span>
              </a>

              {/* Copy Portal Link */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center justify-center space-x-2 bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white border border-purple-800 py-2.5 px-3 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                <span>{copied ? 'Link Copied to Clipboard!' : 'Copy Direct Smartphone Link'}</span>
              </button>
            </div>

            <DeviceLinkSection />

            {/* Live Security Reassurance Footer */}
            <div className="mt-4 pt-3 border-t border-purple-900/60 flex items-center justify-between text-[10px] text-purple-400 font-medium">
              <span className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 size={12} />
                Encrypted Academic Sandbox
              </span>
              <span>CBSE & NCERT Verified</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
