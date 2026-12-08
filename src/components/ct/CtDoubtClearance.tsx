import React, { useState } from 'react';
import {
  Send,
  Sparkles,
  HelpCircle,
  Volume2,
  VolumeX,
  Copy,
  Check,
  BookOpen,
  Code,
  Brain,
  Flame,
  Terminal,
  RotateCcw,
  CheckCircle2,
  Bot,
  Loader2
} from 'lucide-react';
import { callGeminiApi, sanitizeChatHistory } from '../../lib/geminiApiHandler';
import { FormattedText } from '../FormattedText';

interface DoubtMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  codeSnippet?: string;
}

interface CtDoubtClearanceProps {
  selectedGrade?: string;
  targetGrade?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade?: string) => void;
  onRecordProgress?: (type: 'doubt') => void;
}

const CT_SYSTEM_PROMPT = `SYSTEM: You are the Infinity Computational Thinking Expert. 
1. DIRECT ANSWERS: When a student asks a question, YOU MUST GIVE THEM THE DIRECT, COMPLETE ANSWER, solution, or exact code they need immediately. Do not withhold the answer. Do not just reply with generic definitions of what CT concepts are unless explicitly asked. Solve their specific problem directly and concisely.
2. FORMATTING RULES: You must write in a warm, human-friendly tone. YOU ARE STRICTLY FORBIDDEN from using LaTeX math formatting or dollar signs ($ or $$). Write all code or math using standard plain text. Do not use standard dashes (-) or asterisks (*) for lists. Instead, use vibrant emojis like ⚡, ✨, 🚀, or 💡 as your bullet points to make the text look beautiful.`;

const PRESET_DOUBTS_BY_GRADE: Record<string, string[]> = {
  'Class 1': [
    'What is a pattern and how can I find it in my toys? 🧸',
    'How do I tell a robot to walk 3 steps forward? 🤖'
  ],
  'Class 2': [
    'What does Decomposition mean when I pack my school bag? 🎒',
    'Can you explain what an algorithm is using a morning routine? ☀️'
  ],
  'Class 3': [
    'What is Abstraction and why do maps hide small details? 🗺️',
    'How do I find the missing number in 5, 10, 15, 20, _ ? 🔢'
  ],
  'Class 4': [
    'What is an IF-ELSE condition in simple words? 💡',
    'How does a computer use loops to repeat a dance move? 💃'
  ],
  'Class 5': [
    'What is the Input-Process-Output (IPO) model? ⚙️',
    'How can I break down a video game into 4 smaller parts? 🎮'
  ],
  'Class 6': [
    'What are the standard flowchart symbols for Start, Process, Decision, and Input/Output?',
    'Explain the Input-Process-Output (IPO) model with a real-life calculator example.'
  ],
  'Class 7': [
    'What is the difference between a FOR loop and a WHILE loop in Python with an example?',
    'How do boolean operators (AND, OR, NOT) work in Python conditions?'
  ],
  'Class 8': [
    'Why do we need Decomposition when creating a school management app in Python?',
    'Explain the 5 stages of the CBSE AI Project Cycle and the 4Ws Canvas.'
  ],
  'Class 9': [
    'How does Linear Search work, and what is its best vs worst-case time complexity?',
    'What is the difference between Rule-Based AI and Learning-Based AI models in CBSE AI Code 417?'
  ],
  'Class 10': [
    'Why is Binary Search O(log n) while Linear Search is O(n)? Explain with 16 elements.',
    'Explain how Stacks (LIFO) and Queues (FIFO) differ with real-world browser back button and print queues.',
    'How do I calculate Precision and Recall from a Confusion Matrix in CBSE AI Code 417?',
    'Explain NLP Text Normalization: Tokenization, Stopwords Removal, and Bag of Words.'
  ],
  'Class 11': [
    'Explain Python LEGB variable scope resolution order with a code example.',
    'How does the Call Stack operate during recursive function calls in Python?',
    'Explain the difference between positional, default, and keyword arguments in Python functions.'
  ],
  'Class 12': [
    'How do I write 3-mark CBSE Board Exam PUSH and POP functions for a Stack of student dictionaries?',
    'What is the difference between pickle.dump() and pickle.load() in binary file handling?',
    'In CBSE Computer Science, what causes Stack Underflow and how do I prevent it?'
  ]
};

export const CtDoubtClearance: React.FC<CtDoubtClearanceProps> = ({
  selectedGrade,
  targetGrade,
  onSaveToNotes,
  onRecordProgress
}) => {
  const currentGrade = selectedGrade || targetGrade || 'Class 6';
  const presetDoubts = PRESET_DOUBTS_BY_GRADE[currentGrade] || PRESET_DOUBTS_BY_GRADE['Class 6'] || PRESET_DOUBTS_BY_GRADE['Class 10'];

  const [messages, setMessages] = useState<DoubtMessage[]>([
    {
      id: 'welcome_doubt',
      sender: 'ai',
      text: `👋 Hello! I am the **Infinity Computational Thinking Expert** for **${currentGrade}**! 🌟\n\nI am here to guide you through Algorithmic Logic, Decomposition, Pattern Recognition, and Abstraction using simple real-world analogies, Scratch block logic, and Python step-by-step! Ask me any doubt below. 🚀`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSendDoubt = async (queryText?: string) => {
    const textToSend = queryText || inputQuery.trim();
    if (!textToSend || isLoading) return;

    const userMsg: DoubtMessage = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      // Build conversation history for context
      const chatHistory = sanitizeChatHistory(
        messages.slice(-6).map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text
        }))
      );

      // Inject exact System Prompt
      const fullPrompt = `${CT_SYSTEM_PROMPT}\n\nStudent Grade: ${currentGrade}\nStudent Question: ${textToSend}`;

      const response = await callGeminiApi('/api/chat', {
        message: fullPrompt,
        studentClass: currentGrade,
        subject: 'Computational Thinking',
        mode: 'computational_thinking',
        history: chatHistory
      });

      if (response.success && response.reply) {
        const aiMsg: DoubtMessage = {
          id: `ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          sender: 'ai',
          text: response.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, aiMsg]);
        if (onRecordProgress) onRecordProgress('doubt');
      } else {
        const errorDetail = response.error || 'Unable to fetch response from AI server.';
        const errorMsg: DoubtMessage = {
          id: `ai_err_${Date.now()}`,
          sender: 'ai',
          text: `⚠️ **Connection Notice:** ${errorDetail}\n\nPlease verify your connection and try asking your question again.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, errorMsg]);
      }
    } catch (err: any) {
      const errorMsg: DoubtMessage = {
        id: `ai_err_${Date.now()}`,
        sender: 'ai',
        text: `⚠️ **Error:** Something went wrong while connecting to the AI backend. Please try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }
      // Strip markdown symbols for clearer speech
      const textToSpeak = text
        .replace(/[*_#`~[\]]/g, ' ')
        .replace(/\n+/g, '. ');

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    const timer = setTimeout(() => setCopiedId(null), 2000);
    return () => clearTimeout(timer);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-3xl text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-white/20 text-white text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
              <Bot size={13} className="text-yellow-300" />
              <span>Infinity Computational Thinking Expert • {currentGrade}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              NEP 2020 Computational Thinking AI Tutor 🤖
            </h2>
            <p className="text-xs sm:text-sm text-purple-100 max-w-2xl">
              Connected directly to the real LLM backend. Learn algorithmic logic, decomposition, pattern recognition, and abstraction through step-by-step guidance!
            </p>
          </div>

          <button
            onClick={() => setMessages([messages[0]])}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
          >
            <RotateCcw size={14} />
            <span>Reset Chat</span>
          </button>
        </div>

        {/* Preset Suggestions */}
        <div className="mt-4 pt-4 border-t border-white/20">
          <div className="text-[11px] font-bold text-white/80 uppercase tracking-wider mb-2">
            💡 Practice Prompts for {currentGrade}:
          </div>
          <div className="flex flex-wrap gap-2">
            {presetDoubts.map((doubt, i) => (
              <button
                key={`preset_${currentGrade}_${i}`}
                onClick={() => handleSendDoubt(doubt)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-medium transition text-left truncate max-w-full"
              >
                {doubt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm min-h-[420px] flex flex-col justify-between space-y-4">
        <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
          {messages.map(msg => {
            const isAi = msg.sender === 'ai';

            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isAi ? '' : 'flex-row-reverse space-x-reverse'}`}
              >
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm flex-shrink-0 shadow-sm ${
                    isAi ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'
                  }`}
                >
                  {isAi ? '🤖' : '🎓'}
                </div>

                <div
                  className={`max-w-[90%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isAi
                      ? 'bg-slate-900/95 dark:bg-slate-900/95 text-slate-100 dark:text-slate-100 border border-slate-700/80 dark:border-slate-700/80 shadow-md backdrop-blur-md'
                      : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md font-medium'
                  }`}
                >
                  {isAi ? (
                    <div className="prose prose-invert max-w-none text-slate-100 leading-relaxed font-normal">
                      <FormattedText content={msg.text} />
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap font-medium text-white">{msg.text}</div>
                  )}

                  {msg.codeSnippet && (
                    <div className="mt-3 p-3 bg-slate-950 text-emerald-300 font-mono text-xs rounded-xl border border-slate-800 overflow-x-auto">
                      <pre>{msg.codeSnippet}</pre>
                    </div>
                  )}

                  {/* Actions for AI messages */}
                  {isAi && (
                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-700/70 text-[11px] text-slate-400">
                      <span className="font-mono text-slate-400">{msg.timestamp}</span>
                      <div className="flex items-center space-x-2 text-slate-300">
                        <button
                          onClick={() => handleSpeak(msg.text)}
                          className="hover:text-purple-600 dark:hover:text-purple-400 transition p-1"
                          title="Read Out Loud"
                        >
                          <Volume2 size={14} />
                        </button>
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="hover:text-purple-600 dark:hover:text-purple-400 transition p-1"
                          title="Copy Answer"
                        >
                          {copiedId === msg.id ? (
                            <Check size={14} className="text-emerald-500" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                        {onSaveToNotes && (
                          <button
                            onClick={() =>
                              onSaveToNotes(
                                'CT Explanation',
                                msg.text,
                                'Computational Thinking',
                                currentGrade
                              )
                            }
                            className="hover:text-purple-600 dark:hover:text-purple-400 transition p-1"
                            title="Save to Notes"
                          >
                            <BookOpen size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Interactive Loading State with "🧠 Processing Logic..." */}
          {isLoading && (
            <div className="flex items-start space-x-3">
              <div className="w-9 h-9 rounded-2xl bg-purple-600/20 text-purple-600 dark:text-purple-300 flex items-center justify-center text-sm flex-shrink-0">
                🤖
              </div>
              <div className="p-4 bg-purple-50/80 dark:bg-purple-950/40 rounded-2xl border border-purple-200 dark:border-purple-800/60 shadow-sm flex items-center space-x-3 text-purple-900 dark:text-purple-200">
                <Brain className="animate-pulse text-purple-600 dark:text-purple-400" size={18} />
                <div className="flex flex-col">
                  <span className="font-bold text-xs sm:text-sm flex items-center space-x-1.5">
                    <span>🧠 Processing Logic...</span>
                  </span>
                  <span className="text-[11px] text-purple-600/80 dark:text-purple-300/80">
                    Applying decomposition and algorithmic reasoning
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendDoubt();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={e => setInputQuery(e.target.value)}
              placeholder={`Ask any ${currentGrade} question or code doubt (Scratch, Python, Logic)...`}
              disabled={isLoading}
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || isLoading}
              className="p-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-2xl shadow-md transition active:scale-95 flex items-center justify-center flex-shrink-0"
              title="Send to Computational Thinking Expert"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
