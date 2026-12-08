import React, { useState, useRef, useEffect } from 'react';
import { FormattedText } from './FormattedText';
import {
  Heart,
  Apple,
  Moon,
  Smile,
  Sparkles,
  Send,
  User,
  Bot,
  Paperclip,
  X,
  FileText,
  Volume2,
  Copy,
  Check,
  Brain,
  Shield,
  Sun,
  Coffee,
  HeartHandshake,
  Activity,
  Dumbbell,
  Calendar,
  Flame,
  Utensils,
  Zap,
  Printer,
  Download,
  Award
} from 'lucide-react';
import Markdown from 'react-markdown';
import { UserProfile } from '../types';
import { VoiceInputButton } from './VoiceInputButton';
import { showToast } from '../lib/emailUtils';

interface HealthDietViewProps {
  user: UserProfile;
  selectedGrade: string;
}

interface WelfareMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  attachment?: {
    name: string;
    previewUrl?: string;
  };
}

export const HealthDietView: React.FC<HealthDietViewProps> = ({ user, selectedGrade }) => {
  // Navigation Subtabs: 'welfare_chat' | 'diet_planner' | 'exercise_planner'
  const [activeSubTab, setActiveSubTab] = useState<'welfare_chat' | 'diet_planner' | 'exercise_planner'>('welfare_chat');

  // --- 1. Welfare Chat State ---
  const [messages, setMessages] = useState<WelfareMessage[]>([
    {
      id: 'welcome_1',
      sender: 'bot',
      text: `Hello ${user.name || 'dear student'}! 💚 I am your **Infinity Study Student Welfare & Caring Guardian AI**. 

I am here to ensure that while you excel in studies, you also stay **physically healthy, mentally peaceful, and emotionally strong**. 

How are you feeling today? You can ask me about:
- 🍏 **Exam Season Diet & Brain Power Foods** (best meals for memory & focus)
- 😴 **Sleep & Screen Break Routines** (combating fatigue & eye strain)
- 🧘 **Handling Exam Fear & Anxiety** (staying calm and confident)
- ❤️ **Parent-Child Relationship & Family Harmony** (feeling supported as a beloved child)
- 💧 **Daily Hydration & Energy Boosters**

Feel free to attach a picture of your daily meal plan or study schedule, or talk to me using voice!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachment, setAttachment] = useState<{
    name: string;
    previewUrl?: string;
    mimeType: string;
    data: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // --- 2. Diet Planner State ---
  const [dietType, setDietType] = useState<'vegetarian' | 'non_veg' | 'balanced' | 'quick_exam'>('vegetarian');
  const [dietGoal, setDietGoal] = useState<'brain_power' | 'stamina_energy' | 'exam_season' | 'immunity'>('brain_power');
  const [generatedDietPlan, setGeneratedDietPlan] = useState<string | null>(null);
  const [isGeneratingDiet, setIsGeneratingDiet] = useState(false);
  const [dietCopied, setDietCopied] = useState(false);

  // --- 3. Exercise & Fitness Planner State ---
  const [workoutType, setWorkoutType] = useState<'study_break_stretch' | 'eye_posture' | 'morning_yoga' | 'quick_cardio'>('study_break_stretch');
  const [fitnessLevel, setFitnessLevel] = useState<'beginner' | 'moderate' | 'energetic'>('beginner');
  const [generatedExercisePlan, setGeneratedExercisePlan] = useState<string | null>(null);
  const [isGeneratingExercise, setIsGeneratingExercise] = useState(false);
  const [exerciseCopied, setExerciseCopied] = useState(false);

  // Scroll chat container to bottom cleanly when new messages arrive
  useEffect(() => {
    if (activeSubTab === 'welfare_chat' && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages.length, isLoading, activeSubTab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      showToast('File size is too large. Please select a photo or document under 8MB.', 'error');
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

  const handleSend = async (queryToSend?: string) => {
    const query = (queryToSend || inputText).trim();
    if ((!query && !attachment) || isLoading) return;

    const currentAttachment = attachment;
    const userMsg: WelfareMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: currentAttachment ? { name: currentAttachment.name, previewUrl: currentAttachment.previewUrl } : undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setAttachment(null);
    setIsLoading(true);

    try {
      const systemWelfarePrompt = `
You are the Infinity Study Student Welfare & Caring Guardian AI.
Your absolute mission is to care for the holistic health, diet, emotional balance, and goodness of school students in Class 1 to 12.

Key Responsibilities & Principles:
1. **Nourishment & Physical Health**: Offer warm, practical advice on brain-boosting foods (nuts, fruits, water, green veggies, light exam snacks), avoiding junk/caffeine overload, maintaining good posture, and taking 20-20-20 screen breaks.
2. **Child-Parent Harmony & Goodness**: Remind the student that they are deeply loved by their parents and teachers. Teach them how to express their feelings respectfully to their parents, balance studies with family time, and appreciate their parents' hard work.
3. **Emotional Support**: Be an empathetic, gentle listener when they feel stressed, anxious, or overwhelmed by exams or peer comparison. Provide positive affirmations and remind them that exam marks do not define their character or potential.
4. **Friendly & Uplifting Tone**: Use warm formatting with markdown bullet points, heart emojis, and caring language suitable for a student in ${selectedGrade}.
`;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'welfare',
          message: query,
          studentClass: selectedGrade,
          subject: 'Health & Welfare',
          history: messages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
          attachment: currentAttachment
            ? { mimeType: currentAttachment.mimeType, data: currentAttachment.data, name: currentAttachment.name }
            : null,
        }),
      });

      const data = await response.json();
      const replyText = data.reply || "Always remember that your health, happiness, and peace of mind come first! Eat well, sleep deeply, and believe in yourself! 💚";

      const botMsg: WelfareMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Welfare AI Error:', err);
      const errorMsg: WelfareMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'I am right here with you! Please ensure your connection is steady and ask me again. 💚',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateDietPlan = async () => {
    setIsGeneratingDiet(true);
    try {
      const dietPrompt = `
Generate a comprehensive, healthy, child-friendly 7-Day Student Diet & Nutrition Plan for a student in ${selectedGrade}.
Preferences:
- Diet Style: ${dietType.replace('_', ' ').toUpperCase()}
- Focus Goal: ${dietGoal.replace('_', ' ').toUpperCase()}

Format the response clearly with Markdown:
1. 🌟 **Daily Nutrition Goals** (Hydration, Brain power nutrients like Omega 3, Vitamin B, Iron)
2. 🥗 **Sample Daily Schedule** (Breakfast, Mid-Morning Snack, Lunch, Evening Energy Snack, Dinner)
3. 🧠 **Exam Season Memory Boosters** (Easy snacks to eat while studying)
4. 🚫 **Foods to Avoid During Study Time** (Heavy sugar, excessive caffeine, greasy junk food)
5. ❤️ **Parent Tip**: A short loving message to share with parents for home-cooked meals.
`;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: dietPrompt,
          studentClass: selectedGrade,
          subject: 'Diet Planner',
        }),
      });

      const data = await response.json();
      setGeneratedDietPlan(data.reply || 'Diet Plan generated successfully!');
    } catch (err) {
      console.error('Diet Planner Error:', err);
      setGeneratedDietPlan('Unable to generate diet plan at the moment. Please try again!');
    } finally {
      setIsGeneratingDiet(false);
    }
  };

  const handleGenerateExercisePlan = async () => {
    setIsGeneratingExercise(true);
    try {
      const workoutPrompt = `
Generate an energizing, safe, 10-15 Minute Daily Student Exercise & Fitness Routine for a student in ${selectedGrade}.
Category: ${workoutType.replace(/_/g, ' ').toUpperCase()}
Level: ${fitnessLevel.toUpperCase()}

Format with Markdown:
1. 🧘 **Warm-up & Posture Setup** (2 minutes - neck rolls, shoulder rolls)
2. ⚡ **Core Routine Exercises** (3-4 step-by-step easy exercises with reps/time)
3. 👁️ **Eye Relaxation & Screen Relief Routine** (20-20-20 rule, eye palming)
4. 🌬️ **Breathing & Mind Calm Routine** (Box breathing for exam focus)
5. 🏆 **Daily Health Badge Target**: A fun motivational fitness challenge for today!
`;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: workoutPrompt,
          studentClass: selectedGrade,
          subject: 'Exercise Planner',
        }),
      });

      const data = await response.json();
      setGeneratedExercisePlan(data.reply || 'Exercise Routine generated successfully!');
    } catch (err) {
      console.error('Exercise Planner Error:', err);
      setGeneratedExercisePlan('Unable to generate exercise routine at the moment. Please try again!');
    } finally {
      setIsGeneratingExercise(false);
    }
  };

  const handleCopyText = (text: string, setCopiedFn: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopiedFn(true);
    setTimeout(() => setCopiedFn(false), 2000);
  };

  const quickTopics = [
    {
      title: 'Exam Season Brain Food',
      icon: Apple,
      color: 'from-emerald-600 to-teal-600',
      prompt: 'What are the best healthy foods and snacks I should eat during exam preparation to stay focused and active?',
    },
    {
      title: 'Handling Exam Anxiety',
      icon: Heart,
      color: 'from-rose-600 to-pink-600',
      prompt: 'I am feeling nervous and stressed about my upcoming exams. Can you guide me on how to calm my mind and stay confident?',
    },
    {
      title: 'Sleep & Screen Rest',
      icon: Moon,
      color: 'from-indigo-600 to-purple-600',
      prompt: 'How many hours should I sleep during study time, and how can I protect my eyes from phone/laptop screen fatigue?',
    },
    {
      title: 'Talking to Parents',
      icon: HeartHandshake,
      color: 'from-amber-600 to-orange-600',
      prompt: 'How can I communicate nicely with my parents about my study pressure and make them feel happy and proud?',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/80 via-purple-950/90 to-teal-950/80 border border-emerald-500/40 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-purple-600 flex items-center justify-center shadow-lg text-white shrink-0">
              <Heart size={30} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 bg-emerald-900/60 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                  Student Welfare, Diet & Fitness AI
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-300 bg-purple-900/60 px-2.5 py-0.5 rounded-full border border-purple-500/40">
                  {selectedGrade}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Health, Diet & Student Care Companion
              </h2>
              <p className="text-xs sm:text-sm text-emerald-200/90 mt-0.5 max-w-2xl">
                Dedicated to your physical vitality, wholesome diet planner, daily exercise routines, emotional strength, and harmonious family bond.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
        <button
          onClick={() => setActiveSubTab('welfare_chat')}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'welfare_chat'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400 shadow-lg'
              : 'bg-[#0d142a] text-emerald-200 border-emerald-900/60 hover:bg-emerald-900/40'
          }`}
        >
          <Heart size={16} />
          <span>💚 Caring Guardian AI Chat</span>
        </button>

        <button
          onClick={() => setActiveSubTab('diet_planner')}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'diet_planner'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400 shadow-lg'
              : 'bg-[#0d142a] text-emerald-200 border-emerald-900/60 hover:bg-emerald-900/40'
          }`}
        >
          <Apple size={16} />
          <span>🍏 Student Diet & Nutrition Planner</span>
        </button>

        <button
          onClick={() => setActiveSubTab('exercise_planner')}
          className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'exercise_planner'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400 shadow-lg'
              : 'bg-[#0d142a] text-emerald-200 border-emerald-900/60 hover:bg-emerald-900/40'
          }`}
        >
          <Dumbbell size={16} />
          <span>🏃 Fitness & Posture Exercise Planner</span>
        </button>
      </div>

      {/* TAB 1: Caring Guardian AI Chat */}
      {activeSubTab === 'welfare_chat' && (
        <div className="space-y-6">
          {/* Quick Action Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickTopics.map((qt, idx) => {
              const IconComp = qt.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSend(qt.prompt)}
                  disabled={isLoading}
                  className={`p-3.5 rounded-2xl bg-gradient-to-br ${qt.color} hover:brightness-110 text-left text-white shadow-lg transition flex flex-col justify-between space-y-2 group border border-white/20`}
                >
                  <div className="p-2 bg-black/20 rounded-xl w-max group-hover:scale-110 transition">
                    <IconComp size={20} />
                  </div>
                  <div>
                    <span className="block font-bold text-xs sm:text-sm">{qt.title}</span>
                    <span className="text-[10px] text-white/80 line-clamp-1">Click to get instant advice</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Main Welfare Chat Container */}
          <div className="bg-[#0d142a] border border-emerald-500/30 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col h-[550px]">
            <div className="flex items-center justify-between border-b border-purple-900/50 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <Activity className="text-emerald-400" size={18} />
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  CARING GUARDIAN AI DIALOGUE ({selectedGrade})
                </h3>
              </div>
              <span className="text-[11px] text-purple-300 font-semibold bg-purple-900/50 px-3 py-1 rounded-full border border-purple-500/30">
                💚 100% Empathetic & Safe
              </span>
            </div>

            {/* Message List */}
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs shadow-md ${
                      msg.sender === 'user'
                        ? 'bg-purple-600'
                        : 'bg-gradient-to-tr from-emerald-500 to-teal-500'
                    }`}
                  >
                    {msg.sender === 'user' ? <User size={16} /> : <Heart size={16} />}
                  </div>

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-md text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-purple-700 text-white rounded-tr-none'
                        : 'bg-[#141d3c] border border-emerald-500/30 text-purple-100 rounded-tl-none'
                    }`}
                  >
                    {/* User Attachment Preview */}
                    {msg.attachment && (
                      <div className="mb-2 p-2 bg-black/30 rounded-lg flex items-center space-x-2">
                        <FileText size={16} className="text-amber-400" />
                        <span className="text-xs font-medium text-amber-200 truncate">{msg.attachment.name}</span>
                      </div>
                    )}

                    <FormattedText content={msg.text} />

                    <div className="mt-2 flex items-center justify-between text-[10px] text-purple-300/70 border-t border-purple-800/30 pt-1.5">
                      <span>{msg.timestamp}</span>
                      {msg.sender === 'bot' && (
                        <button
                          onClick={() => handleCopyText(msg.text, (v) => setCopiedId(v ? msg.id : null))}
                          className="flex items-center space-x-1 hover:text-white transition"
                          title="Copy advice"
                        >
                          {copiedId === msg.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white animate-pulse">
                    <Heart size={16} />
                  </div>
                  <div className="bg-[#141d3c] border border-emerald-500/30 rounded-2xl p-3 text-xs text-emerald-300 flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>Preparing personalized health & emotional care advice...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="mt-4 pt-3 border-t border-purple-900/50 space-y-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,.pdf,.doc,.docx,.txt"
                className="hidden"
              />

              {attachment && (
                <div className="flex items-center space-x-2 bg-emerald-950/80 border border-emerald-500/50 rounded-xl px-3 py-1.5 text-xs text-emerald-200">
                  {attachment.previewUrl ? (
                    <img src={attachment.previewUrl} alt="Preview" className="w-6 h-6 rounded object-cover" />
                  ) : (
                    <FileText size={16} className="text-amber-400" />
                  )}
                  <span className="truncate max-w-[200px] font-medium">{attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="p-1 hover:bg-emerald-800 rounded-full text-emerald-300 hover:text-white"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}

              <div className="flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 bg-[#141d3c] hover:bg-purple-900/60 border border-emerald-500/40 rounded-2xl text-emerald-300 hover:text-white transition shrink-0"
                  title="Attach Meal Photo or Schedule"
                >
                  <Paperclip size={18} />
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSend();
                  }}
                  placeholder={attachment ? `Analyzing ${attachment.name}... Press Send` : "Ask about diet, stress, sleep, or family harmony..."}
                  className="flex-1 bg-[#141d3c] border border-emerald-500/40 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-emerald-300/50 focus:outline-none focus:border-emerald-400 transition"
                />

                <VoiceInputButton
                  onTranscript={(transcript) => {
                    setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
                  }}
                  className="shrink-0"
                />

                <button
                  onClick={() => handleSend()}
                  disabled={isLoading || (!inputText.trim() && !attachment)}
                  className="bg-gradient-to-r from-emerald-600 via-teal-600 to-purple-600 hover:from-emerald-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg transition flex items-center space-x-1.5 disabled:opacity-50 shrink-0"
                >
                  <Send size={16} />
                  <span className="hidden sm:inline">Ask AI</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Student Diet & Nutrition Planner */}
      {activeSubTab === 'diet_planner' && (
        <div className="bg-[#0d142a] border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center space-x-3 border-b border-purple-900/50 pb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold shadow">
              <Apple size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Custom Student Diet & Nutrition Planner</h3>
              <p className="text-xs text-emerald-200">
                Generate a healthy, memory-boosting meal schedule tailored for {selectedGrade} students during exam and study periods.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Diet Style Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-200 flex items-center space-x-1">
                <Utensils size={14} className="text-emerald-400" />
                <span>Select Diet Preference:</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'vegetarian', name: '🥦 Vegetarian / Sattvic', desc: 'Pulses, paneer, veggies & fruits' },
                  { id: 'non_veg', name: '🍗 Balanced Non-Veg', desc: 'Eggs, fish, lean chicken & veggies' },
                  { id: 'balanced', name: '🍏 High-Energy Balanced', desc: 'Nuts, dairy, grains & greens' },
                  { id: 'quick_exam', name: '⚡ Quick Exam Snacks', desc: 'Easy 5-min healthy study bites' },
                ].map((dt) => (
                  <button
                    key={dt.id}
                    onClick={() => setDietType(dt.id as any)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      dietType === dt.id
                        ? 'bg-emerald-900/80 border-emerald-400 text-white shadow'
                        : 'bg-[#141d3c] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                    }`}
                  >
                    <span className="block font-bold text-xs">{dt.name}</span>
                    <span className="text-[10px] text-emerald-200/70">{dt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Health Goal Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-200 flex items-center space-x-1">
                <Brain size={14} className="text-purple-400" />
                <span>Select Primary Focus Goal:</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'brain_power', name: '🧠 Brain Power & Memory', desc: 'Focus, retention & alertness' },
                  { id: 'stamina_energy', name: '⚡ All-Day Energy', desc: 'No afternoon study fatigue' },
                  { id: 'exam_season', name: '📝 Exam Season Special', desc: 'Light, stress-free digestive meals' },
                  { id: 'immunity', name: '🛡️ Immunity & Health', desc: 'Vitamin C, iron & strength' },
                ].map((dg) => (
                  <button
                    key={dg.id}
                    onClick={() => setDietGoal(dg.id as any)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      dietGoal === dg.id
                        ? 'bg-purple-900/80 border-purple-400 text-white shadow'
                        : 'bg-[#141d3c] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                    }`}
                  >
                    <span className="block font-bold text-xs">{dg.name}</span>
                    <span className="text-[10px] text-purple-200/70">{dg.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={handleGenerateDietPlan}
              disabled={isGeneratingDiet}
              className="bg-gradient-to-r from-emerald-600 via-teal-600 to-purple-600 hover:from-emerald-500 hover:to-purple-500 text-white font-extrabold text-xs sm:text-sm px-8 py-3.5 rounded-2xl shadow-xl transition flex items-center space-x-2 disabled:opacity-50"
            >
              <Sparkles size={18} />
              <span>{isGeneratingDiet ? 'Generating Customized Diet Plan...' : `Generate ${selectedGrade} Student Diet Plan`}</span>
            </button>
          </div>

          {/* Generated Diet Output Box */}
          {generatedDietPlan && (
            <div className="mt-6 p-5 rounded-3xl bg-[#141d3c] border border-emerald-500/40 space-y-4 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-purple-800/50 pb-3">
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <Check size={16} className="text-emerald-400" />
                  <span>Personalized Student Nutrition Schedule ({selectedGrade})</span>
                </span>
                <button
                  onClick={() => handleCopyText(generatedDietPlan, setDietCopied)}
                  className="bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 px-3 py-1.5 rounded-xl border border-emerald-500/40 text-xs font-bold transition flex items-center space-x-1"
                >
                  {dietCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  <span>{dietCopied ? 'Copied' : 'Copy Plan'}</span>
                </button>
              </div>

              <FormattedText content={generatedDietPlan} />
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Fitness & Posture Exercise Planner */}
      {activeSubTab === 'exercise_planner' && (
        <div className="bg-[#0d142a] border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center space-x-3 border-b border-purple-900/50 pb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow">
              <Dumbbell size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Daily Student Fitness & Posture Exercise Planner</h3>
              <p className="text-xs text-purple-200">
                Quick 10-15 minute daily study break exercises, eye relaxation routines, and energizing posture stretches for {selectedGrade} students.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Workout Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-200 flex items-center space-x-1">
                <Flame size={14} className="text-amber-400" />
                <span>Select Workout Category:</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'study_break_stretch', name: '🧘 5-Min Study Break Stretch', desc: 'Quick neck, back & shoulder relief' },
                  { id: 'eye_posture', name: '👁️ Eye & Spine Care Routine', desc: 'Screen anti-strain & posture alignment' },
                  { id: 'morning_yoga', name: '🌅 Morning Mind Yoga', desc: 'Focus, deep breathing & flexibility' },
                  { id: 'quick_cardio', name: '⚡ 10-Min Energizing Cardio', desc: 'Jumping jacks & active boost' },
                ].map((wt) => (
                  <button
                    key={wt.id}
                    onClick={() => setWorkoutType(wt.id as any)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      workoutType === wt.id
                        ? 'bg-purple-900/80 border-purple-400 text-white shadow'
                        : 'bg-[#141d3c] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                    }`}
                  >
                    <span className="block font-bold text-xs">{wt.name}</span>
                    <span className="text-[10px] text-purple-200/70">{wt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity Level */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-200 flex items-center space-x-1">
                <Zap size={14} className="text-emerald-400" />
                <span>Select Intensity Level:</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'beginner', name: '🌱 Gentle & Easy', desc: 'Relaxing' },
                  { id: 'moderate', name: '⚡ Active & Steady', desc: 'Balanced' },
                  { id: 'energetic', name: '🔥 Energetic Boost', desc: 'High Energy' },
                ].map((fl) => (
                  <button
                    key={fl.id}
                    onClick={() => setFitnessLevel(fl.id as any)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      fitnessLevel === fl.id
                        ? 'bg-emerald-900/80 border-emerald-400 text-white shadow'
                        : 'bg-[#141d3c] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                    }`}
                  >
                    <span className="block font-bold text-xs">{fl.name}</span>
                    <span className="text-[10px] text-emerald-200/70">{fl.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={handleGenerateExercisePlan}
              disabled={isGeneratingExercise}
              className="bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-600 hover:from-purple-500 hover:to-emerald-500 text-white font-extrabold text-xs sm:text-sm px-8 py-3.5 rounded-2xl shadow-xl transition flex items-center space-x-2 disabled:opacity-50"
            >
              <Sparkles size={18} />
              <span>{isGeneratingExercise ? 'Generating Fitness Routine...' : `Generate ${selectedGrade} Student Fitness Routine`}</span>
            </button>
          </div>

          {/* Generated Exercise Output Box */}
          {generatedExercisePlan && (
            <div className="mt-6 p-5 rounded-3xl bg-[#141d3c] border border-purple-500/40 space-y-4 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-purple-800/50 pb-3">
                <span className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <Check size={16} className="text-emerald-400" />
                  <span>Personalized Student Exercise Routine ({selectedGrade})</span>
                </span>
                <button
                  onClick={() => handleCopyText(generatedExercisePlan, setExerciseCopied)}
                  className="bg-purple-900/80 hover:bg-purple-800 text-purple-200 px-3 py-1.5 rounded-xl border border-purple-500/40 text-xs font-bold transition flex items-center space-x-1"
                >
                  {exerciseCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  <span>{exerciseCopied ? 'Copied' : 'Copy Routine'}</span>
                </button>
              </div>

              <FormattedText content={generatedExercisePlan} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
