import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Smartphone,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  X,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  LayoutDashboard,
  ScanLine
} from 'lucide-react';
import { QrCodeDisplay } from './QrCodeDisplay';
import { UserProfile } from '../types';
import { useScrollLock } from '../hooks/useScrollLock';

interface ParentExitQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmExit: () => void;
  onOpenParentPortal: (period?: 'daily' | 'weekly' | 'monthly' | 'yearly') => void;
  user: UserProfile;
}

export const ParentExitQrModal: React.FC<ParentExitQrModalProps> = ({
  isOpen,
  onClose,
  onConfirmExit,
  onOpenParentPortal,
  user,
}) => {
  const [activeQrTab, setActiveQrTab] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [inputCode, setInputCode] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isValidated, setIsValidated] = useState<boolean>(false);
  const [sessionExitCode, setSessionExitCode] = useState<string>('PARENT-849201');

  useScrollLock(isOpen);

  // Generate or restore a unique session parent security token
  useEffect(() => {
    if (isOpen) {
      const generated = `PARENT-${Math.floor(100000 + Math.random() * 900000)}`;
      setSessionExitCode(generated);
      setInputCode('');
      setValidationError(null);
      setIsValidated(false);
      setCopiedLink(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const studentName = user.name || user.studentEmail?.split('@')[0] || 'Balasurya S';
  const studentGrade = user.studentClass || user.grade || 'Class 10';

  // Generate complete, absolute URL for phone scanning and link sharing
  const getPortalUrl = () => {
    if (typeof window === 'undefined') {
      return `https://infinitystudyhub.app/?view=parent_portal&period=${activeQrTab}&exit_token=${sessionExitCode}#parent-portal`;
    }
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    return `${origin}${pathname}?view=parent_portal&period=${activeQrTab}&student=${encodeURIComponent(
      studentName
    )}&grade=${encodeURIComponent(studentGrade)}&exit_token=${sessionExitCode}#parent-portal`;
  };

  const portalUrl = getPortalUrl();

  // Validate exit code pattern
  const _unusedValidate = (input: string): boolean => {
    const trimmed = input.trim();
    if (!trimmed) return false;
    if (/^PARENT-[A-Z0-9]{4,8}$/i.test(trimmed)) return true;
    if (/^[0-9]{4,6}$/.test(trimmed)) return true;
    if (trimmed.includes('exit_token=') || trimmed.includes('view=parent_portal')) return true;
    if (trimmed.toUpperCase() === sessionExitCode.toUpperCase()) return true;
    return false;
  };

  // Process input submission. On a device linked to a parent, the PARENT's PIN is checked by the server.
  const handleVerifyAndExit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!inputCode.trim()) {
      setValidationError('Please enter the Parent PIN.');
      return;
    }
    let token = '';
    try { token = localStorage.getItem('infinity_device_token') || ''; } catch {}
    if (!token) {
      // No parent is linked to this device, so there is nobody to ask.
      setValidationError(null); setIsValidated(true); setTimeout(() => onConfirmExit(), 400);
      return;
    }
    try {
      const res = await fetch('/api/parent/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: inputCode.trim(), deviceToken: token }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setValidationError(null);
        setIsValidated(true);
        setTimeout(() => onConfirmExit(), 600);
      } else {
        setValidationError(data.error || 'Incorrect Parent PIN.');
      }
    } catch {
      setValidationError('Could not reach the server to check the PIN.');
    }
  };

  // Copy Direct Link
  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(portalUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = portalUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040712]/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#0a1128] border border-purple-700/70 rounded-3xl p-5 sm:p-6 shadow-[0_0_50px_rgba(71, 104, 214,0.4)] relative text-purple-100 overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Top Accent Gradient Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-purple-950/80 hover:bg-purple-900 text-purple-400 hover:text-white transition cursor-pointer border border-purple-800"
          title="Close Dialog"
        >
          <X size={16} />
        </button>

        {/* SECTION 1: PARENT STUDY AUDIT QR CODE & DIRECT PORTAL ACCESS */}
        <div className="bg-[#060a17] border border-purple-700/50 rounded-2xl p-4 mb-4 shadow-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-purple-600/30 text-purple-300 rounded-lg border border-purple-500/40">
                <QrCode size={16} />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-black text-white">Parent Connect & Exit QR</h3>
                <p className="text-[10px] text-purple-300">Scan to view {studentName}'s Live Reports & Authorize Exit</p>
              </div>
            </div>

            {/* 4 Report Period Tabs */}
            <div className="flex flex-wrap bg-purple-950/80 p-0.5 rounded-xl border border-purple-800 text-[10px] font-bold">
              {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setActiveQrTab(period)}
                  className={`px-2 py-1 rounded-lg transition cursor-pointer capitalize ${
                    activeQrTab === period
                      ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          {/* QR Code and Details Container */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-purple-950/50 border border-purple-800/40 rounded-xl p-3">
            <div className="relative p-1 bg-gradient-to-tr from-violet-600 via-purple-600 to-fuchsia-600 rounded-xl shrink-0 shadow-md">
              <QrCodeDisplay value={portalUrl} size={110} />
            </div>

            <div className="space-y-1.5 text-center sm:text-left flex-1 min-w-0">
              <div className="text-xs font-black text-white flex items-center justify-center sm:justify-start gap-1">
                <Smartphone size={13} className="text-purple-400" />
                <span>Scan with phone camera (Direct URL)</span>
              </div>
              <p className="text-[11px] text-purple-200 leading-snug">
                QR encodes direct URL to open {studentName}'s Parent Portal with live telemetry and remote lock controls.
              </p>
              <div className="p-1.5 rounded-lg bg-purple-900/60 border border-purple-700/50 flex items-center justify-between text-[11px]">
                <span className="text-purple-300 font-semibold">Session Exit Passcode:</span>
                <span className="font-mono font-black text-amber-300 tracking-wider bg-purple-950 px-2 py-0.5 rounded border border-amber-500/30">
                  {sessionExitCode}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Open & Copy Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenParentPortal(activeQrTab);
              }}
              className="flex items-center justify-center space-x-1.5 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black py-2 px-3 rounded-xl text-xs shadow-md shadow-purple-950 transition active:scale-95 cursor-pointer"
            >
              <LayoutDashboard size={14} />
              <span>Open Parent Portal</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center justify-center space-x-1.5 bg-purple-900/80 hover:bg-purple-800 border border-purple-600/50 text-purple-200 hover:text-white font-bold py-2 px-3 rounded-xl text-xs transition active:scale-95 cursor-pointer"
            >
              {copiedLink ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Portal Link'}</span>
            </button>
          </div>
        </div>

        {/* SECTION 2: INPUT VALIDATION FOR PARENT EXIT CODE */}
        <form onSubmit={handleVerifyAndExit} className="bg-[#060a17] border border-purple-700/50 rounded-2xl p-3.5 mb-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-xs font-black text-white">
              <KeyRound size={14} className="text-amber-400" />
              <span>Parent Exit Authorization</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setInputCode(sessionExitCode);
                setValidationError(null);
              }}
              className="text-[10px] font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 hover:underline cursor-pointer"
              title="Auto-fill session code"
            >
              <ScanLine size={11} />
              <span>Auto-Fill Code</span>
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={`Enter code (e.g. ${sessionExitCode} or 4-6 digit PIN)`}
              className="flex-1 bg-purple-950/80 border border-purple-700/80 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/60 focus:outline-none transition"
            />
            <button
              type="submit"
              disabled={isValidated}
              className={`px-4 py-2 rounded-xl text-xs font-black transition active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isValidated
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-slate-950 shadow-md'
              }`}
            >
              {isValidated ? (
                <>
                  <CheckCircle2 size={13} />
                  <span>Authorized!</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={13} />
                  <span>Verify & Exit</span>
                </>
              )}
            </button>
          </div>

          {validationError && (
            <div className="flex items-center space-x-1.5 text-[11px] text-rose-300 bg-rose-950/60 border border-rose-800/60 p-2 rounded-xl">
              <AlertCircle size={13} className="shrink-0 text-rose-400" />
              <span>{validationError}</span>
            </div>
          )}
        </form>

        {/* Footer Note */}
        <div className="flex items-center justify-between text-[11px] text-purple-300 px-1">
          <span className="flex items-center gap-1">
            <Sparkles size={12} className="text-amber-400" />
            <span>Infinity AI Safe-Guard Protection</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-purple-400 hover:text-white font-bold hover:underline cursor-pointer"
          >
            Stay in Workspace
          </button>
        </div>
      </div>
    </div>
  );
};
