import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  CheckCircle,
  Sparkles,
  Send,
  Heart,
  BookOpen,
  Download,
  Image as ImageIcon,
  Users,
  Flame,
  Zap,
  Trophy,
  ShieldAlert,
  KeyRound,
  AlertCircle
} from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';
import { generateIllustratedChatPdf } from '../lib/pdfUtils';
import { sendMailto, showToast, shareOrEmailTranscript, getSavedParentEmails } from '../lib/emailUtils';
import { useGamification } from '../context/GamificationContext';
import { useScrollLock } from '../hooks/useScrollLock';

interface EmailExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  user: UserProfile;
  selectedGrade: string;
}

export const EmailExportModal: React.FC<EmailExportModalProps> = ({
  isOpen,
  onClose,
  messages,
  user,
  selectedGrade,
}) => {
  const { xp, level, levelTitle, streak } = useGamification();
  const parentEmails = getSavedParentEmails();
  const motherEmail = user.motherEmail || parentEmails.motherEmail || '';
  const fatherEmail = user.fatherEmail || parentEmails.fatherEmail || '';

  // Recipient Target: 'mother' | 'father' | 'both'
  const [recipientTarget, setRecipientTarget] = useState<'mother' | 'father' | 'both'>('both');
  const [emailInput, setEmailInput] = useState(motherEmail || user.email || '');
  const [ccInput, setCcInput] = useState(fatherEmail || '');
  const [includePdf, setIncludePdf] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // OTP Verification state
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpSentTarget, setOtpSentTarget] = useState<string>('');
  const [otpSuccessMessage, setOtpSuccessMessage] = useState('');

  // Check verified status for mother and father
  const isEmailVerified = (emailStr: string): boolean => {
    if (!emailStr) return false;
    const clean = emailStr.trim().toLowerCase();
    try {
      const verifiedMap = JSON.parse(localStorage.getItem('infinity_verified_emails') || '{}');
      if (verifiedMap[clean] === true) return true;
    } catch {}
    if (user.emailVerified) {
      if (clean === user.motherEmail?.trim().toLowerCase() && user.emailVerified.mother) return true;
      if (clean === user.fatherEmail?.trim().toLowerCase() && user.emailVerified.father) return true;
      if (clean === user.studentEmail?.trim().toLowerCase() && user.emailVerified.student) return true;
    }
    return false;
  };

  const isMotherVerified = isEmailVerified(emailInput);
  const isFatherVerified = isEmailVerified(ccInput);

  // Are the selected recipients currently verified?
  const isTargetVerified = (() => {
    if (recipientTarget === 'mother') return isMotherVerified;
    if (recipientTarget === 'father') return isFatherVerified;
    return isMotherVerified && (!ccInput || isFatherVerified);
  })();

  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setEmailInput(user.motherEmail || parentEmails.motherEmail || user.email || '');
      setCcInput(user.fatherEmail || parentEmails.fatherEmail || '');
      setErrorMsg('');
      setIsVerifyingOtp(false);
      setOtpInput('');
    }
  }, [isOpen, user.motherEmail, user.fatherEmail, user.email, parentEmails.motherEmail, parentEmails.fatherEmail]);

  if (!isOpen) return null;

  const userQuestions = messages.filter((m) => m.sender === 'user');

  // Handle Send OTP
  const handleSendOtp = async (targetEmail: string) => {
    if (!targetEmail || !targetEmail.includes('@')) {
      setErrorMsg('Please provide a valid email address to verify.');
      return;
    }
    setErrorMsg('');
    setIsVerifyingOtp(true);
    setOtpSentTarget(targetEmail);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail.trim().toLowerCase(), role: 'parent' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setIsVerifyingOtp(false);
        setErrorMsg(data.error || 'Could not send the verification email. Please try again.');
        return;
      }
      setOtpSuccessMessage(
        data.devMode && data.otp
          ? `Demo mode: email is not set up, your code is ${data.otp}`
          : `We emailed a 6-digit code to ${targetEmail}. Enter it below.`
      );
    } catch (e) {
      setIsVerifyingOtp(false);
      setErrorMsg('Network error - could not send the code. Please try again.');
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async () => {
    if (!otpInput.trim()) {
      setErrorMsg('Please enter the 6-digit verification OTP.');
      return;
    }
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpSentTarget.trim().toLowerCase(), otp: otpInput.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        const verifiedMap = JSON.parse(localStorage.getItem('infinity_verified_emails') || '{}');
        verifiedMap[otpSentTarget.trim().toLowerCase()] = true;
        localStorage.setItem('infinity_verified_emails', JSON.stringify(verifiedMap));
        setIsVerifyingOtp(false);
        setOtpInput('');
        setOtpSuccessMessage('Email verified successfully! You can now send reports.');
        setErrorMsg('');
      } else {
        setErrorMsg(data.error || 'Invalid OTP code. Please retry.');
      }
    } catch {
      setErrorMsg('Network error - could not verify the code. Please try again.');
    }
  };

  const constructMailBodyText = () => {
    const studentName = user.name || 'Student';
    const schoolName = user.schoolName || user.school || 'CBSE / NCERT Affiliated';
    let bodyText = `🎓 INFINITY STUDY . HUB ♾️ - ACADEMIC PROGRESS & STUDY DIGEST\n`;
    bodyText += `==========================================================\n`;
    bodyText += `STUDENT NAME: ${studentName}\n`;
    bodyText += `SCHOOL: ${schoolName}\n`;
    bodyText += `CLASS: ${selectedGrade || user.grade || 'Class 10'}\n`;
    bodyText += `RECIPIENT: ${recipientTarget.toUpperCase()}\n`;
    bodyText += `CURRENT LEVEL: Level ${level} (${levelTitle})\n`;
    bodyText += `TOTAL XP EARNED: ${xp} XP ⚡\n`;
    bodyText += `DAILY STUDY STREAK: ${streak} Days Active 🔥\n`;
    bodyText += `DATE: ${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}\n`;
    bodyText += `==========================================================\n\n`;

    bodyText += `📚 TODAY'S STUDY SUMMARY & DOUBTS RESOLVED (${userQuestions.length} Questions):\n\n`;
    messages.forEach((msg, idx) => {
      if (msg.sender === 'user') {
        bodyText += `----------------------------------------------------------\n`;
        bodyText += `❓ [DOUBT #${Math.floor(idx / 2) + 1}]: ${msg.text}\n`;
        bodyText += `----------------------------------------------------------\n`;
      } else {
        const cleanAnswer = msg.text.replace(/[*#_]/g, '').replace(/```json:quiz[\s\S]*?```/gi, '').trim();
        bodyText += `💡 [AI STEP-BY-STEP SOLUTION]:\n${cleanAnswer}\n\n`;
      }
    });
    bodyText += `==========================================================\n`;
    bodyText += `🎯 100% Free AI Academic Mentorship by Infinity study . hub ♾️\n`;
    return bodyText;
  };

  const getEffectiveRecipients = () => {
    if (recipientTarget === 'mother') {
      return { to: emailInput.trim(), cc: '' };
    }
    if (recipientTarget === 'father') {
      return { to: ccInput.trim(), cc: '' };
    }
    return { to: emailInput.trim(), cc: ccInput.trim() };
  };

  const constructMailtoUrl = () => {
    const { to, cc } = getEffectiveRecipients();
    const subject = encodeURIComponent(`Infinity Study Progress Report: ${user.name || 'Student'} (${selectedGrade})`);
    const bodyText = constructMailBodyText();
    let url = `mailto:${encodeURIComponent(to)}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
    if (cc) {
      url += `&cc=${encodeURIComponent(cc)}`;
    }
    return url;
  };

  const constructGmailWebUrl = () => {
    const { to, cc } = getEffectiveRecipients();
    const subject = encodeURIComponent(`Infinity Study Progress Report: ${user.name || 'Student'} (${selectedGrade})`);
    const bodyText = constructMailBodyText();
    let url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${subject}&body=${encodeURIComponent(bodyText)}`;
    if (cc) {
      url += `&cc=${encodeURIComponent(cc)}`;
    }
    return url;
  };

  const handleCopyChatText = () => {
    const text = constructMailBodyText();
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const { to, cc } = getEffectiveRecipients();

    if (!to || !to.includes('@')) {
      const err = `Please enter a valid email address for ${recipientTarget === 'father' ? "Father" : "Mother"}.`;
      setErrorMsg(err);
      showToast(err, 'error');
      return;
    }

    // Strict OTP verification enforcement
    if (!isTargetVerified) {
      const unverified = recipientTarget === 'mother' ? emailInput : recipientTarget === 'father' ? ccInput : 'parent';
      setErrorMsg(`⚠️ Parent email (${unverified}) is not verified via OTP. Please verify below before sending.`);
      handleSendOtp(recipientTarget === 'father' ? ccInput : emailInput);
      return;
    }

    setErrorMsg('');
    setIsSending(true);

    try {
      // 1. Download the Illustrated PDF directly to device if requested
      if (includePdf) {
        generateIllustratedChatPdf(messages, to, selectedGrade);
      }

      // 2. Dispatch mailto trigger
      const subject = `Infinity Study Hub: Academic Progress & Daily Study Report for ${user.name || 'Student'} (${selectedGrade})`;
      const bodyContent = constructMailBodyText();

      sendMailto({
        recipientEmail: to,
        ccEmail: cc,
        subject,
        bodyContent,
        customSuccessToast: '✅ Opening email client with progress report for parents!',
      });

      // 3. Log to API
      const sendRes = await fetch('/api/send-chat-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientTarget,
          email: to,
          ccEmail: cc,
          motherEmail: emailInput.trim(),
          fatherEmail: ccInput.trim(),
          studentName: user.name || 'Student',
          studentClass: selectedGrade,
          schoolName: user.schoolName || user.school,
          level,
          levelTitle,
          xp,
          streak,
          messages,
          includeIllustratedPdf: includePdf,
        }),
      });
      const sendData = await sendRes.json().catch(() => ({}));
      showToast(
        sendData.success
          ? `✅ Report emailed to ${to}`
          : `⚠️ Server could not email ${to}: ${sendData.error || 'unknown error'}. Your email app was opened instead.`,
        sendData.success ? 'success' : 'error'
      );

      setIsCompleted(true);
    } catch (err) {
      console.error('Error sending chat details:', err);
      setIsCompleted(true);
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    setIsCompleted(false);
    setErrorMsg('');
    onClose();
  };

  const { to: currentTo, cc: currentCc } = getEffectiveRecipients();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-2xl p-6 sm:p-8 text-white shadow-2xl custom-scrollbar">
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-purple-300 hover:text-white hover:bg-purple-900/50 rounded-full transition"
          title="Close"
        >
          <X size={18} />
        </button>

        {!isCompleted ? (
          /* Step 1: Confirm & Send Email */
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
                <Mail size={20} />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                  Parental Progress & Study Digest
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">Send Progress to Parents</h3>
              </div>
            </div>

            <p className="text-xs text-purple-200/90 leading-relaxed mb-4">
              Dispatches an automated progress digest including Level, XP, Daily Streak, and all solved doubts directly to your Mother, Father, or Both.
            </p>

            {/* Recipient Target Selector: Mother / Father / Both */}
            <div className="mb-4 space-y-1.5">
              <label className="block text-xs font-bold text-purple-200">
                Select Report Recipient:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRecipientTarget('mother')}
                  className={`py-2 px-3 rounded-xl font-bold text-xs transition border cursor-pointer ${
                    recipientTarget === 'mother'
                      ? 'bg-pink-600 border-pink-400 text-white shadow-md'
                      : 'bg-purple-950/60 border-purple-800 text-purple-300 hover:bg-purple-900'
                  }`}
                >
                  👩 Mother Only
                </button>
                <button
                  type="button"
                  onClick={() => setRecipientTarget('father')}
                  className={`py-2 px-3 rounded-xl font-bold text-xs transition border cursor-pointer ${
                    recipientTarget === 'father'
                      ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                      : 'bg-purple-950/60 border-purple-800 text-purple-300 hover:bg-purple-900'
                  }`}
                >
                  👨 Father Only
                </button>
                <button
                  type="button"
                  onClick={() => setRecipientTarget('both')}
                  className={`py-2 px-3 rounded-xl font-bold text-xs transition border cursor-pointer ${
                    recipientTarget === 'both'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-400 text-white shadow-md'
                      : 'bg-purple-950/60 border-purple-800 text-purple-300 hover:bg-purple-900'
                  }`}
                >
                  👥 Both Parents
                </button>
              </div>
            </div>

            {/* Student Stats Summary Pill */}
            <div className="p-3 bg-[#131e40] border border-purple-800/40 rounded-xl mb-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-1.5 bg-[#0d152e] rounded-lg border border-purple-700/30">
                <span className="text-[10px] text-purple-300 block">Level</span>
                <span className="font-extrabold text-amber-300 text-xs">Lvl {level}</span>
              </div>
              <div className="p-1.5 bg-[#0d152e] rounded-lg border border-purple-700/30">
                <span className="text-[10px] text-purple-300 block">Total XP</span>
                <span className="font-extrabold text-purple-200 text-xs">{xp} XP</span>
              </div>
              <div className="p-1.5 bg-[#0d152e] rounded-lg border border-purple-700/30">
                <span className="text-[10px] text-purple-300 block">Streak</span>
                <span className="font-extrabold text-orange-400 text-xs flex items-center justify-center gap-0.5">
                  <Flame size={12} /> {streak}d
                </span>
              </div>
            </div>

            {/* Illustrated PDF Option Toggle */}
            <div className="p-3 bg-[#121c3d] border border-purple-600/40 rounded-xl mb-4">
              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePdf}
                  onChange={(e) => setIncludePdf(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-purple-500 bg-[#1a2751] text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                <div className="text-xs">
                  <div className="font-bold text-white flex items-center space-x-1.5">
                    <ImageIcon size={14} className="text-purple-300" />
                    <span>Attach Illustrated Subject PDF Digest</span>
                  </div>
                  <p className="text-[11px] text-purple-300/80 mt-0.5">
                    Includes colorful subject diagrams (Math geometry, Science cell/atom models) with step-by-step solutions.
                  </p>
                </div>
              </label>
            </div>

            <form onSubmit={handleSendEmail} className="space-y-3.5">
              {/* Mother's Email */}
              {(recipientTarget === 'mother' || recipientTarget === 'both') && (
                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1 flex items-center justify-between">
                    <span>Mother's Email:</span>
                    {isMotherVerified ? (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle size={10} /> Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp(emailInput)}
                        className="text-[10px] text-amber-300 font-bold underline hover:text-amber-200 cursor-pointer"
                      >
                        Verify with OTP
                      </button>
                    )}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 text-purple-400" size={16} />
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="mother@gmail.com"
                      required
                      className="w-full bg-[#141f42] border border-purple-500/50 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-purple-300/40 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition"
                    />
                  </div>
                </div>
              )}

              {/* Father's Email */}
              {(recipientTarget === 'father' || recipientTarget === 'both') && (
                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1 flex items-center justify-between">
                    <span>Father's Email:</span>
                    {isFatherVerified ? (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle size={10} /> Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp(ccInput)}
                        className="text-[10px] text-cyan-300 font-bold underline hover:text-cyan-200 cursor-pointer"
                      >
                        Verify with OTP
                      </button>
                    )}
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3.5 top-3 text-indigo-400" size={16} />
                    <input
                      type="email"
                      value={ccInput}
                      onChange={(e) => setCcInput(e.target.value)}
                      placeholder="father@gmail.com"
                      required={recipientTarget === 'father'}
                      className="w-full bg-[#141f42] border border-purple-500/50 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-purple-300/40 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition"
                    />
                  </div>
                </div>
              )}

              {/* Inline OTP verification box if triggered */}
              {isVerifyingOtp && (
                <div className="p-3 bg-purple-950/80 border border-amber-500/60 rounded-xl space-y-2 animate-in fade-in">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <KeyRound size={14} />
                    <span>Enter 6-Digit OTP for {otpSentTarget}</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="e.g. 123456"
                      maxLength={6}
                      className="flex-1 bg-black/60 border border-amber-500/40 rounded-lg px-3 py-1.5 text-xs text-white placeholder-purple-400/50 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition"
                    >
                      Confirm OTP
                    </button>
                  </div>
                </div>
              )}

              {otpSuccessMessage && (
                <p className="text-xs text-emerald-400 font-medium bg-emerald-950/40 p-2 rounded-lg border border-emerald-800/40">
                  {otpSuccessMessage}
                </p>
              )}

              {errorMsg && (
                <p className="text-xs text-rose-400 font-medium bg-rose-950/40 p-2 rounded-lg border border-rose-800/40 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{errorMsg}</span>
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => generateIllustratedChatPdf(messages, currentTo, selectedGrade)}
                  className="py-2.5 px-3 bg-[#152147] hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Download size={14} />
                  <span>Download PDF Notes</span>
                </button>

                <button
                  type="submit"
                  disabled={isSending || userQuestions.length === 0}
                  className="py-2.5 px-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {isSending ? (
                    <span>Sending Report...</span>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>
                        Send to {recipientTarget === 'mother' ? 'Mother' : recipientTarget === 'father' ? 'Father' : 'Both Parents'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Step 2: Clear Dispatch Confirmation & Delivery Options */
          <div className="text-center py-2 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 bg-gradient-to-tr from-purple-600 to-violet-500 rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow-lg shadow-purple-900/50">
              <CheckCircle size={32} />
            </div>

            <h3 className="text-xl font-black text-white mb-1">
              Progress Report Dispatched! 🚀
            </h3>
            <p className="text-xs text-purple-200/90 max-w-sm mx-auto mb-4">
              Your academic summary, Level {level}, {xp} XP, and doubt solutions have been prepared for:
            </p>

            <div className="bg-[#131e40] border border-purple-500/40 rounded-xl p-3 mb-4 text-xs font-mono text-amber-300 space-y-1">
              <div>To: {currentTo}</div>
              {currentCc && <div>CC: {currentCc}</div>}
            </div>

            <div className="space-y-2">
              <a
                href={constructMailtoUrl()}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center space-x-2"
              >
                <Mail size={15} />
                <span>Open in Default Mail App</span>
              </a>

              <a
                href={constructGmailWebUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-[#152045] hover:bg-purple-900/70 border border-purple-500/40 text-purple-200 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-2"
              >
                <span>Open in Gmail Web</span>
              </a>

              <button
                type="button"
                onClick={handleCopyChatText}
                className="w-full py-2 px-4 bg-[#101936] hover:bg-[#172450] text-purple-300 text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
              >
                <span>{copiedText ? '✓ Report Text Copied!' : 'Copy Report Text'}</span>
              </button>
            </div>

            <button
              onClick={handleClose}
              className="mt-4 text-xs text-purple-400 hover:text-white underline cursor-pointer"
            >
              Done / Return to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

