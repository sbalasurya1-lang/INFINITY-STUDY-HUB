import React, { useState, useEffect, useRef } from 'react';
import { X, Volume2, Play, Pause, Square, Sparkles, HelpCircle, FastForward, RotateCcw, Paperclip, FileText, Image as ImageIcon, Headphones } from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { useScrollLock } from '../hooks/useScrollLock';
import { formatTextbookMath } from '../lib/textbookMathFormatter';
import { showToast } from '../lib/emailUtils';

interface AudioTopic {
  id: string;
  title: string;
  subject: string;
  confusingAspect: string;
  explanation: string;
}

interface AudioExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGrade: string;
}

export const AudioExplanationModal: React.FC<AudioExplanationModalProps> = ({
  isOpen,
  onClose,
  selectedGrade,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState('t1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [doubtInput, setDoubtInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [customTopics, setCustomTopics] = useState<AudioTopic[]>([]);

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

  const defaultTopics: AudioTopic[] = [
    {
      id: 't1',
      title: 'Difference between Mass and Weight',
      subject: 'Science (Physics)',
      confusingAspect: 'Why weight changes on the Moon but mass stays constant',
      explanation:
        'Hello student! A very common confusion in Science is Mass versus Weight. Mass is the total amount of matter inside an object, measured in kilograms, and it NEVER changes anywhere in the universe. Weight, however, is the gravitational force acting on that mass, calculated as Weight equals Mass times Gravity (W = m × g). On the Moon, gravity is one-sixth of Earth, so your weight becomes 6 times lighter, but your mass remains exactly the same!',
    },
    {
      id: 't2',
      title: 'Why √2 and √5 are Irrational Numbers',
      subject: 'Mathematics',
      confusingAspect: 'Proof by contradiction method',
      explanation:
        'Let us simplify the proof for irrational numbers! In mathematics, a rational number can be written as a fraction p over q where p and q have no common factors. To prove root 2 is irrational, we assume the opposite: that root 2 equals p over q. Squaring both sides shows p squared is an even number, meaning p is even. Substituting shows q squared is also even. This means both p and q share a factor of 2, contradicting our rule that they have no common factors! Therefore, root 2 cannot be rational.',
    },
    {
      id: 't3',
      title: 'Electric Potential Difference vs Current',
      subject: 'Science (Electricity)',
      confusingAspect: 'Understanding Voltage (V) vs Current (I) through water pipe analogy',
      explanation:
        'Imagine a water tank placed high on a rooftop connected to a pipe. The height of the tank creates water pressure — this pressure is Voltage or Potential Difference! The actual rate at which water flows through the pipe is Current, measured in Amperes. Without potential difference or pressure, electric current cannot flow. Resistance is like a valve that slows down the flow!',
    },
    {
      id: 't4',
      title: 'Photosynthesis vs Cellular Respiration',
      subject: 'Science (Biology)',
      confusingAspect: 'Do plants breathe oxygen too?',
      explanation:
        'Many students think plants only perform photosynthesis and do not use oxygen! In reality, plants perform Photosynthesis during the day using sunlight, carbon dioxide, and water to make glucose and release oxygen. But at night, and during energy consumption, plants ALSO perform Cellular Respiration — using oxygen to break down glucose into ATP energy, releasing carbon dioxide!',
    },
    {
      id: 't5',
      title: 'Power Sharing in Federalism',
      subject: 'Social Science (Civics)',
      confusingAspect: 'Why dividing power makes a nation stronger instead of weaker',
      explanation:
        'Why share power? Sharing power among different levels of government — like Central, State, and Local Panchayats — prevents concentration of authority in a single group. It reduces conflict between social communities, ensures democracy, and allows local leaders to solve regional problems faster!',
    },
  ];

  const audioTopics = [...customTopics, ...defaultTopics];
  const currentTopic = audioTopics.find((t) => t.id === selectedTopicId) || audioTopics[0];

  const handleAskAiForAudio = async () => {
    if (!doubtInput.trim() && !attachment) return;
    setIsGenerating(true);

    const topicQuery = doubtInput.trim() || (attachment ? `Attached document: ${attachment.name}` : 'Study doubt');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Explain this doubt clearly for a spoken audio explanation for ${selectedGrade} student: "${topicQuery}". Structure your response as a complete, conversational spoken lesson with: 1) A warm friendly greeting and introduction, 2) The core concept definition in simple terms, 3) An intuitive everyday analogy, 4) An important exam trick or key rule, 5) An encouraging closing thought. Write in complete, natural sentences without abbreviations or markdown asterisks so it sounds great when spoken aloud.`,
          studentClass: selectedGrade,
          subject: 'General',
          attachment: attachment ? { mimeType: attachment.mimeType, data: attachment.data, name: attachment.name } : null,
        }),
      });

      const data = await res.json();
      const rawReply = (data.reply || '').replace(/[*#_`]/g, '').trim();
      const reply = rawReply || `Hello! Let's understand ${topicQuery}. This is a fundamental concept in your syllabus. Remember to review the definitions and practice key questions to master it for your exams!`;

      const newId = `custom_audio_${Date.now()}`;
      const newTopic: AudioTopic = {
        id: newId,
        title: topicQuery.slice(0, 40),
        subject: 'Custom Audio Explanation',
        confusingAspect: topicQuery,
        explanation: reply,
      };

      setCustomTopics((prev) => [newTopic, ...prev]);
      setSelectedTopicId(newId);
      setDoubtInput('');
      setAttachment(null);
    } catch (e) {
      console.error('Error generating audio explanation:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const [voicePersona, setVoicePersona] = useState<'female' | 'male' | 'mentor'>('female');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [currentSentenceIdx, setCurrentSentenceIdx] = useState<number>(-1);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const activeUtterancesRef = useRef<SpeechSynthesisUtterance[]>([]);
  const heartbeatRef = useRef<any>(null);

  // Load voices dynamically
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  // Lock body scroll cleanly on open
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentenceIdx(-1);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentenceIdx(-1);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!isOpen) return null;

  const getBestNaturalVoice = () => {
    if (availableVoices.length === 0) return null;

    // Filter natural English voices
    const englishVoices = availableVoices.filter((v) => v.lang.startsWith('en'));

    if (voicePersona === 'female') {
      const naturalFemale = englishVoices.find(
        (v) =>
          /natural|neural|google us english|samantha|zira|jeng-y|karen|victoria/i.test(v.name) &&
          !/male|guy|david|george/i.test(v.name)
      );
      if (naturalFemale) return naturalFemale;
    } else if (voicePersona === 'male') {
      const naturalMale = englishVoices.find(
        (v) =>
          /male|guy|david|george|alex|daniel|google uk english male/i.test(v.name) ||
          (/natural|neural/i.test(v.name) && /male|guy/i.test(v.name))
      );
      if (naturalMale) return naturalMale;
    } else {
      const mentorVoice = englishVoices.find((v) => /natural|neural|google|apple/i.test(v.name));
      if (mentorVoice) return mentorVoice;
    }

    return englishVoices[0] || availableVoices[0] || null;
  };

  const speakSentence = (sentences: string[], index: number) => {
    if (!('speechSynthesis' in window)) return;
    if (index >= sentences.length) {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentenceIdx(-1);
      return;
    }

    setCurrentSentenceIdx(index);
    setIsPlaying(true);
    setIsPaused(false);

    const sentence = sentences[index].trim();
    if (!sentence) {
      speakSentence(sentences, index + 1);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.rate = rate * 0.95;
    utterance.pitch = voicePersona === 'female' ? 1.05 : voicePersona === 'male' ? 0.92 : 1.0;

    const bestVoice = getBestNaturalVoice();
    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    currentUtteranceRef.current = utterance;

    utterance.onend = () => {
      speakSentence(sentences, index + 1);
    };

    utterance.onerror = (e) => {
      // If error is not intentional cancel/pause, try next sentence
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        speakSentence(sentences, index + 1);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePlay = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis is not supported on this browser.', 'error');
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel();
    const textToSpeak = currentTopic.explanation;
    const sentences = textToSpeak.match(/[^.!?]+[.!?]+/g) || [textToSpeak];
    const startIndex = currentSentenceIdx >= 0 && currentSentenceIdx < sentences.length ? currentSentenceIdx : 0;
    speakSentence(sentences, startIndex);
  };

  const handlePause = () => {
    if ('speechSynthesis' in window && isPlaying) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentenceIdx(-1);
    }
  };

  const handleSelectTopic = (id: string) => {
    handleStop();
    setSelectedTopicId(id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-2xl p-5 sm:p-7 text-white shadow-2xl custom-scrollbar flex flex-col">
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={() => {
            handleStop();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 text-purple-300 hover:text-white hover:bg-purple-900/50 rounded-full transition"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center justify-between mb-4 pr-8">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Volume2 size={20} />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                Audio Explanation Hub ({selectedGrade})
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">Listen to Spoken AI Explanations</h3>
            </div>
          </div>

          <SmartFeatureGuide
            title="Master Guide: Audio Explanations & AI Study Podcast 🎧"
            description="Transform any complex textbook concept into an engaging two-host dialogue podcast or clear single-narrator audio lesson."
            steps={[
              {
                stepNumber: 1,
                title: "Step 1 (Choose Audio Format)",
                text: "Select 'Dual-Host AI Podcast (Alex & Sam)' for conversational deep-dives or 'Direct Lecture' for focused revision."
              },
              {
                stepNumber: 2,
                title: "Step 2 (Select Topic or Chapter)",
                text: "Pick from preset syllabus topics or enter your own custom question/notes."
              },
              {
                stepNumber: 3,
                title: "Step 3 (Listen & Follow Transcript)",
                text: "Play the synced audio player. Read along with the glowing text highlights."
              },
              {
                stepNumber: 4,
                title: "Step 4 (Adjust Playback Speed)",
                text: "Change speed (1x, 1.25x, 1.5x) to match your study pace."
              }
            ]}
            proTips={[
              "Listening while commuting or before sleep is scientifically proven to enhance subconscious memory consolidation.",
              "Use Dual-Host mode for humanities and biology to hear debate and counter-arguments!"
            ]}
            icon={Headphones}
            buttonLabel="Audio Guide"
          />
        </div>

        <p className="text-xs text-purple-200/90 leading-relaxed mb-3">
          Listen to step-by-step spoken explanations for difficult concepts that confuse students during exam preparation.
        </p>

        {/* Interactive Doubt Input Bar */}
        <div className="mb-4 p-3 bg-[#131e41] border border-purple-600/40 rounded-xl shadow-inner space-y-2">
          <label className="text-[11px] font-bold text-purple-300 flex items-center space-x-1.5">
            <Sparkles size={13} className="text-amber-400" />
            <span>Type your doubt or attach file to generate a custom spoken AI explanation:</span>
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
            <div className="flex items-center space-x-2 bg-purple-900/60 border border-purple-500/50 rounded-lg px-2.5 py-1 text-xs text-purple-200">
              {attachment.previewUrl ? (
                <img src={attachment.previewUrl} alt="Preview" className="w-5 h-5 rounded object-cover" />
              ) : (
                <FileText size={14} className="text-amber-400" />
              )}
              <span className="truncate max-w-[200px] font-medium">{attachment.name}</span>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                className="p-0.5 hover:bg-purple-800 rounded text-purple-300 hover:text-white"
              >
                <X size={12} />
              </button>
            </div>
          )}

          <div className="flex gap-2 items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 bg-[#0a1127] hover:bg-purple-900/50 border border-purple-700/50 rounded-xl text-purple-300 hover:text-white transition shrink-0"
              title="Attach Textbook Photo or PDF"
            >
              <Paperclip size={16} />
            </button>

            <input
              type="text"
              value={doubtInput}
              onChange={(e) => setDoubtInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAskAiForAudio();
              }}
              placeholder={attachment ? `Analyzing ${attachment.name}... Press Ask AI` : "e.g. Why does light refract, What is Snell's law..."}
              className="flex-1 px-3 py-2 bg-[#0a1127] border border-purple-700/50 rounded-xl text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-purple-400 transition"
            />

            <VoiceInputButton
              onTranscript={(transcript) => {
                setDoubtInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
              }}
              className="shrink-0"
            />

            <button
              onClick={handleAskAiForAudio}
              disabled={isGenerating || (!doubtInput.trim() && !attachment)}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0"
            >
              <Sparkles size={13} />
              <span>{isGenerating ? 'Generating...' : 'Ask AI'}</span>
            </button>
          </div>
        </div>

        {/* Topic Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 max-h-[140px] overflow-y-auto custom-scrollbar pr-1">
          {audioTopics.map((t) => (
            <button
              key={t.id}
              onClick={() => handleSelectTopic(t.id)}
              className={`text-left p-3 rounded-xl border text-xs transition ${
                selectedTopicId === t.id
                  ? 'bg-purple-900/80 border-purple-400 text-white shadow-md'
                  : 'bg-[#131c39] border-purple-800/40 text-purple-200 hover:bg-purple-900/40'
              }`}
            >
              <span className="text-[10px] font-extrabold text-purple-300 uppercase block">{t.subject}</span>
              <span className="font-bold block truncate text-white">{t.title}</span>
            </button>
          ))}
        </div>

        {/* Selected Topic Player Card */}
        <div className="bg-gradient-to-br from-[#141f41] to-[#0d152e] border-2 border-purple-500/50 rounded-2xl p-5 shadow-2xl space-y-4 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-purple-800/50 pb-3 gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-400/40">{currentTopic.subject}</span>
              <h4 className="text-base font-extrabold text-white mt-1">{currentTopic.title}</h4>
            </div>

            {/* Voice Persona Options */}
            <div className="flex items-center space-x-1.5 bg-[#0d1633] p-1 rounded-xl border border-purple-700/40">
              <span className="text-[10px] font-bold text-purple-300 px-1">Voice:</span>
              <button
                onClick={() => setVoicePersona('female')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                  voicePersona === 'female'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Female (Natural)
              </button>
              <button
                onClick={() => setVoicePersona('male')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                  voicePersona === 'male'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Male (Natural)
              </button>
              <button
                onClick={() => setVoicePersona('mentor')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                  voicePersona === 'mentor'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Mentor Voice
              </button>
            </div>
          </div>

          <p className="text-xs text-purple-200 bg-[#0d1530] p-3 rounded-xl border border-purple-900/40 leading-relaxed">
            <strong className="text-amber-300 block mb-0.5">Common Doubt Resolved:</strong>
            {currentTopic.confusingAspect}
          </p>

          {/* Transcript Box with Animated Audio Visualizer */}
          <div className="bg-[#0e1836] p-3.5 rounded-xl border border-purple-800/40 max-h-[120px] overflow-y-auto text-xs text-purple-100 leading-relaxed custom-scrollbar relative">
            <div className="flex items-center justify-between mb-1.5 border-b border-purple-900/50 pb-1">
              <span className="font-extrabold text-amber-300 flex items-center space-x-1.5">
                <Volume2 size={14} />
                <span>Natural Spoken AI Voice Transcript:</span>
              </span>

              {/* Animated Audio Wave Visualizer */}
              {isPlaying && (
                <div className="flex items-center space-x-1 h-4">
                  <div className="w-1 bg-amber-400 h-full rounded animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1 bg-indigo-400 h-full rounded animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1 bg-purple-400 h-full rounded animate-bounce [animation-delay:-0.4s]" />
                  <div className="w-1 bg-emerald-400 h-full rounded animate-bounce [animation-delay:-0.2s]" />
                </div>
              )}
            </div>
            <p className="text-purple-100/90 leading-relaxed">{currentTopic.explanation}</p>
          </div>

          {/* Player Controls Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-purple-800/40">
            <div className="flex items-center space-x-2">
              {!isPlaying ? (
                <button
                  onClick={handlePlay}
                  className="py-2.5 px-5 bg-gradient-to-r from-purple-600 via-indigo-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-extrabold text-xs rounded-xl shadow-xl transition flex items-center space-x-1.5 cursor-pointer"
                >
                  <Play size={16} fill="currentColor" />
                  <span>{isPaused ? 'Resume Audio' : 'Play Natural Voice Explanation'}</span>
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center space-x-1.5 cursor-pointer"
                >
                  <Pause size={16} fill="currentColor" />
                  <span>Pause</span>
                </button>
              )}

              <button
                onClick={handleStop}
                className="py-2.5 px-3 bg-[#152147] hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 font-bold text-xs rounded-xl transition flex items-center space-x-1"
              >
                <Square size={14} />
                <span>Stop</span>
              </button>
            </div>

            {/* Speed Selector */}
            <div className="flex items-center space-x-1 bg-[#101936] p-1 rounded-xl border border-purple-800/40 text-xs">
              <FastForward size={14} className="text-purple-400 ml-1" />
              <span className="text-[10px] text-purple-300 font-bold mr-1">Speed:</span>
              {[0.8, 1.0, 1.25, 1.5].map((s) => (
                <button
                  key={s}
                  onClick={() => setRate(s)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition ${
                    rate === s ? 'bg-purple-600 text-white shadow' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
