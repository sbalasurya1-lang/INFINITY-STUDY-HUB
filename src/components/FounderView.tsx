import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Award,
  Sparkles,
  Heart,
  Quote,
  Cpu,
  ShieldCheck,
  Zap,
  Globe,
  GraduationCap,
  Layers,
  Code,
  CheckCircle2,
  Calendar,
  Compass,
  ArrowRight,
  ExternalLink,
  MessageCircle,
  Users
} from 'lucide-react';
import { FounderData, TabType } from '../types';

const renderFormattedText = (text: string) => {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-black text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const DEFAULT_FOUNDER_DATA: FounderData = {
  name: "Balasurya S",
  title: "Founder & Developer of Infinity study . hub ♾️",
  lifespan: "Born April 12, 2011 (CBSE Class 10 Student)",
  biography:
    "Balasurya S single-handedly engineered, designed, and built Infinity study . hub ♾️ as a 15-year-old CBSE Class 10 student out of sheer frustration with expensive, paywalled study apps. Alongside his journey, his best friend **Nived Krishna P** (also a CBSE Class 10 student) stood firmly by him through tough times and contributed the collaborative **The Table • Shared Study Room** feature to help classmates study together live.",
  vision:
    "To empower every single student worldwide—regardless of their economic background or location—with state-of-the-art AI doubt solving, board exam preparation, interactive labs, and personal study organization, 100% free of cost forever.",
  chavaraVision:
    "Infinity study . hub ♾️ is deeply grounded in the transformative educational vision of Saint Kuriakose Elias Chavara (Chavara Father), a 19th-century pioneer who revolutionized Indian education through the historical mandate 'A school attached to every church' (Pallikkoodam). Chavara Father championed free universal schooling, textbooks, and mid-day meals for all children regardless of caste or wealth. Infinity study . hub carries forward Chavara Father's timeless vision into the digital era by providing world-class AI tutoring 100% free.",
  coFounder: {
    name: "Nived Krishna P",
    title: "Co-Founder & Contributor of The Table (Shared Room)",
    grade: "CBSE Class 10 Student",
    relationship: "Best Friend & Pillar of Support to Balasurya S",
    contribution: "Conceived and contributed **The Table • Shared Study Room** collaborative study option to connect friends in distraction-free live study sessions.",
    story: "**Nived Krishna P** is Balasurya S's best friend and a fellow CBSE Class 10 student who stood firmly by his side and supported him through tough times during the development of Infinity study . hub. He envisioned and contributed the **The Table • Shared Study Room** feature to bring peer-to-peer accountability and motivation to students everywhere."
  },
  keyAchievements: [
    "Balasurya S single-handedly built Infinity study . hub ♾️ as a 15-year-old CBSE Class 10 student.",
    "**Co-Founder Nived Krishna P** contributed **The Table (Shared Study Room)** feature and supported Balasurya through tough times.",
    "Engineered a 100% free, multi-subject AI study tutor tailored specifically for Class 1 to Class 12 NCERT/CBSE syllabi.",
    "Carrying forward Saint Kuriakose Elias Chavara's vision of universal, barrier-free education for every child.",
    "Integrated multi-modal textbook image & PDF doubt resolution powered by Infinity Study AI.",
    "Developed a live Python 3 compiler & CBSE Computational Thinking sandbox for NEP 2020 skill building.",
    "Pledged to keep Infinity study . hub 100% free forever with zero paywalls, advertisements, or hidden fees."
  ],
  quotes: [
    {
      quote: "Children are God's precious gift. Let no child be deprived of education, for knowledge is the light that transforms humanity.",
      context: "Saint Kuriakose Elias Chavara (Chavara Father) on Universal Education"
    },
    {
      quote: "I built Infinity study . hub in frustration because almost every study app in the world demands money. Quality education and AI assistance should be a fundamental right for every student, completely free of cost.",
      context: "Balasurya S on why he created Infinity study . hub"
    },
    {
      quote: "True friends stand with you in tough times. Having Nived Krishna P by my side as my best friend and co-founder made bringing The Table shared study experience to life possible.",
      context: "Balasurya S on Co-Founder Nived Krishna P"
    },
    {
      quote: "As a Class 10 student myself, I know the exact pressure of board exams, homework doubts, and revision. Infinity study . hub is built by a student, for students.",
      context: "On building tools tailored for Class 1 to 12 students"
    },
    {
      quote: "No student should ever be stopped from solving a doubt or passing an exam just because they couldn't afford a paid subscription.",
      context: "On the 100% free learning pledge"
    }
  ]
};

interface FounderViewProps {
  onNavigateToTab?: (tab: TabType) => void;
}

export const FounderView: React.FC<FounderViewProps> = ({ onNavigateToTab }) => {
  const [founder, setFounder] = useState<FounderData>(DEFAULT_FOUNDER_DATA);
  const [activeTab, setActiveTab] = useState<'vision' | 'chavara' | 'tech' | 'quotes'>('vision');

  useEffect(() => {
    fetch('/api/founder')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.name) {
          setFounder((prev) => ({
            ...prev,
            ...data,
            coFounder: data.coFounder || prev.coFounder
          }));
        }
      })
      .catch((err) => {
        console.error('Error fetching founder info (using fallback):', err);
      });
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-16 px-3 sm:px-6">
      {/* Hero Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/30 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-purple-500/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 rounded-full bg-pink-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold uppercase tracking-wider">
              <Sparkles size={13} className="text-amber-400" />
              <span>Infinity study . hub ♾️ Origins & Mission</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Founders & Academic Vision
            </h1>

            <p className="text-sm sm:text-base text-purple-200/90 leading-relaxed font-sans">
              Built by <strong className="text-white">Balasurya S</strong> with Co-Founder <strong className="text-amber-300">Nived Krishna P</strong> (CBSE Class 10 Students), inspired by the timeless universal educational legacy of <strong className="text-amber-300">Saint Kuriakose Elias Chavara (Chavara Father)</strong>.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <span className="px-3 py-1 rounded-lg bg-purple-900/50 border border-purple-600/30 text-[11px] font-semibold text-purple-200 flex items-center gap-1.5">
                <Heart size={12} className="text-pink-400" /> 100% Free Forever
              </span>
              <span className="px-3 py-1 rounded-lg bg-purple-900/50 border border-purple-600/30 text-[11px] font-semibold text-purple-200 flex items-center gap-1.5">
                <ShieldCheck size={12} className="text-emerald-400" /> Zero Paywalls or Ads
              </span>
              <span className="px-3 py-1 rounded-lg bg-purple-900/50 border border-purple-600/30 text-[11px] font-semibold text-purple-200 flex items-center gap-1.5">
                <GraduationCap size={12} className="text-cyan-400" /> Class 1 to 12 CBSE & State
              </span>
            </div>
          </div>

          {/* Quick Stats Dual Pills for Founder & Co-Founder */}
          <div className="shrink-0 w-full lg:w-auto flex flex-col sm:flex-row lg:flex-col gap-3">
            {/* Founder Card */}
            <div className="bg-purple-900/50 border border-purple-500/40 rounded-2xl p-4 backdrop-blur-sm shadow-md">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md font-black text-lg shrink-0">
                  BS
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-white">Balasurya S</h3>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-purple-500/30 text-purple-200 border border-purple-400/40">
                      Founder
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-300 font-medium">Founder & Developer</p>
                  <p className="text-[10px] text-amber-300 font-bold">Born Apr 12, 2011 · Class 10</p>
                </div>
              </div>
            </div>

            {/* Co-Founder Card */}
            <div className="bg-indigo-950/60 border border-indigo-500/40 rounded-2xl p-4 backdrop-blur-sm shadow-md">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md font-black text-lg shrink-0">
                  NK
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-white">Nived Krishna P</h3>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-amber-500/30 text-amber-300 border border-amber-400/40">
                      Co-Founder
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-300 font-medium">The Table Contributor</p>
                  <p className="text-[10px] text-amber-300 font-bold">CBSE Class 10 · Best Friend</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex items-center space-x-2 border-b border-purple-900/40 pb-3 overflow-x-auto custom-scrollbar">
        <button
          onClick={() => setActiveTab('vision')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center space-x-2 shrink-0 cursor-pointer ${
            activeTab === 'vision'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
              : 'text-purple-300 hover:text-white hover:bg-purple-950/60'
          }`}
        >
          <BookOpen size={16} />
          <span>Founders' Story & Vision</span>
        </button>

        <button
          onClick={() => setActiveTab('chavara')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center space-x-2 shrink-0 cursor-pointer ${
            activeTab === 'chavara'
              ? 'bg-gradient-to-r from-amber-600 to-purple-600 text-white shadow-lg'
              : 'text-amber-300 hover:text-white hover:bg-purple-950/60'
          }`}
        >
          <Award size={16} />
          <span>Chavara Father's Legacy</span>
        </button>

        <button
          onClick={() => setActiveTab('tech')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center space-x-2 shrink-0 cursor-pointer ${
            activeTab === 'tech'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg'
              : 'text-cyan-300 hover:text-white hover:bg-purple-950/60'
          }`}
        >
          <Cpu size={16} />
          <span>Tech Architecture</span>
        </button>

        <button
          onClick={() => setActiveTab('quotes')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center space-x-2 shrink-0 cursor-pointer ${
            activeTab === 'quotes'
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg'
              : 'text-pink-300 hover:text-white hover:bg-purple-950/60'
          }`}
        >
          <Quote size={16} />
          <span>Quotes & Philosophy</span>
        </button>
      </div>

      {/* Tab 1: Founder Story & Vision */}
      {activeTab === 'vision' && (
        <div className="space-y-6">
          {/* Main Story Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-purple-500/30 space-y-5 shadow-xl">
            <div className="flex items-center space-x-3">
              <span className="p-2 rounded-xl bg-purple-600/30 text-purple-300">
                <Heart size={22} className="text-pink-400" />
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">The Spark Behind Infinity Study . Hub</h2>
                <p className="text-xs text-purple-300 font-medium">{founder.lifespan}</p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-purple-100/90 leading-relaxed font-sans">
              {renderFormattedText(founder.biography)}
            </p>

            <div className="p-4 rounded-2xl bg-purple-950/70 border border-purple-500/30 space-y-2">
              <h3 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={15} /> Academic & Social Mission
              </h3>
              <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed font-sans">
                {renderFormattedText(founder.vision)}
              </p>
            </div>
          </div>

          {/* DEDICATED CO-FOUNDER & CONTRIBUTION SPOTLIGHT CARD */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950/90 via-slate-900 to-purple-950/90 border-2 border-amber-500/50 shadow-2xl space-y-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-purple-800/60 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-purple-600 to-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-lg border border-amber-400/40 shrink-0">
                  NK
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50">
                      🤝 Co-Founder Spotlight
                    </span>
                    <span className="text-[11px] font-extrabold text-purple-300 bg-purple-900/60 px-2 py-0.5 rounded-md border border-purple-700/50">
                      CBSE Class 10 Student
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white mt-1 tracking-tight">
                    Nived Krishna P
                  </h3>
                  <p className="text-xs text-amber-300 font-bold">
                    Co-Founder & Contributor of The Table (Shared Room)
                  </p>
                </div>
              </div>

              <div className="bg-purple-950/80 border border-purple-600/40 rounded-xl px-3.5 py-2 text-right">
                <span className="text-[10px] uppercase font-bold text-purple-300 block">Role & Contribution</span>
                <span className="text-xs font-black text-white">The Table Collaborative Option</span>
              </div>
            </div>

            <div className="space-y-3 text-sm text-purple-100/90 leading-relaxed font-sans">
              <p>
                <strong className="text-white font-black">Nived Krishna P</strong> is <strong className="text-amber-300 font-black">Balasurya S's best friend</strong> and a fellow <strong className="text-white font-black">CBSE Class 10 student</strong>. When Balasurya was facing hurdles and <strong className="text-white font-black">navigating through tough times</strong> while building Infinity study . hub, Nived stood firmly by his side as a steadfast pillar of encouragement and support.
              </p>
              <div className="p-4 rounded-2xl bg-purple-950/70 border border-purple-600/40 space-y-1.5">
                <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Users size={14} className="text-amber-400" />
                  Key Feature Contribution: The Table (Shared Study Room)
                </h4>
                <p className="text-xs sm:text-sm text-purple-200 leading-relaxed font-sans">
                  <strong className="text-white font-black">Nived Krishna P</strong> contributed the concept and design for <strong className="text-amber-300 font-black">The Table • Shared Room</strong> option—creating an online sanctum where students can sit at live virtual study tables with their classmates using room codes, synchronize Pomodoro timers, and keep each other accountable in a peaceful, 100% free learning environment.
                </p>
              </div>
            </div>
          </div>

          {/* Key Milestones */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Sparkles size={18} className="text-purple-400" />
              <span>Key Pillars & Founder Commitments</span>
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              {founder.keyAchievements.map((ach, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/20 hover:border-purple-400/40 transition flex items-start space-x-3 shadow-md"
                >
                  <div className="w-7 h-7 rounded-xl bg-purple-600/40 text-purple-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border border-purple-500/30">
                    {idx + 1}
                  </div>
                  <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed font-sans">
                    {renderFormattedText(ach)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Chavara Father's Educational Legacy */}
      {activeTab === 'chavara' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-950/60 via-slate-900 to-purple-950/70 border border-amber-500/40 shadow-2xl space-y-5">
            <div className="flex items-center space-x-3">
              <span className="p-3 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-md">
                <Award size={26} />
              </span>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400 bg-amber-950 px-2.5 py-0.5 rounded-full border border-amber-600/40">
                  Universal Education Pioneer
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Saint Kuriakose Elias Chavara (Chavara Father)
                </h2>
                <p className="text-xs text-amber-200/80 font-medium">1805 – 1871 · The Visionary Behind 'Education for All'</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-3">
              <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wide">
                The Historical 'Pallikkoodam' Movement
              </h3>
              <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
                In 1846, Saint Kuriakose Elias Chavara decreed that every church must build and maintain a school (known as <em>Pallikkoodam</em>), ensuring that children of every community, religion, and economic background had access to free education, books, and mid-day nourishment. This single reform transformed literacy across Kerala and set a national benchmark for equality in education.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-purple-950/80 border border-purple-500/30 space-y-2">
              <h3 className="text-sm font-bold text-purple-200 uppercase tracking-wide flex items-center gap-2">
                <Sparkles size={16} className="text-purple-400" />
                Connecting the 19th Century Vision to Digital AI Today
              </h3>
              <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed font-sans">
                {founder.chavaraVision || DEFAULT_FOUNDER_DATA.chavaraVision}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Tech Stack & Architecture */}
      {activeTab === 'tech' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-cyan-500/30 shadow-xl space-y-6">
            <div className="flex items-center space-x-3">
              <span className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                <Cpu size={24} />
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">Full-Stack AI Architecture</h2>
                <p className="text-xs text-cyan-300 font-medium">Engineered for low latency, zero-cost student access & privacy</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/20 space-y-2">
                <div className="flex items-center space-x-2 text-cyan-300 font-bold text-sm">
                  <Code size={16} />
                  <span>Infinity AI Core</span>
                </div>
                <p className="text-xs text-purple-200/80 leading-relaxed">
                  Deep reasoning engine with real-time syllabus grounding from official CBSE / NCERT curricula.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/20 space-y-2">
                <div className="flex items-center space-x-2 text-cyan-300 font-bold text-sm">
                  <Layers size={16} />
                  <span>Python 3 Runtime</span>
                </div>
                <p className="text-xs text-purple-200/80 leading-relaxed">
                  Real backend compiler sandbox for executing CBSE Class 10/11/12 algorithms, search trees, and data structures.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/20 space-y-2">
                <div className="flex items-center space-x-2 text-cyan-300 font-bold text-sm">
                  <ShieldCheck size={16} />
                  <span>Privacy & Student Safety</span>
                </div>
                <p className="text-xs text-purple-200/80 leading-relaxed">
                  Zero commercial trackers, zero advertisements, and encrypted student notebook storage.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Quotes & Philosophy */}
      {activeTab === 'quotes' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {founder.quotes.map((q, idx) => (
              <div
                key={idx}
                className="relative p-6 rounded-3xl bg-gradient-to-br from-purple-900/40 via-slate-900 to-violet-900/30 border border-purple-500/30 text-purple-100 shadow-lg flex flex-col justify-between"
              >
                <Quote className="absolute top-4 right-4 text-purple-500/20" size={36} />
                <p className="text-sm sm:text-base italic font-serif leading-relaxed text-white/95 mb-4">
                  "{q.quote}"
                </p>
                <div className="border-t border-purple-800/40 pt-3">
                  <span className="text-xs font-bold text-purple-300 block">{q.context}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Call to Action */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-900/60 to-indigo-900/60 border border-purple-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-bold text-white">Start Learning with Zero Restrictions</h4>
          <p className="text-xs text-purple-200/90 mt-0.5">Explore the full suite of AI tutors, homework guides, and virtual labs.</p>
        </div>
        {onNavigateToTab && (
          <button
            onClick={() => onNavigateToTab('chat')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs sm:text-sm shadow-lg flex items-center space-x-2 shrink-0 transition active:scale-95 cursor-pointer"
          >
            <span>Ask Infinity AI Now</span>
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

