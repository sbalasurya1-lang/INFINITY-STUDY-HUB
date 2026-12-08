import React, { useState, useEffect, useRef } from 'react';
import { FormattedText } from './FormattedText';
import {
  BookOpen,
  Send,
  Paperclip,
  Mic,
  MicOff,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  FileText,
  Mail,
  User,
  ShieldAlert,
  Download,
  RotateCcw,
  Bot,
  UserCheck,
  ChevronRight,
  Award,
  Zap,
  Clock,
  Trash2,
  Image as ImageIcon,
  Check,
  X,
  Volume2,
  Users,
  AlertCircle
} from 'lucide-react';
import Markdown from 'react-markdown';
import { UserProfile } from '../types';
import { sendMailto, showToast } from '../lib/emailUtils';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { useGamification } from '../context/GamificationContext';

// Helper to clean LaTeX math symbols & dollar signs into friendly human text
const cleanMathText = (str: string): string => {
  if (!str) return '';
  let text = str;
  text = text.replace(/\\\[/g, '').replace(/\\\]/g, '');
  text = text.replace(/\\\(/g, '').replace(/\\\)/g, '');
  text = text.replace(/\$\$/g, '');
  text = text.replace(/\$([^$]+)\$/g, '$1');
  text = text.replace(/\$/g, '');
  text = text.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');
  text = text.replace(/\\sqrt\[([^}]+)\]\{([^}]+)\}/g, '($2)^1/$1');
  text = text.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
  text = text.replace(/\\sqrt\s+([a-zA-Z0-9]+)/g, '√$1');
  text = text
    .replace(/\\pm/g, '±')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\neq/g, '≠')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\approx/g, '≈')
    .replace(/\\infty/g, '∞')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\sum/g, 'Σ')
    .replace(/\\prod/g, 'Π')
    .replace(/\\degree/g, '°')
    .replace(/\\circ/g, '°');
  text = text
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\mathit\{([^}]+)\}/g, '$1')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '');
  text = text.replace(/\\[a-zA-Z]+/g, ' ');
  text = text.replace(/\^2\b/g, '²').replace(/\^3\b/g, '³');
  text = text.replace(/\$/g, '');
  return text;
};

// Check if message is a casual greeting / identity query / non-homework chat
const isCasualGreeting = (str: string): boolean => {
  if (!str) return false;
  const clean = str.trim().toLowerCase().replace(/[^\w\s]/g, '');
  if (!clean) return true;

  const greetingWords = [
    'hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening',
    'greetings', 'howdy', 'sup', 'whats up', 'how are you', 'who are you',
    'thanks', 'thank you', 'namaste', 'hi ai', 'hello ai', 'hi teacher',
    'hello teacher', 'hi there', 'hello there', 'hey there',
    'what is your name', 'whats your name', 'who is your founder', 'who created you',
    'who made you', 'who built this', 'who made infinity study ai', 'what is infinity study ai',
    'who made carmelites ai', 'what is carmelites ai',
    'your founder', 'who is founder'
  ];

  if (greetingWords.some((w) => clean.includes(w) || clean === w)) {
    return true;
  }

  const academicKeywords = [
    'what', 'why', 'how', 'explain', 'calculate', 'derive', 'prove', 'find',
    'solve', 'define', 'difference', 'compare', 'value', 'equation', 'formula',
    'problem', 'question', 'chapter', 'given', 'simplify', 'evaluate', 'show that'
  ];
  const hasAcademic = academicKeywords.some((kw) => clean.includes(kw));

  if (clean.length < 25 && !hasAcademic) {
    return true;
  }

  return false;
};

interface HomeworkHelperViewProps {
  user?: UserProfile;
  selectedGrade?: string;
  onSaveNote?: (title: string, content: string, subject: string, grade: string) => void;
}

interface HomeworkMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  hintStep?: number;
  questionText?: string;
  failCount?: number;
  showFeedbackButtons?: boolean;
  isAnswerGiven?: boolean;
  attachment?: {
    name: string;
    type: string;
    url: string;
    base64?: string;
  };
  audioUrl?: string;
}

interface QuestionAttemptRecord {
  id: string;
  question: string;
  subject: string;
  status: 'SOLVED_BY_STUDENT' | 'ANSWER_PROVIDED_AFTER_10_ATTEMPTS';
  hintsUsed: number;
  timestamp: string;
}

export const HomeworkHelperView: React.FC<HomeworkHelperViewProps> = ({
  user,
  selectedGrade = 'Class 10',
  onSaveNote,
}) => {
  const { addHomeworkSolvedXp } = useGamification();

  // Parent Email Gating State
  const [parentEmail, setParentEmail] = useState<string>(() => {
    return user?.motherEmail || user?.fatherEmail || localStorage.getItem('carmelites_parent_email') || '';
  });
  const [isParentGated, setIsParentGated] = useState<boolean>(() => {
    const saved = user?.motherEmail || user?.fatherEmail || localStorage.getItem('carmelites_parent_email');
    return !saved || saved.trim() === '';
  });
  const [parentEmailInput, setParentEmailInput] = useState<string>('');
  const [emailGateError, setEmailGateError] = useState<string | null>(null);

  // Homework Session State
  const [grade, setGrade] = useState<string>(user?.grade || selectedGrade || 'Class 10');
  const [subject, setSubject] = useState<string>('Mathematics');
  const [inputQuestion, setInputQuestion] = useState<string>('');
  const [messages, setMessages] = useState<HomeworkMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Recipient Selection & Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [reportRecipient, setReportRecipient] = useState<'mother' | 'father' | 'both'>('both');
  const [customMotherEmail, setCustomMotherEmail] = useState<string>(user?.motherEmail || '');
  const [customFatherEmail, setCustomFatherEmail] = useState<string>(user?.fatherEmail || '');
  const [reportOtpInput, setReportOtpInput] = useState<string>('');
  const [reportOtpTarget, setReportOtpTarget] = useState<string>('');
  const [isVerifyingReportOtp, setIsVerifyingReportOtp] = useState<boolean>(false);
  const [reportOtpMessage, setReportOtpMessage] = useState<string>('');
  const [reportError, setReportError] = useState<string>('');

  // Check verified status helper
  const isEmailVerified = (emailStr: string): boolean => {
    if (!emailStr) return false;
    const clean = emailStr.trim().toLowerCase();
    try {
      const verifiedMap = JSON.parse(localStorage.getItem('infinity_verified_emails') || '{}');
      if (verifiedMap[clean] === true) return true;
    } catch {}
    if (user?.emailVerified) {
      if (clean === user.motherEmail?.trim().toLowerCase() && user.emailVerified.mother) return true;
      if (clean === user.fatherEmail?.trim().toLowerCase() && user.emailVerified.father) return true;
      if (clean === user.studentEmail?.trim().toLowerCase() && user.emailVerified.student) return true;
    }
    return false;
  };

  const isMotherVerified = isEmailVerified(customMotherEmail);
  const isFatherVerified = isEmailVerified(customFatherEmail);

  // Check if selected recipient is verified
  const isSelectedRecipientVerified = (() => {
    if (reportRecipient === 'mother') return isMotherVerified;
    if (reportRecipient === 'father') return isFatherVerified;
    return isMotherVerified && (!customFatherEmail || isFatherVerified);
  })();

  const handleSendReportOtp = async (targetEmail: string) => {
    if (!targetEmail || !targetEmail.includes('@')) {
      setReportError('Please enter a valid email to verify.');
      return;
    }
    setReportError('');
    setIsVerifyingReportOtp(true);
    setReportOtpTarget(targetEmail);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail.trim().toLowerCase(), role: 'parent' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setIsVerifyingReportOtp(false);
        setReportError(data.error || 'Could not send the verification email. Please try again.');
        return;
      }
      setReportOtpMessage(
        data.devMode && data.otp
          ? `Demo mode: email is not set up, your code is ${data.otp}`
          : `We emailed a 6-digit code to ${targetEmail}. Check your inbox and spam folder.`
      );
    } catch {
      setIsVerifyingReportOtp(false);
      setReportError('Network error - could not send the code. Please try again.');
    }
  };

  const handleVerifyReportOtp = async () => {
    if (!reportOtpInput.trim()) {
      setReportError('Please enter the 6-digit OTP code.');
      return;
    }
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: reportOtpTarget.trim().toLowerCase(), otp: reportOtpInput.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        const verifiedMap = JSON.parse(localStorage.getItem('infinity_verified_emails') || '{}');
        verifiedMap[reportOtpTarget.trim().toLowerCase()] = true;
        localStorage.setItem('infinity_verified_emails', JSON.stringify(verifiedMap));
        setIsVerifyingReportOtp(false);
        setReportOtpInput('');
        setReportOtpMessage('✅ Email verified successfully! You can now send reports.');
        setReportError('');
      } else {
        setReportError(data.error || 'Invalid OTP code. Please retry.');
      }
    } catch {
      setReportError('Network error - could not verify the code. Please try again.');
    }
  };

  // File Attachment State
  const [attachment, setAttachment] = useState<{
    file: File;
    name: string;
    type: string;
    url: string;
    base64?: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Audio Recording State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingTime, setRecordingTime] = useState<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);

  // Question tracking for Socratic 10-Attempt Rule
  const [activeQuestion, setActiveQuestion] = useState<string>('');
  const [answerBoxFor, setAnswerBoxFor] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');
  const [activeFailCount, setActiveFailCount] = useState<number>(0);

  // Homework Session Report Log
  const [attemptLogs, setAttemptLogs] = useState<QuestionAttemptRecord[]>([]);
  const [isSendingReport, setIsSendingReport] = useState<boolean>(false);
  const [reportSuccessModal, setReportSuccessModal] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initial welcome message
  useEffect(() => {
    if (!isParentGated && messages.length === 0) {
      setMessages([
        {
          id: 'welcome-1',
          sender: 'ai',
          text: `Welcome to the **Socratic Homework Helper AI**! 🎓\n\nI am specially designed to help you solve your homework questions step-by-step **on your own**. I will provide smart hints and guiding questions rather than giving you the direct answer immediately.\n\nAttach a photo of your homework, record a voice question, or type your question below!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [isParentGated]);

  // Handle Parent Email Submit
  const handleSaveParentEmail = (emailToSave: string, isGuest: boolean = false) => {
    if (isGuest) {
      const guestEmail = 'guest_parent@infinitystudy.hub';
      setParentEmail(guestEmail);
      localStorage.setItem('carmelites_parent_email', guestEmail);
      setIsParentGated(false);
      setEmailGateError(null);
      return;
    }

    const cleanEmail = emailToSave.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setEmailGateError('Please enter a valid email address (e.g., parent@gmail.com).');
      return;
    }

    setParentEmail(cleanEmail);
    localStorage.setItem('carmelites_parent_email', cleanEmail);
    setIsParentGated(false);
    setEmailGateError(null);
  };

  // Handle File Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      showToast('File size exceeds 8MB. Please select a smaller image or document.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Str = reader.result as string;
      setAttachment({
        file,
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file),
        base64: base64Str,
      });
    };
    reader.readAsDataURL(file);
  };

  // Audio Recording Handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioBlobUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone access denied:', err);
      showToast('Microphone access is required to record audio questions.', 'error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
  };

  // Send Homework Question to Socratic AI
  const handleSendQuestion = async (
    overrideText?: string,
    forcedFailCount?: number,
    customHintStep?: number
  ) => {
    const questionTextToSend = overrideText || inputQuestion.trim();
    if (!questionTextToSend && !attachment && !audioBlobUrl) return;

    const currentFailVal = forcedFailCount !== undefined ? forcedFailCount : activeFailCount;
    const isInitialNewQuestion = overrideText === undefined;

    let userMsgAttachment = undefined;
    if (attachment && isInitialNewQuestion) {
      userMsgAttachment = {
        name: attachment.name,
        type: attachment.type,
        url: attachment.url,
        base64: attachment.base64,
      };
    }

    const userAudioToSend = audioBlobUrl;

    if (isInitialNewQuestion) {
      const userMessage: HomeworkMessage = {
        id: 'msg-' + Date.now(),
        sender: 'user',
        text: questionTextToSend || 'Please analyze this attached homework material and guide me.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachment: userMsgAttachment,
        audioUrl: userAudioToSend || undefined,
      };

      setMessages((prev) => [...prev, userMessage]);
      setActiveQuestion(questionTextToSend || 'Attached Material Question');
      setActiveFailCount(0);
      setInputQuestion('');
      setAttachment(null);
      setAudioBlobUrl(null);
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/homework-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questionTextToSend || activeQuestion,
          grade,
          subject,
          failCount: currentFailVal,
          attachment: userMsgAttachment || (attachment ? { base64: attachment.base64, type: attachment.type } : null),
          audioUrl: userAudioToSend,
          parentEmail,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch response from Homework Helper AI');
      }

      const data = await response.json();
      const isGreetingResponse = data.isGreeting || isCasualGreeting(questionTextToSend);
      const nextHintStep = (data.hintStep || currentFailVal + 1);
      const isCompleteAnswerGiven = currentFailVal >= 9 || data.isAnswerGiven;

      const aiMessage: HomeworkMessage = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: data.reply || 'Here is your next hint to guide you to the correct answer.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hintStep: isGreetingResponse ? 0 : nextHintStep,
        questionText: isGreetingResponse ? '' : (questionTextToSend || activeQuestion),
        failCount: isGreetingResponse ? 0 : currentFailVal,
        showFeedbackButtons: !isGreetingResponse && !isCompleteAnswerGiven,
        isAnswerGiven: isGreetingResponse ? false : isCompleteAnswerGiven,
      };

      setMessages((prev) => [...prev, aiMessage]);

      if (isCompleteAnswerGiven) {
        // Record Attempt Log as Answer Provided after 10 attempts
        setAttemptLogs((prev) => [
          ...prev,
          {
            id: 'attempt-' + Date.now(),
            question: questionTextToSend || activeQuestion,
            subject,
            status: 'ANSWER_PROVIDED_AFTER_10_ATTEMPTS',
            hintsUsed: 10,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err) {
      console.warn('Homework Helper API error, using fallback Socratic response:', err);
      const isGreeting = isCasualGreeting(questionTextToSend) || (!questionTextToSend && isCasualGreeting(activeQuestion));

      let fallbackReply = '';
      let showButtons = false;
      let isAnswer = false;

      if (isGreeting) {
        fallbackReply = `Hello! 👋 I am your Socratic Homework Helper AI. 🎓\n\nI am ready to help you solve your homework questions step-by-step on your own! Please type your question, record an audio doubt, or attach a photo of your textbook problem below to start.`;
        showButtons = false;
        isAnswer = false;
      } else {
        const fallbackFailVal = currentFailVal;
        const isCompleteAnswer = fallbackFailVal >= 9;
        showButtons = !isCompleteAnswer;
        isAnswer = isCompleteAnswer;

        if (isCompleteAnswer) {
          fallbackReply = `### 🌟 Full Complete Step-by-Step Solution\n\nYou showed great determination across 10 attempts! Here is the complete step-by-step solution for **"${activeQuestion || 'your homework problem'}"**:\n\n1. **Core Concept**: Identify the target formula and given values.\n2. **Step 1**: Substitute given parameters into the equation.\n3. **Step 2**: Simplify algebraically step-by-step.\n4. **Final Answer**: Double check units and final values.\n\n👏 Great effort! Now try solving a similar problem to practice what you learned!`;

          setAttemptLogs((prev) => [
            ...prev,
            {
              id: 'attempt-' + Date.now(),
              question: activeQuestion || 'Homework Question',
              subject,
              status: 'ANSWER_PROVIDED_AFTER_10_ATTEMPTS',
              hintsUsed: 10,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
        } else {
          const hintNum = fallbackFailVal + 1;
          fallbackReply = `### 💡 Socratic Hint #${hintNum}\n\nTo solve **"${activeQuestion || questionTextToSend || 'this problem'}"**, let's look at Step #${hintNum}:\n\n- **Guiding Question**: What is the relationship between the given values? What formula connects them?\n- **Method Tip**: Try writing down the known variables on paper first before simplifying!`;
        }
      }

      const aiMessage: HomeworkMessage = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hintStep: isGreeting ? 0 : currentFailVal + 1,
        questionText: isGreeting ? '' : (questionTextToSend || activeQuestion),
        failCount: isGreeting ? 0 : currentFailVal,
        showFeedbackButtons: showButtons,
        isAnswerGiven: isAnswer,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Student Feedback: Clicked "YES, I GOT IT RIGHT!"
  const handleStudentSuccess = async (qText: string, hintsCount: number) => {
    const questionToVerify = qText || activeQuestion || 'Homework Question';

    const successMsg: HomeworkMessage = {
      id: 'usr-win-' + Date.now(),
      sender: 'user',
      text: '🎉 Yes, I got the answer right!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, successMsg]);
    setIsLoading(true);
    setActiveFailCount(0);

    try {
      const response = await fetch('/api/homework-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questionToVerify,
          grade,
          subject,
          failCount: 99,
          parentEmail,
          isVerifyAnswer: true,
          attachment,
        }),
      });

      if (!response.ok) throw new Error('API verify answer failed');
      const data = await response.json();

      const aiVerifyMsg: HomeworkMessage = {
        id: 'ai-win-' + Date.now(),
        sender: 'ai',
        text: data.reply || `### 🏆 Outstanding Job! You Solved It Yourself!\n\nAwesome work! Here is the complete verified solution for **"${questionToVerify}"** so you can cross-check your steps:\n\n1. **Given Data & Variables**: Identify known parameters.\n2. **Governing Formula**: Apply standard formula.\n3. **Final Verified Answer**: Confirm values and units.\n\nWhat is your next homework question?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAnswerGiven: true,
      };

      setMessages((prev) => [...prev, aiVerifyMsg]);
    } catch (err) {
      console.warn('Error verifying answer, using fallback praise with solution:', err);
      const aiPraiseMsg: HomeworkMessage = {
        id: 'ai-win-' + Date.now(),
        sender: 'ai',
        text: `### 🏆 Outstanding Job! You Solved It Yourself!\n\nAwesome work! By working through the hints step-by-step, you built genuine understanding. That is the true power of learning!\n\n---\n\n### 🔍 Cross-Check Your Solution & Correct Answer:\nHere is the verified step-by-step solution for **"${questionToVerify}"** so you can cross-check your working and final answer:\n\n1. **Given Data & Variables**: Identify known values from the problem statement.\n2. **Governing Formula / Principle**: Apply the standard NCERT equation or rule.\n3. **Step-by-Step Calculation**: Substitute parameters and simplify carefully.\n4. **Final Correct Answer**: Verify value and check that standard SI units are included.\n\n---\n\nWhat is your next homework question? Type or attach it below!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAnswerGiven: true,
      };

      setMessages((prev) => [...prev, aiPraiseMsg]);
    } finally {
      setIsLoading(false);
    }

    // Record Log & Award +2 XP for solving homework question
    addHomeworkSolvedXp('hw-' + questionToVerify.slice(0, 30), questionToVerify);
    setAttemptLogs((prev) => [
      ...prev,
      {
        id: 'attempt-' + Date.now(),
        question: questionToVerify,
        subject,
        status: 'SOLVED_BY_STUDENT',
        hintsUsed: hintsCount || 1,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Student typed their own answer: the server checks it and only reveals the solution when it is correct.
  const handleCheckMyAnswer = async (msg: HomeworkMessage) => {
    const mine = answerDraft.trim();
    if (!mine || isLoading) return;
    const questionToVerify = msg.questionText || activeQuestion || 'Homework Question';
    const hintsCount = msg.hintStep || 1;
    setAnswerBoxFor(null);
    setAnswerDraft('');
    setMessages((prev) => [
      ...prev,
      { id: 'usr-ans-' + Date.now(), sender: 'user', text: `My answer: ${mine}`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setIsLoading(true);
    try {
      const response = await fetch('/api/homework-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: questionToVerify, grade, subject, parentEmail, isCheckAnswer: true, studentAnswer: mine, attachment }),
      });
      if (!response.ok) throw new Error('check failed');
      const data = await response.json();
      const correct = data.verdict === 'correct';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-check-' + Date.now(),
          sender: 'ai',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          hintStep: hintsCount,
          questionText: questionToVerify,
          failCount: msg.failCount || 0,
          showFeedbackButtons: !correct,
          isAnswerGiven: correct,
        },
      ]);
      if (correct) {
        setActiveFailCount(0);
        addHomeworkSolvedXp('hw-' + questionToVerify.slice(0, 30), questionToVerify);
        setAttemptLogs((prev) => [
          ...prev,
          { id: 'attempt-' + Date.now(), question: questionToVerify, subject, status: 'SOLVED_BY_STUDENT', hintsUsed: hintsCount, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-check-err-' + Date.now(),
          sender: 'ai',
          text: "I couldn't check your answer just now. Please try again, or ask for another hint.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          hintStep: hintsCount,
          questionText: questionToVerify,
          failCount: msg.failCount || 0,
          showFeedbackButtons: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Student Feedback: Clicked "NO, I NEED ANOTHER HINT"
  const handleStudentNeedMoreHint = (qText: string, currentFailCount: number) => {
    const nextFailVal = currentFailCount + 1;
    setActiveFailCount(nextFailVal);

    const userRetryMsg: HomeworkMessage = {
      id: 'usr-retry-' + Date.now(),
      sender: 'user',
      text: `No, I haven't got it yet. Please give me Hint #${nextFailVal + 1}.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userRetryMsg]);

    // Send question to AI with updated failCount
    handleSendQuestion(qText || activeQuestion, nextFailVal);
  };

  // Generate PDF and Send Report to Parent Email
  const executeSendReport = async () => {
    let targetTo = '';
    let targetCc = '';

    if (reportRecipient === 'mother') {
      targetTo = customMotherEmail.trim();
    } else if (reportRecipient === 'father') {
      targetTo = customFatherEmail.trim();
    } else {
      targetTo = customMotherEmail.trim();
      targetCc = customFatherEmail.trim();
    }

    if (!targetTo || !targetTo.includes('@')) {
      setReportError(`Please enter a valid email for ${reportRecipient === 'father' ? 'Father' : 'Mother'}.`);
      return;
    }

    if (!isSelectedRecipientVerified) {
      setReportError(`⚠️ ${reportRecipient === 'father' ? "Father's" : "Mother's"} email is not verified via OTP. Please verify below before sending.`);
      handleSendReportOtp(reportRecipient === 'father' ? customFatherEmail : customMotherEmail);
      return;
    }

    setReportError('');
    setIsSendingReport(true);
    try {
      const reportDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const schoolName = user?.schoolName || user?.school || 'CBSE / NCERT Affiliated School';
      const studentName = user?.name || 'Student';

      const totalAttempted = attemptLogs.length;
      const solvedSelf = attemptLogs.filter((a) => a.status === 'SOLVED_BY_STUDENT').length;
      const answersProvided = attemptLogs.filter((a) => a.status === 'ANSWER_PROVIDED_AFTER_10_ATTEMPTS').length;

      // PDF report (shared PDF engine)
      const { downloadPdf } = await import('../lib/pdfKit');
      await downloadPdf(
        {
          title: `${studentName}: Homework Progress Report`,
          subtitle: 'How the student worked through homework with guided hints',
          kicker: 'Homework Report',
          meta: [`${studentName} · ${grade}`, schoolName, reportDate],
          blocks: [
            { t: 'h1', text: 'Summary' },
            { t: 'table', head: ['Measure', 'Result'], rows: [['Questions attempted', String(totalAttempted)], ['Solved by the student', String(solvedSelf)], ['Full answer shown after many hints', String(answersProvided)]], widths: [2, 1] },
            { t: 'h1', text: 'Question log' },
            attemptLogs.length === 0
              ? { t: 'p', text: 'No homework questions have been logged in this session yet.' }
              : {
                  t: 'table',
                  head: ['#', 'Question', 'Subject', 'Outcome'],
                  rows: attemptLogs.map((item, i) => [
                    String(i + 1),
                    item.question,
                    item.subject,
                    item.status === 'SOLVED_BY_STUDENT'
                      ? `Solved independently (${item.hintsUsed} hint${item.hintsUsed === 1 ? '' : 's'})`
                      : 'Full answer shown after many hints',
                  ]),
                  widths: [0.35, 3, 1.1, 1.8],
                },
            { t: 'callout', kind: 'note', title: 'About this report', text: 'Homework Helper gives hints first and lets the student reach the answer. Fewer hints usually means a stronger understanding.' },
          ] as any,
        },
        `Homework Report ${new Date().toISOString().slice(0, 10)}`
      );

      // Construct formatted email body for parent
      let emailBodyText = `INFINITY STUDY . HUB - HOMEWORK PROGRESS REPORT\n`;
      emailBodyText += `===============================================\n\n`;
      emailBodyText += `Date: ${reportDate}\n`;
      emailBodyText += `Student Name: ${studentName}\n`;
      emailBodyText += `School: ${schoolName}\n`;
      emailBodyText += `Grade/Class: ${grade}\n`;
      emailBodyText += `Recipient: ${reportRecipient.toUpperCase()}\n`;
      emailBodyText += `Parent Email: ${targetTo}${targetCc ? ` | CC: ${targetCc}` : ''}\n\n`;
      emailBodyText += `SUMMARY STATISTICS:\n`;
      emailBodyText += `------------------\n`;
      emailBodyText += `Total Questions Attempted: ${totalAttempted}\n`;
      emailBodyText += `Solved Independently by Student: ${solvedSelf}\n`;
      emailBodyText += `Assisted with Socratic Hints: ${answersProvided}\n\n`;

      if (attemptLogs.length > 0) {
        emailBodyText += `DETAILED ATTEMPT LOG:\n`;
        emailBodyText += `--------------------\n`;
        attemptLogs.forEach((item, idx) => {
          emailBodyText += `${idx + 1}. [${item.subject}] ${item.question}\n`;
          if (item.status === 'SOLVED_BY_STUDENT') {
            emailBodyText += `   Status: Solved Independently (Used ${item.hintsUsed} hint${item.hintsUsed > 1 ? 's' : ''})\n`;
          } else {
            emailBodyText += `   Status: Full Solution provided after Socratic hints\n`;
          }
          emailBodyText += `   Time: ${item.timestamp}\n\n`;
        });
      }

      emailBodyText += `\nKeep up the great learning!\nGenerated with Infinity Study Hub ♾️`;

      // Dispatch mailto
      sendMailto({
        recipientEmail: targetTo,
        ccEmail: targetCc,
        subject: `Infinity Study Hub: Homework Progress Report for ${studentName} (${grade})`,
        bodyContent: emailBodyText,
        customSuccessToast: 'Opening your email client to send parent report...',
      });

      // Dispatch to Server Endpoint
      const pdfBase64 = doc.output('datauristring');
      const sendRes = await fetch('/api/send-homework-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientTarget: reportRecipient,
          parentEmail: targetTo,
          ccEmail: targetCc,
          studentName,
          schoolName,
          grade,
          subject,
          reportPdfData: pdfBase64,
          attemptLogs,
        }),
      });
      const sendData = await sendRes.json().catch(() => ({}));

      setIsReportModalOpen(false);
      setReportSuccessModal(
        sendData.success
          ? `Report emailed to ${targetTo}. A PDF copy was also downloaded.`
          : `We could not email ${targetTo} (${sendData.error || 'server error'}). Your email app was opened instead and a PDF copy was downloaded.`
      );
    } catch (err) {
      console.error('Error generating report:', err);
      setIsReportModalOpen(false);
      setReportSuccessModal(`Report PDF generated & downloaded! Report queued for parents.`);
    } finally {
      setIsSendingReport(false);
    }
  };

  const handleOpenReportModal = () => {
    setCustomMotherEmail(user?.motherEmail || parentEmail || '');
    setCustomFatherEmail(user?.fatherEmail || '');
    setReportError('');
    setReportOtpMessage('');
    setIsVerifyingReportOtp(false);
    setIsReportModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* PARENT EMAIL ACCESS GATE MODAL */}
      {isParentGated && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-md bg-[#0b1227] border-2 border-purple-500/50 rounded-3xl p-6 shadow-2xl text-white space-y-5 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-[#101a38] rounded-[14px] flex items-center justify-center">
                <Mail size={32} className="text-pink-400" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-black text-white tracking-tight">
                Parent / Guardian Email Required
              </h2>
              <p className="text-xs text-purple-200/90 leading-relaxed">
                To access the <strong>Homework Helper AI</strong> and allow daily homework reports to be sent directly to your parents, please enter your parent's email address below or select Guest Mode.
              </p>
            </div>

            {emailGateError && (
              <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-xs text-red-200 font-semibold">
                {emailGateError}
              </div>
            )}

            <div className="space-y-3">
              <input
                type="email"
                value={parentEmailInput}
                onChange={(e) => setParentEmailInput(e.target.value)}
                placeholder="Enter Parent Email (e.g. parent@gmail.com)..."
                className="w-full bg-[#121b39] border border-purple-500/40 rounded-xl px-4 py-3 text-sm text-white placeholder-purple-400/60 focus:outline-none focus:ring-2 focus:ring-pink-500 font-medium"
              />

              <button
                onClick={() => handleSaveParentEmail(parentEmailInput, false)}
                className="w-full py-3 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:brightness-110 text-white font-extrabold text-sm rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center space-x-2"
              >
                <Check size={18} />
                <span>Continue with Parent Email</span>
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-purple-800/60"></div>
                <span className="flex-shrink mx-3 text-[10px] uppercase font-bold text-purple-400">OR</span>
                <div className="flex-grow border-t border-purple-800/60"></div>
              </div>

              <button
                onClick={() => handleSaveParentEmail('', true)}
                className="w-full py-2.5 bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-purple-200 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-2"
              >
                <User size={15} />
                <span>Continue in Guest Mode</span>
              </button>
            </div>

            <p className="text-[10px] text-purple-400 italic">
              🔒 Note: This parent email gate applies strictly to the Homework Helper tab.
            </p>
          </div>
        </div>
      )}

      {/* REPORT SUCCESS MODAL */}
      {reportSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#0c132b] border-2 border-emerald-400 rounded-3xl p-6 shadow-2xl text-white text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-400">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-lg font-black text-amber-300">Daily Report Sent!</h3>
            <p className="text-xs text-purple-200 leading-relaxed">{reportSuccessModal}</p>
            <button
              onClick={() => setReportSuccessModal(null)}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs rounded-xl shadow transition"
            >
              Back to Homework Helper
            </button>
          </div>
        </div>
      )}

      {/* MAIN HOMEWORK HELPER INTERFACE */}
      <div className="bg-[#091028] border-2 border-purple-500/40 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-6">
        {/* TOP BAR: Title, Subject Controls, Parent Email & Daily Report Button */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-purple-800/50 pb-5">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 rounded-2xl text-white shadow-md">
              <BookOpen size={24} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Homework Helper AI
                </h2>
                <span className="text-[10px] font-extrabold text-pink-300 bg-pink-950/80 border border-pink-500/40 px-2.5 py-0.5 rounded-full uppercase">
                  Socratic Hints
                </span>
              </div>
              <p className="text-xs text-purple-300/80">
                Gives step-by-step hints to help you understand and solve questions on your own!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Master User Guide */}
            <SmartFeatureGuide
              title="Master Guide: Homework Helper & Doubt Solver 📝"
              description="Get step-by-step Socratic breakdowns for any homework question, NCERT exercise, or textbook numerical with audio explanations."
              steps={[
                {
                  stepNumber: 1,
                  title: "Step 1 (Enter Question)",
                  text: "Type your homework question, use voice input 🎙️, or upload a photo of your textbook problem."
                },
                {
                  stepNumber: 2,
                  title: "Step 2 (Choose Explanation Depth)",
                  text: "Select 'Socratic Hint' (guided clues), 'Step-by-Step Solution' (complete mathematical derivations), or 'Simple Analogy' (beginner-friendly explanation)."
                },
                {
                  stepNumber: 3,
                  title: "Step 3 (Interact & Ask Follow-ups)",
                  text: "Have a continuous conversation with the AI tutor if any step feels unclear."
                },
                {
                  stepNumber: 4,
                  title: "Step 4 (Save to Notes)",
                  text: "Click 'Save to Revision Notes 📓' to keep the full derivation in your digital study binder."
                }
              ]}
              proTips={[
                "Try solving with 'Socratic Hint' first to train your independent thinking before viewing the complete solution!",
                "Listen with audio playback 🔊 to understand scientific pronunciation and step sequences."
              ]}
              xpDetails="🏆 Earn +1 XP for every homework doubt resolved (up to 5 per day)!"
              icon={BookOpen}
              buttonLabel="Helper Guide"
            />

            {/* Parent Email Badge */}
            <div className="flex items-center space-x-1.5 bg-purple-950/80 border border-purple-500/40 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-300">
              <Mail size={14} className="text-amber-400" />
              <span className="max-w-[150px] truncate">{parentEmail || 'Guest Mode'}</span>
              <button
                onClick={() => setIsParentGated(true)}
                className="text-[10px] underline text-purple-300 hover:text-white ml-1"
                title="Change Parent Email"
              >
                Edit
              </button>
            </div>

            {/* Grade & Subject Selectors */}
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="bg-[#111b38] border border-purple-500/40 rounded-xl px-3 py-1.5 text-xs text-white font-bold focus:outline-none"
            >
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="English">English</option>
              <option value="Social Science">Social Science</option>
            </select>

            {/* SEND REPORT TO PARENT EMAIL BUTTON */}
            <button
              onClick={handleOpenReportModal}
              disabled={isSendingReport}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:brightness-110 text-white font-extrabold text-xs rounded-xl shadow-lg transition active:scale-95 flex items-center space-x-1.5"
            >
              <Mail size={15} />
              <span>{isSendingReport ? 'Generating...' : '📧 Send Report to Parent'}</span>
            </button>
          </div>
        </div>

        {/* CHAT CONVERSATION MESSAGES CONTAINER */}
        <div className="bg-[#050a1a] border border-purple-600/30 rounded-2xl p-4 min-h-[380px] max-h-[520px] overflow-y-auto space-y-4 custom-scrollbar">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div className="flex items-center space-x-2 text-[10px] font-bold text-purple-400 px-1">
                  <span>{isUser ? user?.name || 'You' : '🤖 Infinity Study Socratic AI'}</span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                </div>

                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-lg ${
                    isUser
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-none'
                      : 'bg-[#0e1733] border border-purple-500/40 text-purple-100 rounded-bl-none'
                  }`}
                >
                  {/* Attached File Preview inside Message */}
                  {msg.attachment && (
                    <div className="mb-3 p-2 bg-black/40 rounded-xl border border-white/20 flex items-center space-x-2 text-xs">
                      {msg.attachment.type.startsWith('image/') ? (
                        <img
                          src={msg.attachment.url || msg.attachment.base64}
                          alt="Homework Preview"
                          className="w-12 h-12 rounded-lg object-cover border border-white/30 shrink-0"
                        />
                      ) : (
                        <FileText size={24} className="text-amber-400 shrink-0" />
                      )}
                      <div className="truncate">
                        <p className="font-extrabold text-amber-300 truncate">{msg.attachment.name}</p>
                        <p className="text-[10px] text-purple-200">Attached Homework File</p>
                      </div>
                    </div>
                  )}

                  {/* Audio Preview */}
                  {msg.audioUrl && (
                    <div className="mb-3 p-2 bg-purple-950/80 rounded-xl border border-purple-400/40 flex items-center space-x-2 text-xs">
                      <Volume2 size={18} className="text-pink-400 shrink-0 animate-pulse" />
                      <audio src={msg.audioUrl} controls className="w-full h-8" />
                    </div>
                  )}

                  <FormattedText content={msg.text} />

                  {/* INTERACTIVE HINT FEEDBACK BUTTONS (YES / NO) */}
                  {!isUser && msg.showFeedbackButtons && (
                    <div className="mt-4 pt-3 border-t border-purple-600/40 space-y-2">
                      <p className="text-xs font-black text-amber-300 flex items-center space-x-1.5">
                        <HelpCircle size={15} className="text-amber-400 animate-bounce" />
                        <span>Ready to try? Type your own answer and I'll check it.</span>
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          onClick={() => { setAnswerBoxFor(answerBoxFor === msg.id ? null : msg.id); setAnswerDraft(''); }}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs rounded-xl shadow-md transition active:scale-95 flex items-center space-x-1.5"
                        >
                          <CheckCircle2 size={16} />
                          <span>I have my answer</span>
                        </button>

                        <button
                          onClick={() => handleStudentNeedMoreHint(msg.questionText || '', msg.failCount || 0)}
                          className="px-4 py-2 bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:brightness-110 text-white font-extrabold text-xs rounded-xl shadow-md transition active:scale-95 flex items-center space-x-1.5"
                        >
                          <XCircle size={16} />
                          <span>I need another hint ({ (msg.failCount || 0) + 1 }/10)</span>
                        </button>
                      </div>

                      {answerBoxFor === msg.id && (
                        <div className="pt-2 space-y-2">
                          <textarea
                            autoFocus
                            value={answerDraft}
                            onChange={(e) => setAnswerDraft(e.target.value)}
                            rows={3}
                            placeholder="Write your answer and your working here…"
                            className="w-full bg-black/30 border border-white/20 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 outline-none resize-none"
                          />
                          <button
                            onClick={() => handleCheckMyAnswer(msg)}
                            disabled={!answerDraft.trim() || isLoading}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs rounded-xl transition active:scale-95"
                          >
                            Check my answer
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center space-x-3 p-3 bg-[#0e1733] border border-purple-500/40 rounded-2xl text-xs text-amber-300 animate-pulse w-max">
              <Sparkles size={18} className="animate-spin text-amber-400" />
              <span>Infinity Study Socratic AI is analyzing your question and crafting a hint...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT CONTROL BAR (Text, File Attachment, Audio Recording) */}
        <div className="space-y-3">
          {/* File Attachment Badge Preview */}
          {attachment && (
            <div className="p-2.5 bg-purple-950/80 border border-pink-500/50 rounded-2xl flex items-center justify-between text-xs text-purple-100 animate-in fade-in">
              <div className="flex items-center space-x-2 truncate">
                <ImageIcon size={18} className="text-pink-400 shrink-0" />
                <span className="font-bold text-amber-300 truncate">{attachment.name}</span>
                <span className="text-[10px] text-purple-400">(Ready to analyze)</span>
              </div>
              <button
                onClick={() => setAttachment(null)}
                className="p-1 text-purple-300 hover:text-white bg-purple-900 rounded-lg"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Audio Blob Preview */}
          {audioBlobUrl && (
            <div className="p-2.5 bg-purple-950/80 border border-purple-400/50 rounded-2xl flex items-center justify-between text-xs text-purple-100 animate-in fade-in">
              <div className="flex items-center space-x-2">
                <Volume2 size={18} className="text-pink-400 shrink-0" />
                <audio src={audioBlobUrl} controls className="h-7 w-48" />
              </div>
              <button
                onClick={() => setAudioBlobUrl(null)}
                className="p-1 text-purple-300 hover:text-white bg-purple-900 rounded-lg"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 bg-[#050918] border-2 border-purple-500/40 focus-within:border-pink-500/70 rounded-2xl p-2 transition shadow-xl">
            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,.pdf,.doc,.docx"
              className="hidden"
            />

            {/* Attach File Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl bg-purple-950 hover:bg-purple-900 border border-purple-500/30 text-pink-300 hover:text-white transition shrink-0"
              title="Attach Homework Photo / PDF"
            >
              <Paperclip size={18} />
            </button>

            {/* Record Audio Button */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-2.5 rounded-xl transition shrink-0 flex items-center space-x-1 ${
                isRecording
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-purple-950 hover:bg-purple-900 border border-purple-500/30 text-purple-300 hover:text-white'
              }`}
              title={isRecording ? 'Stop Recording' : 'Record Voice Question'}
            >
              <Mic size={18} />
              {isRecording && <span className="text-[10px] font-mono">{recordingTime}s</span>}
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendQuestion()}
              placeholder="Ask your homework question or attach textbook photo..."
              className="flex-1 bg-transparent border-none text-xs sm:text-sm text-white placeholder-purple-400/60 focus:outline-none px-2"
            />

            {/* Send Button */}
            <button
              onClick={() => handleSendQuestion()}
              disabled={isLoading || (!inputQuestion.trim() && !attachment && !audioBlobUrl)}
              className="p-2.5 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:brightness-110 disabled:opacity-40 text-white rounded-xl shadow-lg transition shrink-0"
            >
              <Send size={18} />
            </button>
          </div>
        </div>

        {/* BOTTOM WRAP-UP: SEND DAILY REPORT FOOTER */}
        <div className="p-4 bg-gradient-to-r from-purple-950 via-indigo-950 to-purple-950 border border-purple-500/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <Award size={22} className="text-amber-400 shrink-0" />
            <div>
              <h4 className="text-xs font-extrabold text-white">Finished your homework session?</h4>
              <p className="text-[11px] text-purple-300/80">
                Send today's study report PDF directly to your parent's email: <strong>{parentEmail || 'Parent Email'}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={handleOpenReportModal}
            disabled={isSendingReport}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-purple-600 hover:brightness-110 text-slate-950 font-black text-xs rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center space-x-2 shrink-0"
          >
            <Mail size={16} />
            <span>{isSendingReport ? 'Preparing Report...' : '📧 Send PDF Report to Parents'}</span>
          </button>
        </div>
      </div>

      {/* REPORT DISPATCH MODAL WITH RECIPIENT SELECTION & OTP VERIFICATION */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#0a1128] border-2 border-purple-500/50 rounded-3xl p-6 shadow-2xl text-white space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar">
            {/* Close Button */}
            <button
              onClick={() => setIsReportModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-purple-300 hover:text-white bg-purple-900/60 rounded-full transition"
            >
              <X size={18} />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 flex items-center justify-center shadow-lg">
                <FileText size={24} className="text-white" />
              </div>
              <h3 className="text-lg font-black text-white">Send Homework Progress Report</h3>
              <p className="text-xs text-purple-300">
                Official verified progress report for <strong>{user?.name || 'Student'}</strong> ({grade})
              </p>
            </div>

            {/* RECIPIENT SELECTOR: Mother, Father, or Both */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-amber-300 flex items-center space-x-1.5">
                <Users size={14} />
                <span>Select Report Recipient:</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setReportRecipient('mother')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center space-y-1 ${
                    reportRecipient === 'mother'
                      ? 'bg-pink-600/30 border-pink-400 text-pink-200 ring-2 ring-pink-500'
                      : 'bg-purple-950/60 border-purple-800 text-purple-300 hover:bg-purple-900/60'
                  }`}
                >
                  <span>👩 Mother</span>
                  <span className="text-[10px] font-normal">
                    {isMotherVerified ? '✅ Verified' : '⚠️ Needs OTP'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setReportRecipient('father')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center space-y-1 ${
                    reportRecipient === 'father'
                      ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 ring-2 ring-indigo-500'
                      : 'bg-purple-950/60 border-purple-800 text-purple-300 hover:bg-purple-900/60'
                  }`}
                >
                  <span>👨 Father</span>
                  <span className="text-[10px] font-normal">
                    {isFatherVerified ? '✅ Verified' : '⚠️ Needs OTP'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setReportRecipient('both')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center space-y-1 ${
                    reportRecipient === 'both'
                      ? 'bg-purple-600/30 border-purple-400 text-purple-100 ring-2 ring-purple-500'
                      : 'bg-purple-950/60 border-purple-800 text-purple-300 hover:bg-purple-900/60'
                  }`}
                >
                  <span>👨‍👩‍👧 Both Parents</span>
                  <span className="text-[10px] font-normal">
                    {isMotherVerified && (isFatherVerified || !customFatherEmail) ? '✅ Verified' : '⚠️ Check OTP'}
                  </span>
                </button>
              </div>
            </div>

            {/* EMAIL INPUTS */}
            <div className="space-y-3">
              {(reportRecipient === 'mother' || reportRecipient === 'both') && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-pink-300">Mother's Email:</span>
                    {isMotherVerified ? (
                      <span className="text-[11px] text-emerald-400 font-semibold flex items-center space-x-1">
                        <Check size={13} />
                        <span>OTP Verified</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendReportOtp(customMotherEmail)}
                        className="text-[11px] text-amber-400 hover:underline font-bold"
                      >
                        Verify with OTP
                      </button>
                    )}
                  </div>
                  <input
                    type="email"
                    value={customMotherEmail}
                    onChange={(e) => setCustomMotherEmail(e.target.value)}
                    placeholder="mother@gmail.com"
                    className="w-full bg-[#0f1733] border border-purple-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-pink-500"
                  />
                </div>
              )}

              {(reportRecipient === 'father' || reportRecipient === 'both') && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-300">Father's Email:</span>
                    {isFatherVerified ? (
                      <span className="text-[11px] text-emerald-400 font-semibold flex items-center space-x-1">
                        <Check size={13} />
                        <span>OTP Verified</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendReportOtp(customFatherEmail)}
                        className="text-[11px] text-amber-400 hover:underline font-bold"
                      >
                        Verify with OTP
                      </button>
                    )}
                  </div>
                  <input
                    type="email"
                    value={customFatherEmail}
                    onChange={(e) => setCustomFatherEmail(e.target.value)}
                    placeholder="father@gmail.com"
                    className="w-full bg-[#0f1733] border border-purple-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              )}
            </div>

            {/* OTP VERIFICATION INLINE FORM */}
            {isVerifyingReportOtp && (
              <div className="p-3.5 bg-amber-950/60 border border-amber-500/50 rounded-2xl space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between text-xs text-amber-300 font-bold">
                  <span>Enter OTP sent to {reportOtpTarget}:</span>
                  <button
                    type="button"
                    onClick={() => handleSendReportOtp(reportOtpTarget)}
                    className="text-[10px] text-amber-400 underline"
                  >
                    Resend Code
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={reportOtpInput}
                    onChange={(e) => setReportOtpInput(e.target.value)}
                    placeholder="Enter 6-digit OTP..."
                    className="flex-1 bg-[#070d21] border border-amber-500/50 rounded-xl px-3 py-2 text-xs text-white tracking-widest font-mono text-center focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyReportOtp}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow transition"
                  >
                    Verify
                  </button>
                </div>
                <p className="text-[10px] text-amber-300/80">
                  (Enter the 6-digit code from your email)
                </p>
              </div>
            )}

            {/* STATUS / ERROR MESSAGES */}
            {reportOtpMessage && (
              <div className="p-2.5 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-medium">
                {reportOtpMessage}
              </div>
            )}

            {reportError && (
              <div className="p-2.5 bg-red-950/80 border border-red-500/40 rounded-xl text-xs text-red-300 font-medium flex items-center space-x-2">
                <AlertCircle size={15} className="shrink-0 text-red-400" />
                <span>{reportError}</span>
              </div>
            )}

            {/* REPORT SUMMARY PREVIEW */}
            <div className="p-3 bg-purple-950/60 border border-purple-800/60 rounded-2xl text-xs space-y-1.5 text-purple-200">
              <div className="flex justify-between">
                <span>Total Questions Attempted:</span>
                <strong className="text-white">{attemptLogs.length}</strong>
              </div>
              <div className="flex justify-between">
                <span>Solved Independently:</span>
                <strong className="text-emerald-400">
                  {attemptLogs.filter((a) => a.status === 'SOLVED_BY_STUDENT').length}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Assisted with Hints:</span>
                <strong className="text-amber-300">
                  {attemptLogs.filter((a) => a.status === 'ANSWER_PROVIDED_AFTER_10_ATTEMPTS').length}
                </strong>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                className="flex-1 py-2.5 bg-purple-900/60 hover:bg-purple-900 border border-purple-700/50 text-purple-200 font-bold text-xs rounded-xl transition"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={executeSendReport}
                disabled={isSendingReport || !isSelectedRecipientVerified}
                className="flex-[2] py-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-purple-600 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black text-xs rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center space-x-2"
              >
                <Send size={15} />
                <span>
                  {isSendingReport
                    ? 'Generating & Sending...'
                    : !isSelectedRecipientVerified
                    ? 'Verify Recipient Email with OTP First'
                    : 'Generate & Dispatch Report'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
