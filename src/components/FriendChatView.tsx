import React, { useState, useEffect, useRef } from 'react';
import { FormattedText } from './FormattedText';
import {
  Heart,
  Smile,
  Sparkles,
  Send,
  User,
  Bot,
  MessageCircle,
  Zap,
  Volume2,
  VolumeX,
  Coffee,
  Sun,
  Flame,
  Shield,
  ThumbsUp,
  SmilePlus,
  RefreshCw,
  Star
} from 'lucide-react';
import Markdown from 'react-markdown';
import { UserProfile } from '../types';
import { VoiceInputButton } from './VoiceInputButton';

interface FriendChatViewProps {
  user?: UserProfile;
}

const FRIEND_MOOD_PROMPTS = [
  { label: 'Need a Good Joke 😂', prompt: 'Tell me a hilarious, super funny joke right now!' },
  { label: 'Feeling Great! 🌟', prompt: 'I am in a great mood today! Tell me something awesome and exciting!' },
  { label: 'Feeling Stressed 😌', prompt: 'I am feeling a bit stressed with study work. Give me a warm comforting tip to relax!' },
  { label: 'Just Want to Vent 💬', prompt: 'I had a long study day. Share a warm comforting thought with me!' },
  { label: 'Random Fun Fact 🚀', prompt: 'Tell me a mind-blowing, fun science or space fact right now!' },
  { label: 'Movie & Hobby Chat 🎬', prompt: 'Recommend 2 fun movies or hobbies to relax with after studies!' }
];

export const FriendChatView: React.FC<FriendChatViewProps> = ({ user }) => {
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    {
      sender: 'ai',
      text: `Hey ${user?.name ? user.name.split(' ')[0] : 'there'}! 🤗 I'm **Astra**, your friendly AI companion and study bestie!\n\nWhether you want to talk about your day, share a joke, vent about exam stress, discuss movies & hobbies, or just need a friendly chat, I'm always here for you. What would you like to talk about today?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [friendMood, setFriendMood] = useState<string>('Happy');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const chatMessagesContainerRef = useRef<HTMLDivElement>(null);

  // Auto scroll ONLY the inner chat log container (do not scroll main browser window)
  useEffect(() => {
    if (chatMessagesContainerRef.current) {
      chatMessagesContainerRef.current.scrollTop = chatMessagesContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || input).trim();
    if (!textToSend) return;

    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { sender: 'user', text: textToSend, time: userTime }]);
    if (!customText) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'friend',
          message: textToSend,
          studentClass: user?.grade || 'Class 10',
          subject: 'Friendship & Relaxation',
          history: messages.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text
          }))
        })
      });

      const data = await response.json();
      const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const aiResponseText = data?.reply || data?.text;

      if (aiResponseText) {
        setMessages((prev) => [...prev, { sender: 'ai', text: aiResponseText, time: aiTime }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: `I'm right here with you! Tell me what else is on your mind today! ✨`,
            time: aiTime
          }
        ]);
      }
    } catch {
      const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `I hear you completely! Remember to take deep breaths, grab a glass of water, and give yourself credit for how hard you work every single day! 💖`,
          time: aiTime
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Friendly Header */}
      <div className="bg-gradient-to-r from-pink-950 via-[#121d43] to-purple-950 border-2 border-pink-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-pink-900/80 text-pink-300 border border-pink-500/40 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider">
              <Heart size={14} className="text-pink-400 animate-pulse" />
              <span>Your Personal AI Friend & Study Companion</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight flex items-center space-x-3">
              <span>Fun Friend AI Chat</span>
              <span className="text-2xl">✨</span>
            </h1>

            <p className="text-xs sm:text-sm text-pink-200/90 max-w-xl leading-relaxed">
              Meet <strong>Astra</strong>! A caring, warm, and fun AI buddy who listens to your thoughts, shares laughs, gives encouragement, and helps you relax after study hours.
            </p>
          </div>

          {/* Friend Status Card */}
          <div className="flex items-center space-x-3 bg-[#0a122a] border border-pink-500/30 p-3.5 rounded-2xl shrink-0 shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-2xl shadow-md border border-pink-400/50">
              🌸
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-extrabold text-white">Astra (Online)</span>
              </div>
              <span className="text-[11px] text-pink-300/80 font-medium block">
                Always here for you 24/7
              </span>
            </div>
          </div>
        </div>

        {/* Quick Mood Starters */}
        <div className="flex items-center gap-2 overflow-x-auto pt-6 mt-4 border-t border-pink-800/40 scrollbar-none">
          {FRIEND_MOOD_PROMPTS.map((m, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(m.prompt)}
              disabled={isLoading}
              className="px-3.5 py-2 rounded-xl bg-pink-950/60 hover:bg-pink-900 text-pink-200 border border-pink-500/30 text-xs font-bold transition whitespace-nowrap shrink-0 flex items-center space-x-1.5 shadow"
            >
              <SmilePlus size={13} className="text-pink-400" />
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Box */}
      <div className="bg-[#0c132c] border-2 border-pink-500/40 rounded-3xl p-6 shadow-2xl flex flex-col h-[520px]">
        {/* Messages Log */}
        <div ref={chatMessagesContainerRef} className="flex-1 overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-thumb-pink-700/50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-lg border border-pink-400/40">
                  🌸
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-tr-none shadow-xl'
                    : 'bg-[#101a3a] border border-pink-500/30 text-pink-100 rounded-tl-none shadow-md'
                }`}
              >
                <FormattedText content={msg.text} />
                <span className="block text-[9px] opacity-60 mt-1.5 text-right">{msg.time}</span>
              </div>

              {msg.sender === 'user' && (
                <div className="w-9 h-9 rounded-2xl bg-purple-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-lg border border-purple-400/40">
                  <User size={18} />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shrink-0">
                🌸
              </div>
              <div className="bg-[#101a3a] border border-pink-500/30 text-pink-200 px-4 py-3 rounded-2xl rounded-tl-none text-xs flex items-center space-x-2 animate-pulse">
                <Sparkles size={15} className="animate-spin text-pink-400" />
                <span>Astra is typing a friendly message...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Controls */}
        <div className="pt-4 border-t border-pink-900/40 flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type or speak to Astra... share jokes, thoughts, or questions!"
            className="flex-1 bg-[#060c1e] border border-pink-500/40 rounded-2xl px-4 py-3.5 text-xs text-white placeholder-pink-300/50 focus:outline-none focus:ring-2 focus:ring-pink-500"
          />

          <VoiceInputButton
            onTranscript={(transcript) => {
              setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
            }}
            className="p-3 bg-pink-950/80 border border-pink-500/40 text-pink-300 hover:text-white"
            title="Speak your message to Astra"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={isLoading || !input.trim()}
            className="bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 hover:from-pink-500 hover:to-purple-500 text-white p-3.5 rounded-2xl shadow-xl transition flex items-center justify-center shrink-0 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
