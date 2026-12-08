import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Download, Copy, Check, BookOpen, Layers, Image as ImageIcon, Lightbulb, AlertTriangle, Star, Zap, Smile, Printer, Paperclip, FileText, Mail } from 'lucide-react';
import { CLASS_CHAPTERS_DATA } from '../data/chaptersData';
import { generateInfographicPdf } from '../lib/pdfUtils';
import { VoiceInputButton } from './VoiceInputButton';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { sendMailto, getSavedUserEmail, showToast } from '../lib/emailUtils';
import { useScrollLock } from '../hooks/useScrollLock';

interface InfographicPanel {
  stepNumber: number;
  title: string;
  cartoonMascot: string;
  description: string;
  keyPoints: string[];
  colorTheme: string;
  imageUrl?: string;
}

interface InfographicData {
  topic: string;
  grade: string;
  subject: string;
  mainTitle: string;
  tagline: string;
  mascotQuote: string;
  panels: InfographicPanel[];
  goldenTakeaways: string[];
  summary: string;
  mainImageUrl?: string;
}

interface InfographicsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultGrade?: string;
  defaultSubject?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

export const InfographicsModal: React.FC<InfographicsModalProps> = ({
  isOpen,
  onClose,
  defaultGrade = 'Class 10',
  defaultSubject = 'Science',
  onSaveToNotes,
}) => {
  const [grade, setGrade] = useState<string>(defaultGrade);
  const [subject, setSubject] = useState<string>(defaultSubject);
  const [topic, setTopic] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [infographic, setInfographic] = useState<InfographicData | null>(null);

  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [emailModalOpen, setEmailModalOpen] = useState<boolean>(false);
  const [targetEmail, setTargetEmail] = useState<string>(() => getSavedUserEmail() || '');
  const [emailSentNotice, setEmailSentNotice] = useState<boolean>(false);

  const availableSubjects = Object.keys(CLASS_CHAPTERS_DATA[grade] || CLASS_CHAPTERS_DATA['Class 10'] || {
    Science: [],
    Mathematics: [],
    'Social Science': [],
    English: []
  });
  const availableChapters = CLASS_CHAPTERS_DATA[grade]?.[subject] || [];

  useEffect(() => {
    if (defaultGrade) setGrade(defaultGrade);
    if (defaultSubject) setSubject(defaultSubject);
  }, [defaultGrade, defaultSubject]);

  useScrollLock(isOpen);

  // File Attachment State
  const [attachment, setAttachment] = useState<{
    name: string;
    previewUrl?: string;
    mimeType: string;
    data: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      showToast('File size is too large. Please select a photo or PDF under 8MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      const isImage = file.type.startsWith('image/');

      setAttachment({
        name: file.name,
        previewUrl: isImage ? result : undefined,
        mimeType: file.type || 'application/pdf',
        data: base64Data,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGenerateInfographic = async (selectedTopic?: string) => {
    const topicToUse = (selectedTopic || topic).trim() || (attachment ? `Attached File: ${attachment.name}` : '');
    if (!topicToUse && !attachment) {
      showToast('Please enter a topic or attach a file for the cartoon infographic.', 'info');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/infographics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicToUse,
          grade,
          subject,
          attachment: attachment ? { mimeType: attachment.mimeType, data: attachment.data, name: attachment.name } : null,
        }),
      });

      const data = await res.json();
      if (data && data.panels) {
        setInfographic(data);
        setAttachment(null);
      } else {
        showToast('Could not generate infographic. Please try again.', 'error');
      }
    } catch (err) {
      console.error('Error generating infographic:', err);
      showToast('Failed to connect to infographic generator. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = () => {
    if (!infographic) return;
    const text = `# ${infographic.mainTitle}\n${infographic.tagline}\nSubject: ${infographic.subject} (${infographic.grade})\n\n` +
      `Mascot Quote: ${infographic.mascotQuote}\n\n` +
      infographic.panels.map((p) => `## ${p.title}\nMascot: ${p.cartoonMascot}\n${p.description}\nPoints:\n` + p.keyPoints.map((k) => `- ${k}`).join('\n')).join('\n\n') +
      `\n\nGolden Takeaways:\n` + infographic.goldenTakeaways.map((g) => `- ${g}`).join('\n') +
      `\n\nSummary:\n${infographic.summary}`;

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSaveNote = () => {
    if (!infographic || !onSaveToNotes) return;
    const content = `### 🎨 ${infographic.mainTitle}\n**Subject:** ${infographic.subject} (${infographic.grade})\n\n` +
      `> 💬 **Mascot Note:** ${infographic.mascotQuote}\n\n` +
      infographic.panels.map((p) => `#### ${p.title}\n**Mascot:** ${p.cartoonMascot}\n${p.description}\n` + p.keyPoints.map((k) => `- ${k}`).join('\n')).join('\n\n') +
      `\n\n**📌 Golden Takeaways:**\n` + infographic.goldenTakeaways.map((g) => `- ${g}`).join('\n') +
      `\n\n**Summary:** ${infographic.summary}`;

    onSaveToNotes(infographic.mainTitle, content, infographic.subject, infographic.grade);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSendToEmail = () => {
    if (!infographic) return;
    const emailBody = `🎓 INFINITY STUDY HUB - CARTOON INFOGRAPHIC STUDY DIGEST
=====================================================
TOPIC: ${infographic.mainTitle}
SUBJECT: ${infographic.subject} (${infographic.grade})
TAGLINE: ${infographic.tagline}

MASCOT WISDOM (${infographic.panels[0]?.cartoonMascot || 'Professor Owl'}):
"${infographic.mascotQuote}"

=====================================================
STEP-BY-STEP COMIC PANELS:
=====================================================
${infographic.panels.map((p) => `
[STEP ${p.stepNumber}: ${p.title}]
Mascot: ${p.cartoonMascot}
Explanation: ${p.description}
Key Points:
${p.keyPoints.map(k => `  • ${k}`).join('\n')}
`).join('\n-----------------------------------------------------\n')}

=====================================================
⚡ GOLDEN EXAM TAKEAWAYS:
=====================================================
${infographic.goldenTakeaways.map((gt, i) => `${i + 1}. ${gt}`).join('\n')}

=====================================================
📌 MASTER SUMMARY:
"${infographic.summary}"
=====================================================

Shared via Infinity Study Hub ♾️ - Free CBSE Academic Learning`;

    sendMailto({
      recipientEmail: targetEmail.trim() || undefined,
      subject: `🎨 Study Infographic: ${infographic.mainTitle} (${infographic.subject})`,
      bodyContent: emailBody,
      customSuccessToast: 'Email client opened with complete Infographic Study Notes!'
    });

    setEmailSentNotice(true);
    setTimeout(() => {
      setEmailSentNotice(false);
      setEmailModalOpen(false);
    }, 2500);
  };

  const createVisualPosterHtml = (data: InfographicData) => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${data.mainTitle} - 1-Page Cartoon Infographic Poster</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&display=swap');
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background-color: #070c1b;
      color: #ffffff;
      margin: 0;
      padding: 30px;
      box-sizing: border-box;
    }
    .poster-container {
      max-width: 900px;
      margin: 0 auto;
      background: linear-gradient(135deg, #0e1733 0%, #070d20 100%);
      border: 3px solid #6366f1;
      border-radius: 24px;
      padding: 32px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.6);
    }
    .header-banner {
      background: linear-gradient(90deg, #1a2a5e, #1f367f);
      border-radius: 18px;
      padding: 24px;
      border: 2px solid #818cf8;
      margin-bottom: 24px;
    }
    .badge {
      display: inline-block;
      background: #4338ca;
      color: #e0e7ff;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      margin-right: 8px;
    }
    .badge-pink {
      background: #be185d;
      color: #fce7f3;
    }
    h1 {
      font-size: 28px;
      font-weight: 900;
      margin: 12px 0 6px 0;
      color: #ffffff;
    }
    .tagline {
      font-size: 14px;
      color: #c7d2fe;
      margin: 0;
    }
    .mascot-bubble {
      background: rgba(26, 42, 94, 0.7);
      border: 2px dashed #ec4899;
      border-radius: 16px;
      padding: 16px;
      margin-top: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .mascot-avatar {
      font-size: 32px;
      background: #db2777;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }
    .panel-card {
      background: #101a3a;
      border: 2px solid #4f46e5;
      border-radius: 18px;
      padding: 20px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.3);
    }
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #3730a3;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .panel-title {
      font-size: 16px;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 8px;
    }
    .panel-desc {
      font-size: 13px;
      color: #e0e7ff;
      line-height: 1.5;
      margin-bottom: 12px;
    }
    .key-points {
      list-style-type: none;
      padding: 0;
      margin: 0;
    }
    .key-points li {
      font-size: 12px;
      color: #c7d2fe;
      margin-bottom: 6px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .key-points li::before {
      content: '★';
      color: #f43f5e;
      font-size: 10px;
    }
    .golden-section {
      background: linear-gradient(135deg, #19295c, #1e1b4b);
      border: 2px solid #f59e0b;
      border-radius: 18px;
      padding: 20px;
    }
    .golden-title {
      color: #fbbf24;
      font-size: 15px;
      font-weight: 800;
      margin-bottom: 14px;
      text-transform: uppercase;
    }
    .golden-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
    }
    .golden-box {
      background: #0c142e;
      border: 1px solid #d97706;
      border-radius: 12px;
      padding: 12px;
      font-size: 12px;
      color: #fef3c7;
    }
    .footer {
      text-align: center;
      margin-top: 24px;
      font-size: 11px;
      color: #a5b4fc;
      border-top: 1px solid #312e81;
      padding-top: 12px;
    }
    @media print {
      body { background: #ffffff !important; color: #000000 !important; padding: 0 !important; }
      .poster-container { background: #ffffff !important; color: #000000 !important; border: 2px solid #000 !important; box-shadow: none !important; }
      .header-banner, .panel-card, .golden-section, .golden-box { background: #f8fafc !important; color: #000000 !important; border-color: #cbd5e1 !important; }
      h1, .panel-title, .golden-title { color: #000000 !important; }
      .panel-desc, .key-points li, .golden-box { color: #1e293b !important; }
    }
  </style>
</head>
<body>
  <div class="poster-container">
    <div class="header-banner">
      <span class="badge">${data.subject} • ${data.grade}</span>
      <span class="badge badge-pink">NotebookLM 1-Page Infographic</span>
      <h1>${data.mainTitle}</h1>
      <p class="tagline">${data.tagline}</p>
      <div class="mascot-bubble">
        <div class="mascot-avatar">🐱</div>
        <div>
          <strong style="color: #f472b6; font-size: 12px; text-transform: uppercase;">Leo the AI Mascot Says:</strong>
          <p style="margin: 4px 0 0 0; font-size: 13px; font-style: italic;">"${data.mascotQuote}"</p>
        </div>
      </div>
    </div>

    <div class="grid">
      ${data.panels.map(p => `
        <div class="panel-card">
          <div class="panel-header">
            <span class="badge" style="background:#312e81;">${p.cartoonMascot}</span>
            <span class="badge badge-pink">Step ${p.stepNumber}</span>
          </div>
          <div class="panel-title">${p.title}</div>
          ${p.imageUrl ? `<div style="margin: 10px 0; text-align: center;"><img src="${p.imageUrl}" alt="${p.title}" style="width: 100%; height: 130px; object-fit: cover; border-radius: 12px; border: 2px solid #ec4899; box-shadow: 0 4px 12px rgba(236,72,153,0.3);" /></div>` : ''}
          <p class="panel-desc">${p.description}</p>
          <ul class="key-points">
            ${p.keyPoints.map(k => `<li>${k}</li>`).join('')}
          </ul>
        </div>
      `).join('')}
    </div>

    <div class="golden-section">
      <div class="golden-title">⚡ Golden Exam Takeaways & Memory Tricks</div>
      <div class="golden-grid">
        ${data.goldenTakeaways.map(gt => `<div class="golden-box">${gt}</div>`).join('')}
      </div>
      <div style="text-align: center; margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(245,158,11,0.3);">
        <strong style="color: #f472b6; font-size: 12px;">📌 Master Summary:</strong>
        <p style="margin: 4px 0 0 0; font-size: 13px; font-weight: 700;">"${data.summary}"</p>
      </div>
    </div>

    <div class="footer">
      Infinity Study AI • Free Visual Infographics • Powered by Infinity Study AI ♾️
    </div>
  </div>
</body>
</html>`;
  };

  const handlePrintVisualPoster = () => {
    if (!infographic) return;
    const htmlContent = createVisualPosterHtml(infographic);
    const printWin = window.open('', '_blank');
    if (printWin) {
      printWin.document.write(htmlContent);
      printWin.document.close();
      setTimeout(() => {
        printWin.focus();
        printWin.print();
      }, 500);
    }
  };

  const handleDownloadHtmlPoster = () => {
    if (!infographic) return;
    const htmlContent = createVisualPosterHtml(infographic);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Infinity_Study_Infographic_${infographic.topic.replace(/\s+/g, '_')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdfDocument = () => {
    if (!infographic) return;
    generateInfographicPdf(infographic);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-indigo-500/40 rounded-2xl shadow-2xl custom-scrollbar text-white flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-[#0f1836] to-purple-950 p-4 sm:p-5 border-b border-indigo-800/40 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-[#0c142c] rounded-[10px] flex items-center justify-center">
                <ImageIcon className="text-indigo-400" size={20} />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300 bg-indigo-950/80 px-2 py-0.5 rounded-full border border-indigo-500/30">
                  NotebookLM Style
                </span>
                <span className="text-[10px] text-pink-300 font-semibold bg-pink-900/50 px-2 py-0.5 rounded-full border border-pink-500/30">
                  1-Page Cartoon Infographic
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                Cartoon Infographic Summary Generator
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <SmartFeatureGuide
              sectionId="infographics_guide"
              title="Cartoon Infographic Visual Summaries"
              description="Visual 1-page cartoon infographics breaking complex textbook chapters into intuitive comic-style panels."
              buttonLabel="Master Guide"
            />
            <button
              onClick={onClose}
              className="p-2 text-indigo-300 hover:text-white hover:bg-indigo-900/50 rounded-full transition"
              title="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-6 flex-1">
          {/* Controls Input Box - Subject Only */}
          <div className="bg-[#0f1733] border border-indigo-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md">
            <div>
              <label className="block text-xs font-bold text-indigo-300 mb-1.5 flex items-center justify-between">
                <span>Select Subject:</span>
                <span className="text-[10px] text-indigo-400 font-normal">Active Level: {grade}</span>
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-[#090f22] border border-indigo-500/40 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-pink-400 transition"
              >
                {availableSubjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic & File Input Box */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-indigo-200">
                Type Topic or Attach Textbook Image/PDF for Cartoon Infographic:
              </label>

              {/* Hidden File Input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,.pdf,.doc,.docx,.txt"
                className="hidden"
              />

              {/* Attachment chip preview */}
              {attachment && (
                <div className="flex items-center space-x-2 bg-indigo-900/60 border border-indigo-500/50 rounded-lg px-2.5 py-1 text-xs text-indigo-200">
                  {attachment.previewUrl ? (
                    <img src={attachment.previewUrl} alt="Preview" className="w-5 h-5 rounded object-cover" />
                  ) : (
                    <FileText size={14} className="text-pink-400" />
                  )}
                  <span className="truncate max-w-[200px] font-medium">{attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="p-0.5 hover:bg-indigo-800 rounded text-indigo-300 hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              <div className="flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 bg-[#090f22] hover:bg-indigo-900/50 border border-indigo-500/40 rounded-xl text-indigo-300 hover:text-white transition shrink-0"
                  title="Attach Textbook Photo or PDF"
                >
                  <Paperclip size={16} />
                </button>

                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerateInfographic();
                  }}
                  placeholder={attachment ? `Analyzing ${attachment.name}... Press Create` : "e.g. Chemical Reactions, Electricity & Circuits..."}
                  className="flex-1 bg-[#090f22] border border-indigo-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-indigo-400/60 focus:outline-none focus:border-pink-400"
                />

                <VoiceInputButton
                  onTranscript={(transcript) => {
                    setTopic((prev) => (prev ? `${prev} ${transcript}` : transcript));
                  }}
                  className="shrink-0"
                />

                <button
                  onClick={() => handleGenerateInfographic()}
                  disabled={loading || (!topic.trim() && !attachment)}
                  className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-lg transition flex items-center space-x-2 shrink-0 disabled:opacity-50"
                >
                  <Sparkles size={15} />
                  <span>{loading ? 'Creating Infographic...' : 'Create Infographic'}</span>
                </button>
              </div>
            </div>

            {/* Quick Chapters */}
            {availableChapters.length > 0 && (
              <div>
                <span className="block text-[11px] font-bold text-indigo-400 uppercase tracking-wider mb-2">
                  Or select from {grade} {subject} chapters:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar p-1">
                  {availableChapters.slice(0, 8).map((chap) => (
                    <button
                      key={chap}
                      onClick={() => {
                        setTopic(chap);
                        handleGenerateInfographic(chap);
                      }}
                      disabled={loading}
                      className="text-[11px] bg-[#131e42] hover:bg-indigo-700/60 border border-indigo-500/30 text-indigo-200 hover:text-white px-2.5 py-1 rounded-lg transition font-medium truncate max-w-[220px]"
                    >
                      {chap}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Loading Mascot State */}
          {loading && (
            <div className="py-16 text-center bg-[#0f162f] rounded-2xl border border-indigo-500/30 p-8 space-y-4 animate-pulse">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-pink-600 p-0.5 mx-auto flex items-center justify-center shadow-2xl">
                <div className="w-full h-full bg-[#0a1024] rounded-[14px] flex items-center justify-center">
                  <Smile size={32} className="text-indigo-400 animate-spin" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Drawing 1-Page Cartoon Infographic...</h3>
                <p className="text-xs text-indigo-300 mt-1 max-w-md mx-auto">
                  Illustrating cartoon mascot callouts, step-by-step comic panels, and golden rules for <span className="text-pink-300 font-bold">{topic}</span>!
                </p>
              </div>
            </div>
          )}

          {/* Generated 1-Page Infographic Poster Display */}
          {infographic && !loading && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Infographic Poster Header Banner */}
              <div className="relative overflow-hidden bg-gradient-to-r from-indigo-950 via-[#131e41] to-purple-950 border-2 border-indigo-500/60 rounded-2xl p-6 shadow-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-800/40 pb-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1.5">
                      <span className="text-xs bg-indigo-900/80 text-indigo-200 px-3 py-0.5 rounded-full border border-indigo-500/40 font-bold">
                        {infographic.subject} • {infographic.grade}
                      </span>
                      <span className="text-xs bg-pink-900/80 text-pink-200 px-3 py-0.5 rounded-full border border-pink-500/40 font-bold">
                        Cartoon 1-Page Summary
                      </span>
                    </div>
                    <h3 className="text-2xl font-black tracking-tight text-white">{infographic.mainTitle}</h3>
                    <p className="text-xs text-indigo-200/90 font-medium mt-1">{infographic.tagline}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEmailModalOpen(true)}
                      className="bg-indigo-900/80 hover:bg-indigo-800 text-indigo-100 border border-indigo-500/40 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center space-x-1.5 shadow-md"
                      title="Send full infographic notes to student or parent email"
                    >
                      <Mail size={14} className="text-pink-300" />
                      <span>Send to Email</span>
                    </button>
                    {onSaveToNotes && (
                      <button
                        onClick={handleSaveNote}
                        className="bg-indigo-900/80 hover:bg-indigo-800 text-indigo-100 border border-indigo-500/40 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center space-x-1.5"
                      >
                        <BookOpen size={14} />
                        <span>{savedSuccess ? 'Saved to Notes!' : 'Save Note'}</span>
                      </button>
                    )}
                    <button
                      onClick={handleCopyText}
                      className="bg-purple-900/80 hover:bg-purple-800 text-purple-100 border border-purple-500/40 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center space-x-1.5"
                    >
                      {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                      <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={handleDownloadPdfDocument}
                      className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-xl transition flex items-center space-x-1.5 border border-emerald-400/40"
                      title="Download Infographic directly as a PDF document"
                    >
                      <Download size={15} />
                      <span>Download Infographic (.pdf)</span>
                    </button>
                    <button
                      onClick={handlePrintVisualPoster}
                      className="bg-purple-900/80 hover:bg-purple-800 text-purple-100 border border-purple-500/40 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center space-x-1.5"
                      title="Print or Save as Visual PDF Poster"
                    >
                      <Printer size={14} />
                      <span>Print / Web PDF</span>
                    </button>
                    <button
                      onClick={handleDownloadHtmlPoster}
                      className="bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-500/30 text-xs font-medium px-2.5 py-2 rounded-xl transition flex items-center space-x-1"
                      title="Download HTML Poster File"
                    >
                      <FileText size={13} />
                      <span>HTML File</span>
                    </button>
                  </div>
                </div>

                {/* Cartoon Mascot Welcome Bubble */}
                <div className="p-3.5 bg-indigo-900/40 border border-indigo-500/30 rounded-xl flex items-start space-x-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 flex items-center justify-center text-white font-black text-sm shrink-0 shadow-md">
                    🐱
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold text-pink-300 uppercase tracking-wider block">
                      Leo the AI Mascot Says:
                    </span>
                    <p className="text-xs text-indigo-100 italic font-serif mt-0.5">
                      "{infographic.mascotQuote}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Cartoon Infographic Panels Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {infographic.panels.map((panel, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-[#0f1731] border border-indigo-500/30 hover:border-pink-500/50 transition shadow-xl space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-indigo-900/50 pb-2">
                        <span className="text-xs font-black uppercase text-indigo-300 bg-indigo-950/80 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                          {panel.cartoonMascot}
                        </span>
                        <span className="w-6 h-6 rounded-full bg-pink-600/30 text-pink-300 font-extrabold text-xs flex items-center justify-center border border-pink-500/40">
                          {panel.stepNumber}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-white">{panel.title}</h4>
                      {panel.imageUrl && (
                        <div className="w-full h-36 my-2.5 rounded-xl overflow-hidden border border-purple-500/40 bg-purple-950/80 shadow-md group">
                          <img
                            src={panel.imageUrl}
                            alt={panel.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                      <p className="text-xs text-indigo-100/90 leading-relaxed font-sans">
                        {panel.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-indigo-900/50">
                      <span className="text-[10px] font-bold uppercase text-pink-400 tracking-wider block mb-1.5">
                        Comic Key Takeaways:
                      </span>
                      <ul className="space-y-1">
                        {panel.keyPoints.map((pt, pIdx) => (
                          <li key={pIdx} className="text-xs text-indigo-200 flex items-start space-x-2">
                            <span className="text-pink-400 font-bold shrink-0 mt-0.5">•</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              {/* Golden Takeaways & Final Summary Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/70 via-indigo-950/80 to-pink-950/70 border border-purple-500/40 shadow-xl space-y-3">
                <div className="flex items-center space-x-2">
                  <Star size={18} className="text-amber-400 fill-amber-400" />
                  <h4 className="text-sm font-black uppercase tracking-wider text-amber-300">
                    Golden Exam Takeaways & Memory Tricks
                  </h4>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  {infographic.goldenTakeaways.map((gt, idx) => (
                    <div key={idx} className="p-3 bg-[#0c142c] border border-amber-500/30 rounded-xl text-xs text-amber-100 font-medium flex items-start space-x-2">
                      <Zap size={14} className="text-amber-400 shrink-0 mt-0.5" />
                      <span>{gt}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-purple-800/40 text-center">
                  <span className="text-[11px] uppercase font-bold text-pink-400 tracking-wider block mb-1">
                    📌 1-Sentence Master Summary:
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-white italic max-w-2xl mx-auto">
                    "{infographic.summary}"
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Email Send Modal Dialog */}
        {emailModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#111831] border border-purple-500/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 text-white">
              <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
                <div className="flex items-center space-x-2.5">
                  <Mail className="text-pink-400" size={20} />
                  <h3 className="text-base font-bold">Email Infographic Notes</h3>
                </div>
                <button
                  onClick={() => setEmailModalOpen(false)}
                  className="p-1 text-purple-300 hover:text-white rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-purple-200">
                Send the full formatted cartoon study infographic for <strong className="text-white">{infographic?.mainTitle}</strong> directly to your email.
              </p>

              <div>
                <label className="block text-xs font-bold text-purple-300 mb-1">Recipient Email Address:</label>
                <input
                  type="email"
                  value={targetEmail}
                  onChange={(e) => setTargetEmail(e.target.value)}
                  placeholder="student@example.com or parent@example.com"
                  className="w-full bg-[#090f22] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-400"
                />
              </div>

              {emailSentNotice && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-200 flex items-center space-x-2 animate-in fade-in">
                  <Check size={16} className="text-emerald-400 shrink-0" />
                  <span>Email client opened successfully with Infographic!</span>
                </div>
              )}

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-purple-300 hover:text-white hover:bg-purple-900/40 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendToEmail}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg transition flex items-center space-x-1.5"
                >
                  <Mail size={14} />
                  <span>Dispatch Email</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
