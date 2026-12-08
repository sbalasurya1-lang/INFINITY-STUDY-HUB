import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Users,
  Send,
  Sparkles,
  MessageSquare,
  LogOut,
  ArrowRight,
  ShieldCheck,
  Copy,
  CheckCheck,
  Flame,
  Coffee,
  BookOpen,
  Volume2,
  VolumeX,
  Share2,
  Smile,
  Link2,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  Search,
  X,
  Heart,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { UserProfile, TableMember, TableChatMessage } from '../../types';
import { playMessageChime } from '../../utils/audio';

interface SharedRoomProps {
  user: UserProfile;
  selectedGrade?: string;
  totalFocusMinutes?: number;
}

const BROADCAST_PREFIX = 'carmelites_the_table_room';
const STORAGE_SESSION_KEY = 'carmelites_table_active_session';

// Categorized Emojis for Table Study & Collaboration
const EMOJI_CATEGORIES = [
  {
    id: 'study',
    name: 'Study & Exams',
    icon: '📚',
    emojis: [
      { char: '📚', name: 'books study reading' },
      { char: '📖', name: 'open book reading study' },
      { char: '✏️', name: 'pencil write notes homework' },
      { char: '✍️', name: 'writing hand note taking' },
      { char: '💡', name: 'light bulb idea inspiration' },
      { char: '🎯', name: 'target goal focus score' },
      { char: '🧠', name: 'brain memory thinking smart' },
      { char: '🔬', name: 'microscope science biology lab' },
      { char: '🧪', name: 'test tube chemistry lab experiment' },
      { char: '📐', name: 'ruler math geometry triangle' },
      { char: '🔭', name: 'telescope physics astronomy' },
      { char: '💻', name: 'laptop computer python coding' },
      { char: '📝', name: 'memo exam test note paper' },
      { char: '⚡', name: 'lightning bolt high energy speed' },
      { char: '🏆', name: 'trophy win champion rank' },
      { char: '🥇', name: 'first place gold medal 1st' },
      { char: '💯', name: '100 hundred full marks perfect' },
      { char: '📊', name: 'bar chart stats progress graph' },
      { char: '📋', name: 'clipboard checklist syllabus' },
      { char: '⏳', name: 'hourglass timer countdown clock' },
      { char: '🕒', name: 'clock time schedule pomodoro' },
      { char: '🎒', name: 'backpack school bag student' },
      { char: '🔍', name: 'magnifying glass search doubt' },
      { char: '📌', name: 'pin bookmark important' },
    ],
  },
  {
    id: 'energy',
    name: 'Energy & Cheer',
    icon: '🔥',
    emojis: [
      { char: '🔥', name: 'fire lit streak focus hot' },
      { char: '👏', name: 'clapping hands applause well done' },
      { char: '🙌', name: 'raising hands hooray celebration' },
      { char: '🚀', name: 'rocket blast off speed boost' },
      { char: '⭐', name: 'star gold shine bright' },
      { char: '✨', name: 'sparkles magic clean shiny' },
      { char: '💪', name: 'muscle strong flex power grit' },
      { char: '💖', name: 'sparkling heart love gratitude' },
      { char: '🌟', name: 'glowing star exceptional' },
      { char: '🎉', name: 'tada party popper celebrate win' },
      { char: '🥳', name: 'partying face celebrate completed' },
      { char: '👍', name: 'thumbs up good ok yes agree' },
      { char: '👌', name: 'ok hand perfect all good' },
      { char: '😎', name: 'sunglasses cool confident ace' },
      { char: '⚡', name: 'lightning bolt power fast' },
      { char: '👑', name: 'crown topper king queen' },
      { char: '🪄', name: 'magic wand solve trick' },
      { char: '🎊', name: 'confetti ball fest celebration' },
      { char: '🤩', name: 'star eyes excited amazed' },
      { char: '🤝', name: 'handshake partnership study buddy' },
      { char: '❤️', name: 'red heart love support' },
      { char: '💥', name: 'boom collision mind blown' },
      { char: '🌈', name: 'rainbow bright positive' },
      { char: '🍀', name: 'four leaf clover good luck exam' },
    ],
  },
  {
    id: 'breaks',
    name: 'Breaks & Wellness',
    icon: '☕',
    emojis: [
      { char: '☕', name: 'coffee tea break mindful warm' },
      { char: '🍵', name: 'green tea matcha healthy calm' },
      { char: '🧋', name: 'boba milk tea refreshing' },
      { char: '💧', name: 'water drop hydration drink' },
      { char: '🍎', name: 'red apple healthy snack study food' },
      { char: '🧘', name: 'meditation yoga relax breathe' },
      { char: '🎧', name: 'headphones lofi focus music' },
      { char: '🛌', name: 'bed rest power nap recharge' },
      { char: '🌿', name: 'herb plant nature fresh air' },
      { char: '🥪', name: 'sandwich lunch snack break' },
      { char: '🍕', name: 'pizza treat feast energy' },
      { char: '🍪', name: 'cookie sweet snack reward' },
      { char: '🥤', name: 'drink beverage iced sip' },
      { char: '😴', name: 'sleeping face tired rest' },
      { char: '🍫', name: 'chocolate brain food energy bar' },
      { char: '🥐', name: 'croissant breakfast morning' },
      { char: '🍏', name: 'green apple fresh vitamin' },
      { char: '🍉', name: 'watermelon juicy refreshing' },
      { char: '🍓', name: 'strawberry sweet berry' },
      { char: '🍌', name: 'banana potassium focus fuel' },
      { char: '🥛', name: 'glass of milk healthy calcium' },
      { char: '🎵', name: 'musical note lo-fi beats' },
      { char: '🌱', name: 'seedling growth progress daily' },
      { char: '☀️', name: 'sun bright morning fresh' },
    ],
  },
  {
    id: 'faces',
    name: 'Expressions',
    icon: '😊',
    emojis: [
      { char: '😊', name: 'smiling blush happy friendly' },
      { char: '😃', name: 'grinning face big smile hello' },
      { char: '😄', name: 'grinning eyes joyful cheerful' },
      { char: '😁', name: 'beaming face proud grin' },
      { char: '😆', name: 'squinting laughing fun' },
      { char: '🥰', name: 'smiling face with hearts adore love' },
      { char: '😍', name: 'heart eyes love it amazing' },
      { char: '🤗', name: 'hugging face warm welcome friendly' },
      { char: '🤔', name: 'thinking face hmm wondering question' },
      { char: '🤓', name: 'nerd face smart studying geek' },
      { char: '🫡', name: 'saluting face yes sir ready' },
      { char: '😌', name: 'relieved calm finished done' },
      { char: '🥳', name: 'party face celebration yay' },
      { char: '🤯', name: 'exploding head mind blown wow' },
      { char: '😇', name: 'halo innocent good student' },
      { char: '✌️', name: 'peace sign victory chill' },
      { char: '🤙', name: 'call me hang loose cool' },
      { char: '✊', name: 'raised fist determination solid' },
      { char: '😴', name: 'sleeping tired late night' },
      { char: '🥺', name: 'pleading face please help doubt' },
      { char: '🤫', name: 'shushing face quiet silent study room' },
      { char: '😎', name: 'cool sunglasses board exam ready' },
      { char: '🥹', name: 'holding back tears touched happy' },
      { char: '🤭', name: 'hand over mouth giggling oops' },
    ],
  },
];

const QUICK_EMOJIS = ['👍', '🔥', '👏', '📚', '☕', '💯', '✨', '🎯', '🚀', '🙌', '💡', '🤓', '🎉', '💪', '❤️', '🌟'];
const REACTION_PALETTE = ['👍', '❤️', '🔥', '👏', '💯', '💡', '🎉'];

// Helper to generate unique table code (e.g. TABLE-4829)
export function generateTableCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TABLE-${num}`;
}

// Robust normalization helper that handles full URLs, raw numbers, custom room names
export function normalizeTableCode(raw: string): string {
  if (!raw) return '';
  let str = raw.trim();
  try {
    if (str.includes('?room=') || str.includes('&room=')) {
      const match = str.match(/[?&]room=([^&#]+)/i);
      if (match && match[1]) {
        str = decodeURIComponent(match[1]);
      }
    }
  } catch (e) {}

  const clean = str.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!clean) return '';
  if (/^\d{3,6}$/.test(clean)) {
    return `TABLE-${clean}`;
  }
  if (/^TABLE\d+$/.test(clean)) {
    return `TABLE-${clean.replace(/^TABLE/, '')}`;
  }
  return clean;
}

export const SharedRoom: React.FC<SharedRoomProps> = ({
  user,
  selectedGrade = 'Class 10',
  totalFocusMinutes = 0,
}) => {
  // Read initial saved session if already connected in this tab
  const savedSession = (() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_SESSION_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  })();

  const urlParamRoom = (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const r = params.get('room');
      if (r) return normalizeTableCode(r);
    } catch (e) {}
    return '';
  })();

  const [roomCode, setRoomCode] = useState<string>(() => {
    if (urlParamRoom) return urlParamRoom;
    return savedSession?.roomCode || generateTableCode();
  });

  const [hasJoined, setHasJoined] = useState<boolean>(Boolean(savedSession?.hasJoined));
  const [currentMemberId, setCurrentMemberId] = useState<string>(() => {
    return savedSession?.memberId || `member-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  });
  const [currentMemberName, setCurrentMemberName] = useState<string>(() => {
    return savedSession?.memberName || user.name || 'Student';
  });

  const [nameInput, setNameInput] = useState<string>(() => {
    return savedSession?.memberName || user.name || '';
  });
  const [friendCodeInput, setFriendCodeInput] = useState<string>(() => urlParamRoom || '');
  const [activeTabMode, setActiveTabMode] = useState<'friend_code' | 'my_code'>(() => {
    if (urlParamRoom) return 'friend_code';
    return 'friend_code';
  });
  const [myUniqueHostCode, setMyUniqueHostCode] = useState<string>(() => generateTableCode());
  const [isConnecting, setIsConnecting] = useState<boolean>(false);

  // Real-Time Code Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<{
    status: 'idle' | 'valid' | 'ready' | 'invalid';
    message: string;
    targetRoom: string;
    activeCount: number;
    friendNames?: string[];
  }>({
    status: 'idle',
    message: '',
    targetRoom: '',
    activeCount: 0,
  });

  const [currentStatus, setCurrentStatus] = useState<'focusing' | 'short_break' | 'long_break' | 'reading'>('focusing');
  const [currentTask, setCurrentTask] = useState<string>('Studying hard');

  // Online peers in current table
  const [members, setMembers] = useState<TableMember[]>([]);

  // Chat state
  const [chatMessages, setChatMessages] = useState<TableChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Emoji Picker & Reaction state
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [emojiTab, setEmojiTab] = useState<'study' | 'energy' | 'breaks' | 'faces'>('study');
  const [emojiSearch, setEmojiSearch] = useState<string>('');
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const previousMessageCountRef = useRef<number>(0);

  // Close emoji picker and floating reaction bubbles on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        setShowEmojiPicker(false);
      }
      if (activeReactionMsgId) {
        setActiveReactionMsgId(null);
      }
    };
    if (showEmojiPicker || activeReactionMsgId) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker, activeReactionMsgId]);

  // Sync user profile name
  useEffect(() => {
    if (user.name && !nameInput) {
      setNameInput(user.name);
      setCurrentMemberName(user.name);
    }
  }, [user.name, nameInput]);

  // Real-time analysis of friend's code as user types
  useEffect(() => {
    const raw = friendCodeInput.trim();
    if (!raw) {
      setAnalysisResult({ status: 'idle', message: '', targetRoom: '', activeCount: 0 });
      setIsAnalyzing(false);
      return;
    }

    setIsAnalyzing(true);
    const formatted = normalizeTableCode(raw);

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/table/${encodeURIComponent(formatted)}`, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          const activePeers: TableMember[] = data.members || [];
          const count = activePeers.length;

          if (count > 0) {
            const names = activePeers.map((m) => m.name).filter(Boolean);
            setAnalysisResult({
              status: 'ready',
              message: `Table active! (${count} student${count > 1 ? 's' : ''} studying: ${names.slice(0, 2).join(', ')}${names.length > 2 ? '...' : ''})`,
              targetRoom: data.code || formatted,
              activeCount: count,
              friendNames: names,
            });
          } else {
            setAnalysisResult({
              status: 'ready',
              message: `Table "${formatted}" is ready to start!`,
              targetRoom: formatted,
              activeCount: 0,
            });
          }
        } else {
          setAnalysisResult({
            status: 'ready',
            message: `Table "${formatted}" is ready to join.`,
            targetRoom: formatted,
            activeCount: 0,
          });
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setAnalysisResult({
            status: 'ready',
            message: `Table "${formatted}" ready.`,
            targetRoom: formatted,
            activeCount: 0,
          });
        }
      } finally {
        setIsAnalyzing(false);
      }
    }, 280);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [friendCodeInput]);

  // Persist session into sessionStorage
  const persistSession = (joined: boolean, code: string, id: string, name: string) => {
    try {
      if (joined) {
        sessionStorage.setItem(
          STORAGE_SESSION_KEY,
          JSON.stringify({ hasJoined: true, roomCode: code, memberId: id, memberName: name })
        );
      } else {
        sessionStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch (e) {}
  };

  // Broadcast Channel setup for instant multi-tab sync on same machine
  useEffect(() => {
    if (!hasJoined || !roomCode) return;

    const channelName = `${BROADCAST_PREFIX}_${roomCode}`;
    const channel = new BroadcastChannel(channelName);
    channelRef.current = channel;

    channel.onmessage = (event) => {
      const { type, payload } = event.data;

      if (type === 'CHAT_MESSAGE') {
        setChatMessages((prev) => {
          if (prev.some((m) => m.id === payload.id)) return prev;
          if (soundEnabled && payload.senderId !== currentMemberId) {
            playMessageChime();
          }
          return [...prev, payload];
        });
      }

      if (type === 'CHAT_REACTION') {
        const { messageId, emoji, userName } = payload;
        setChatMessages((prev) =>
          prev.map((msg) => {
            if (msg.id !== messageId) return msg;
            const reactions = { ...(msg.reactions || {}) };
            const currentList = [...(reactions[emoji] || [])];
            const idx = currentList.indexOf(userName);
            if (idx >= 0) {
              currentList.splice(idx, 1);
            } else {
              currentList.push(userName);
            }
            if (currentList.length > 0) {
              reactions[emoji] = currentList;
            } else {
              delete reactions[emoji];
            }
            return { ...msg, reactions };
          })
        );
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [hasJoined, roomCode, soundEnabled, currentMemberId]);

  // Periodic heartbeat sync loop with server
  useEffect(() => {
    if (!hasJoined || !roomCode) return;

    let isMounted = true;

    const syncWithServer = async () => {
      try {
        const payload: TableMember = {
          id: currentMemberId,
          name: currentMemberName || user.name || 'Student',
          grade: user.grade || selectedGrade,
          avatar:
            user.picture ||
            `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentMemberName)}`,
          status: currentStatus,
          task: currentTask,
          joinedAt: Date.now(),
          lastActive: Date.now(),
          totalFocusMinutes,
          isOnline: true,
        };

        const res = await fetch(`/api/table/${encodeURIComponent(roomCode)}/heartbeat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ member: payload }),
        });

        if (res.ok && isMounted) {
          const data = await res.json();
          if (Array.isArray(data.members)) {
            setMembers(data.members);
          }
          if (Array.isArray(data.messages)) {
            if (
              soundEnabled &&
              data.messages.length > previousMessageCountRef.current &&
              previousMessageCountRef.current > 0
            ) {
              const lastMsg = data.messages[data.messages.length - 1];
              if (lastMsg && lastMsg.senderId !== currentMemberId) {
                playMessageChime();
              }
            }
            previousMessageCountRef.current = data.messages.length;
            setChatMessages(data.messages);
          }
        }
      } catch (e) {}
    };

    syncWithServer();
    const interval = setInterval(syncWithServer, 2500);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncWithServer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      isMounted = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [
    hasJoined,
    currentMemberId,
    currentMemberName,
    currentStatus,
    currentTask,
    totalFocusMinutes,
    roomCode,
    user.picture,
    user.grade,
    selectedGrade,
    soundEnabled,
  ]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Join a specific room helper
  const joinSpecificRoom = async (targetCode: string, nameToUse?: string) => {
    const cleanName = nameToUse || currentMemberName || user.name || 'Student';
    const finalTargetCode = normalizeTableCode(targetCode) || `TABLE-${Math.floor(1000 + Math.random() * 9000)}`;

    setIsConnecting(true);
    try {
      const memberId = currentMemberId || `member-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const memberPayload: TableMember = {
        id: memberId,
        name: cleanName,
        grade: user.grade || selectedGrade,
        avatar:
          user.picture ||
          `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`,
        status: currentStatus,
        task: currentTask,
        joinedAt: Date.now(),
        lastActive: Date.now(),
        totalFocusMinutes,
        isOnline: true,
      };

      const res = await fetch(`/api/table/${encodeURIComponent(finalTargetCode)}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member: memberPayload }),
      });

      if (res.ok) {
        const data = await res.json();
        const finalCode = data.code || finalTargetCode;
        setRoomCode(finalCode);
        setCurrentMemberId(data.memberId || memberId);
        setCurrentMemberName(cleanName);
        setMembers(data.members || [memberPayload]);
        setChatMessages(data.messages || []);
        previousMessageCountRef.current = (data.messages || []).length;
        setHasJoined(true);
        persistSession(true, finalCode, data.memberId || memberId, cleanName);

        if (channelRef.current) {
          channelRef.current.postMessage({
            type: 'MEMBER_JOIN',
            payload: { id: data.memberId || memberId, name: cleanName },
          });
        }
      } else {
        setRoomCode(finalTargetCode);
        setCurrentMemberId(memberId);
        setCurrentMemberName(cleanName);
        setMembers([memberPayload]);
        setHasJoined(true);
        persistSession(true, finalTargetCode, memberId, cleanName);
      }
    } catch (e) {
      setRoomCode(finalTargetCode);
      setHasJoined(true);
      persistSession(true, finalTargetCode, currentMemberId, cleanName);
    } finally {
      setIsConnecting(false);
    }
  };

  // Handle Connect / Join Action with Server Join API
  const handleConnectWithFriendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanName = nameInput.trim() || user.name || 'Student';
    if (!cleanName) return;

    let targetCode = roomCode;
    if (activeTabMode === 'friend_code') {
      const codeToUse = analysisResult.targetRoom || normalizeTableCode(friendCodeInput);
      if (codeToUse) {
        targetCode = codeToUse;
      }
    } else {
      targetCode = myUniqueHostCode;
    }

    await joinSpecificRoom(targetCode, cleanName);
  };

  // Leave Room
  const handleLeave = async () => {
    try {
      await fetch(`/api/table/${encodeURIComponent(roomCode)}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: currentMemberId }),
      });
    } catch (e) {}

    persistSession(false, '', '', '');
    setHasJoined(false);
    setMembers([]);
    setChatMessages([]);
  };

  // Insert Emoji into Message Input at Cursor Position
  const handleInsertEmoji = (emoji: string) => {
    if (!chatInputRef.current) {
      setMessageInput((prev) => prev + emoji);
      return;
    }
    const input = chatInputRef.current;
    const start = input.selectionStart ?? messageInput.length;
    const end = input.selectionEnd ?? messageInput.length;
    const nextVal = messageInput.substring(0, start) + emoji + messageInput.substring(end);
    setMessageInput(nextVal);

    // Keep focus and adjust cursor position after inserted emoji
    setTimeout(() => {
      input.focus();
      const newCursor = start + emoji.length;
      input.setSelectionRange(newCursor, newCursor);
    }, 10);
  };

  // Toggle Message Emoji Reaction
  const handleToggleReaction = async (messageId: string, emoji: string) => {
    const voter = currentMemberName || user.name || 'Student';

    // Optimistic UI state update
    setChatMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId) return msg;
        const reactions = { ...(msg.reactions || {}) };
        const currentList = [...(reactions[emoji] || [])];
        const idx = currentList.indexOf(voter);
        if (idx >= 0) {
          currentList.splice(idx, 1);
        } else {
          currentList.push(voter);
        }
        if (currentList.length > 0) {
          reactions[emoji] = currentList;
        } else {
          delete reactions[emoji];
        }
        return { ...msg, reactions };
      })
    );

    // Broadcast across tabs
    if (channelRef.current) {
      channelRef.current.postMessage({
        type: 'CHAT_REACTION',
        payload: { messageId, emoji, userName: voter },
      });
    }

    // Sync with server
    try {
      await fetch(`/api/table/${encodeURIComponent(roomCode)}/reaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, emoji, memberName: voter }),
      });
    } catch (e) {}
  };

  // Send Chat Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMsg: TableChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: currentMemberId,
      senderName: currentMemberName,
      senderAvatar:
        user.picture ||
        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentMemberName)}`,
      text: messageInput.trim(),
      timestamp: Date.now(),
      reactions: {},
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setMessageInput('');
    setShowEmojiPicker(false);

    if (channelRef.current) {
      channelRef.current.postMessage({ type: 'CHAT_MESSAGE', payload: newMsg });
    }

    try {
      await fetch(`/api/table/${encodeURIComponent(roomCode)}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: newMsg }),
      });
    } catch (e) {}
  };

  // Send Quick Nudge
  const handleSendNudge = async (nudgeText: string) => {
    const newMsg: TableChatMessage = {
      id: `nudge-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: currentMemberId,
      senderName: currentMemberName,
      senderAvatar:
        user.picture ||
        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentMemberName)}`,
      text: nudgeText,
      timestamp: Date.now(),
      isNudge: true,
    };

    setChatMessages((prev) => [...prev, newMsg]);

    if (channelRef.current) {
      channelRef.current.postMessage({ type: 'CHAT_MESSAGE', payload: newMsg });
    }

    try {
      await fetch(`/api/table/${encodeURIComponent(roomCode)}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: newMsg }),
      });
    } catch (e) {}
  };

  // Copy Code to Clipboard
  const handleCopyCode = () => {
    try {
      navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch (e) {}
  };

  // Copy share invite link
  const handleCopyLink = () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomCode)}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {}
  };

  // WhatsApp 1-Click Share
  const handleShareWhatsApp = () => {
    try {
      const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomCode)}`;
      const text = `Hey! Join my live study table on Infinity study . hub ♾️ with Table Code: *${roomCode}*\n\nClick link to join directly: ${inviteUrl}`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    } catch (e) {}
  };

  // Helper for status badge (Violet Theme Compatible)
  const getStatusBadge = (status: TableMember['status']) => {
    switch (status) {
      case 'focusing':
        return {
          label: 'Deep Focus',
          color: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
          icon: <Flame size={12} className="text-orange-400 animate-pulse fill-orange-400" />,
        };
      case 'short_break':
        return {
          label: 'Short Break',
          color: 'bg-teal-500/20 text-teal-200 border-teal-400/40',
          icon: <Coffee size={12} className="text-teal-400" />,
        };
      case 'long_break':
        return {
          label: 'Long Break',
          color: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40',
          icon: <Coffee size={12} className="text-indigo-400" />,
        };
      case 'reading':
        return {
          label: 'Silent Reading',
          color: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
          icon: <BookOpen size={12} className="text-amber-400" />,
        };
      default:
        return {
          label: 'Studying',
          color: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
          icon: <Flame size={12} className="text-orange-400" />,
        };
    }
  };

  // =========================================================================
  // VIEW 1: JOIN & CONNECT FORM (BEFORE JOINING)
  // =========================================================================
  if (!hasJoined) {
    return (
      <div className="w-full max-w-xl mx-auto space-y-6">
        {/* Connect Card (Violet Theme) */}
        <div className="bg-[#101833] border border-purple-800/40 rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-6 text-center animate-in fade-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/40 text-purple-300 flex items-center justify-center text-3xl mx-auto shadow-inner">
            🪑
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl font-black text-white tracking-tight">
              The Table • Shared Study Room
            </h2>
            <p className="text-xs text-purple-300/80">
              Connect with your friends using their table code or start your own table to study together live.
            </p>
          </div>

          {/* Co-Founder & Feature Contributor Spotlight Card */}
          <div className="bg-gradient-to-r from-purple-950/90 via-indigo-950/90 to-purple-950/90 border border-purple-600/50 rounded-2xl p-3.5 flex items-center gap-3.5 text-left shadow-lg">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 via-purple-600 to-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-md">
              NK
            </div>
            <div className="flex-1 min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-white">Nived Krishna P</span>
                <span className="px-2 py-0.2 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase tracking-wider">
                  Co-Founder
                </span>
                <span className="text-[10px] text-purple-300 font-semibold">CBSE Class 10</span>
              </div>
              <p className="text-[11px] text-purple-200/90 leading-snug font-sans">
                Conceived & contributed <strong className="text-white">The Table • Shared Room</strong> feature. As <strong className="text-amber-300">Balasurya S's best friend</strong>, he supported him through tough times to make shared group study 100% free for students.
              </p>
            </div>
          </div>

          <form onSubmit={handleConnectWithFriendCode} className="space-y-5 text-left">
            {/* 1. Name Space */}
            <div>
              <label htmlFor="member-name-input" className="block text-xs font-bold text-purple-200 mb-1.5 ml-1">
                Your Display Name
              </label>
              <input
                id="member-name-input"
                type="text"
                required
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setCurrentMemberName(e.target.value);
                }}
                placeholder="Enter your name..."
                className="w-full px-4 py-3 bg-[#0a1023] border border-purple-700/50 focus:border-purple-400 rounded-2xl text-sm font-semibold text-white placeholder-purple-400/60 outline-none transition shadow-inner"
              />
            </div>

            {/* 2. Mode Selector (Friend Code vs My Unique Code) */}
            <div className="pt-1">
              <div className="p-1 bg-[#0a1023] border border-purple-800/50 rounded-2xl flex items-center space-x-1 mb-3">
                <button
                  type="button"
                  onClick={() => setActiveTabMode('friend_code')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                    activeTabMode === 'friend_code'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  <Link2 size={13} />
                  <span>Join Friend's Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTabMode('my_code')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                    activeTabMode === 'my_code'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  <KeyRound size={13} />
                  <span>Create My Table Code</span>
                </button>
              </div>

              {/* Tab Option A: Space to type specific code given by friend */}
              {activeTabMode === 'friend_code' ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between ml-1">
                    <label htmlFor="friend-code-input" className="text-xs font-bold text-purple-200 flex items-center space-x-1">
                      <span>Friend's Table Code or Link</span>
                    </label>
                    <span className="text-[10px] text-amber-300 font-mono">e.g. TABLE-4829 or 4829</span>
                  </div>

                  <div className="relative">
                    <input
                      id="friend-code-input"
                      type="text"
                      value={friendCodeInput}
                      onChange={(e) => setFriendCodeInput(e.target.value)}
                      placeholder="Paste code or link from friend..."
                      className="w-full px-4 py-3 bg-[#0a1023] border border-purple-700/50 focus:border-purple-400 rounded-2xl text-sm font-mono font-bold text-white placeholder-purple-400/60 outline-none transition uppercase tracking-wider"
                    />
                    {friendCodeInput && (
                      <button
                        type="button"
                        onClick={() => setFriendCodeInput('')}
                        className="absolute right-3 top-3 text-xs text-purple-400 hover:text-white p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Real-time Code Analysis Feedback */}
                  {friendCodeInput.trim().length > 0 && (
                    <div className="p-3 rounded-2xl bg-purple-950/80 border border-purple-700/60 text-xs flex items-center space-x-2.5 animate-in fade-in">
                      {isAnalyzing ? (
                        <>
                          <RefreshCw size={14} className="text-purple-400 animate-spin shrink-0" />
                          <span className="text-purple-200 font-bold">Checking table on server...</span>
                        </>
                      ) : analysisResult.status === 'ready' ? (
                        <>
                          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                          <div className="text-left leading-tight">
                            <div className="text-emerald-300 font-black">{analysisResult.message}</div>
                            <div className="text-[10px] text-purple-300 font-medium mt-0.5">
                              Click "Connect to Table" below to join your friend!
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <Sparkles size={15} className="text-purple-400 shrink-0" />
                          <div className="text-left leading-tight">
                            <span className="text-white font-bold">{analysisResult.message}</span>
                            <div className="text-[10px] text-purple-300 font-medium mt-0.5">
                              Click Connect to join this table session.
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Tab Option B: Generate my own unique code to give to friend */
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-purple-200 ml-1">
                    Your Table Code (Share this with your friend)
                  </label>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 px-4 py-3 bg-[#0a1023] border border-purple-700/50 rounded-2xl text-sm font-mono font-black text-amber-300 tracking-wider text-center">
                      {myUniqueHostCode}
                    </div>
                    <button
                      type="button"
                      onClick={() => setMyUniqueHostCode(generateTableCode())}
                      className="p-3 rounded-2xl bg-purple-900/50 hover:bg-purple-800 border border-purple-700/50 text-purple-200 font-bold text-xs flex items-center space-x-1 cursor-pointer"
                      title="Generate New Code"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                  <p className="text-[11px] text-purple-300/80 ml-1">
                    Your friend can enter this exact code on their phone or laptop to sit at your table.
                  </p>
                </div>
              )}
            </div>

            {/* 3. "Connect" Button */}
            <button
              type="submit"
              disabled={
                isConnecting ||
                !nameInput.trim() ||
                (activeTabMode === 'friend_code' && !friendCodeInput.trim())
              }
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 text-white font-black text-sm tracking-wide shadow-lg hover:shadow-purple-900/50 transition-all flex items-center justify-center space-x-2 cursor-pointer ring-1 ring-purple-400/50"
            >
              {isConnecting ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  <span>Connecting to Table...</span>
                </>
              ) : (
                <>
                  <Link2 size={18} className="animate-pulse" />
                  <span>{activeTabMode === 'friend_code' ? 'Connect to Table' : 'Start My Table'}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-purple-800/40 flex items-center justify-center space-x-2 text-[11px] text-purple-300/80">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>Quiet focus environment • Zero distractions • Live study chat</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE TABLE ROOM (JOINED)
  // =========================================================================
  return (
    <div className="w-full space-y-6 animate-in fade-in">
      {/* Top Header Bar (Violet Theme) */}
      <div className="bg-[#101833] border border-purple-800/40 rounded-3xl p-4 sm:p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-600/20 border border-purple-500/40 text-purple-300 flex items-center justify-center text-xl shrink-0 shadow-inner">
            🪑
          </div>
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                The Table
              </h2>
              <div className="flex items-center space-x-1 font-mono font-bold text-xs bg-purple-900/60 text-amber-300 px-2 py-0.5 rounded-lg border border-purple-700/50">
                <span>{roomCode}</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="hover:text-white transition ml-1 cursor-pointer"
                  title="Copy Unique Code"
                >
                  {copiedCode ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
                </button>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-950/90 text-purple-200 border border-purple-600/40 text-[10px] font-bold">
                <span className="text-amber-400 font-black">🤝 Co-Founder:</span>
                <span className="text-white font-extrabold">Nived Krishna P</span>
              </span>
            </div>
            <p className="text-xs text-purple-300/80 mt-0.5">
              Seated as <span className="text-amber-300 font-extrabold">{currentMemberName}</span> • Table Code: <strong className="font-mono text-white">{roomCode}</strong> • <span className="text-purple-300/90">Feature Contributed by Co-Founder <strong className="text-purple-100">Nived Krishna P</strong></span>
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Copy Share Code Button */}
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3 py-1.5 rounded-xl bg-purple-900/60 hover:bg-purple-800 border border-purple-700/50 text-xs font-bold text-purple-200 transition flex items-center space-x-1.5 cursor-pointer"
            title="Copy Table Code to give to friend"
          >
            {copiedCode ? (
              <>
                <CheckCheck size={13} className="text-emerald-400" />
                <span className="text-emerald-300 font-black">Code Copied!</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span>Copy Code ({roomCode})</span>
              </>
            )}
          </button>

          {/* Copy Invite Link */}
          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3 py-1.5 rounded-xl bg-purple-900/60 hover:bg-purple-800 border border-purple-700/50 text-xs font-bold text-purple-200 transition flex items-center space-x-1.5 cursor-pointer"
            title="Copy Invite Link"
          >
            {copiedLink ? (
              <>
                <CheckCheck size={13} className="text-emerald-400" />
                <span className="text-emerald-300 font-black">Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 size={13} />
                <span>Share Link</span>
              </>
            )}
          </button>

          {/* WhatsApp Share Button */}
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-600/50 text-xs font-bold text-emerald-300 transition flex items-center space-x-1.5 cursor-pointer"
            title="Share via WhatsApp"
          >
            <span className="text-emerald-400 font-black">💬</span>
            <span>WhatsApp</span>
          </button>

          {/* Status Switcher */}
          <select
            value={currentStatus}
            onChange={(e) => setCurrentStatus(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl bg-[#0a1023] border border-purple-700/50 text-xs font-bold text-white outline-none cursor-pointer"
          >
            <option value="focusing">🔥 Deep Focus</option>
            <option value="short_break">☕ Short Break</option>
            <option value="long_break">🛋️ Long Break</option>
            <option value="reading">📖 Silent Reading</option>
          </select>

          {/* Audio toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-[#0a1023] border border-purple-700/50 text-purple-300 hover:text-white transition cursor-pointer"
            title={soundEnabled ? 'Mute Table Sounds' : 'Unmute Table Sounds'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          {/* Leave Button */}
          <button
            type="button"
            onClick={handleLeave}
            className="px-3.5 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-700/50 text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer"
          >
            <LogOut size={13} />
            <span>Leave Table</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Grid: Left is Seated Classmates (7 cols), Right is Live Collaborative Study Chat (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* =================================================================== */}
        {/* LEFT: SEATED MEMBERS AT THE TABLE (7 COLS) */}
        {/* =================================================================== */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#101833] border border-purple-800/40 rounded-3xl p-5 sm:p-6 shadow-lg space-y-5">
            <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
              <div className="flex items-center space-x-2">
                <Users size={18} className="text-purple-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Seated at The Table ({members.length})
                </h3>
              </div>
              <div className="text-[11px] font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-600/40 flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live ({members.length} {members.length === 1 ? 'student' : 'students'})</span>
              </div>
            </div>

            {/* Current Member Task Bar */}
            <div className="p-3 bg-[#162143] border border-purple-700/40 rounded-2xl flex items-center justify-between gap-3">
              <div className="text-xs font-bold text-purple-200 shrink-0">
                My Goal:
              </div>
              <input
                type="text"
                value={currentTask}
                onChange={(e) => setCurrentTask(e.target.value)}
                placeholder="What are you focusing on?"
                className="flex-1 px-3 py-1 bg-[#0a1023] border border-purple-700/50 focus:border-purple-400 rounded-xl text-xs font-semibold text-white placeholder-purple-400/60 outline-none"
                maxLength={45}
              />
            </div>

            {/* Members List */}
            {members.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <div className="text-3xl animate-bounce">🪑</div>
                <div className="text-sm font-bold text-white">
                  Connecting to table...
                </div>
                <p className="text-xs text-purple-300/80 max-w-sm mx-auto">
                  Tell your friend to enter code <strong className="font-mono text-amber-300">{roomCode}</strong> to sit at your table!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {members.map((member) => {
                  const isYou = member.id === currentMemberId;
                  const statusInfo = getStatusBadge(member.status);
                  const isOnline = member.isOnline !== false;

                  return (
                    <div
                      key={member.id}
                      className={`p-4 rounded-2xl border transition relative overflow-hidden flex flex-col justify-between space-y-3 ${
                        isYou
                          ? 'bg-gradient-to-br from-[#1a264d] to-[#131c3c] border-purple-500 shadow-md ring-1 ring-purple-400/50'
                          : 'bg-[#162041] border-purple-800/40 hover:border-purple-600/50 shadow-xs'
                      }`}
                    >
                      {/* Member Info Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2.5">
                          <div className="relative">
                            <img
                              src={
                                member.avatar ||
                                `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(member.name)}`
                              }
                              alt={member.name}
                              className="w-10 h-10 rounded-xl bg-purple-900/50 border border-purple-700/50 object-cover shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(member.name)}`;
                              }}
                            />
                            {/* Online / Active status dot */}
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#101833] ${
                                isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                              }`}
                              title={isOnline ? 'Active right now' : 'Reading / Away'}
                            />
                          </div>
                          <div>
                            <div className="flex items-center space-x-1.5">
                              <span className="font-black text-xs sm:text-sm text-white">
                                {member.name}
                              </span>
                              {isYou && (
                                <span className="bg-purple-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-purple-300 font-semibold">
                              {member.grade || selectedGrade}
                            </span>
                          </div>
                        </div>

                        {/* Status badge */}
                        <div
                          className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.color}`}
                        >
                          {statusInfo.icon}
                          <span>{statusInfo.label}</span>
                        </div>
                      </div>

                      {/* Member Task Goal */}
                      <div className="text-xs text-purple-200 font-medium bg-[#0a122a] p-2.5 rounded-xl border border-purple-800/50 flex items-center space-x-1.5 truncate">
                        <span className="text-[11px]">🎯</span>
                        <span className="truncate">{member.task || 'Studying hard'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick Share Tip Box */}
            <div className="p-3.5 rounded-2xl bg-[#162143] border border-purple-700/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-purple-200">
              <div className="flex items-center space-x-2 text-center sm:text-left">
                <Share2 size={16} className="text-purple-400 shrink-0" />
                <span>
                  Table Code: <strong className="font-mono text-amber-300">{roomCode}</strong>
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition shrink-0 cursor-pointer text-xs flex items-center space-x-1 shadow-sm"
                >
                  <span>💬 WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-1 bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-600/50 rounded-xl font-bold transition shrink-0 cursor-pointer"
                >
                  {copiedCode ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* RIGHT: LIVE COLLABORATIVE STUDY CHAT (5 COLS) */}
        {/* =================================================================== */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#101833] border border-purple-800/40 rounded-3xl p-5 shadow-lg flex flex-col h-[580px] relative">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-purple-800/40 pb-3 mb-2.5">
              <div className="flex items-center space-x-2">
                <MessageSquare size={16} className="text-purple-400" />
                <h3 className="text-xs font-black text-white uppercase tracking-wider">
                  Table Study Chat
                </h3>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-purple-300/80 font-semibold hidden sm:inline">
                  Quiet & Encouraging
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800/50">
                  ● Live
                </span>
              </div>
            </div>

            {/* Quick Encouragement Nudges & Top Emojis Bar */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 mb-2 border-b border-purple-800/40 shrink-0 text-xs no-scrollbar">
              <span className="text-[10px] font-extrabold text-purple-400 shrink-0 flex items-center space-x-1">
                <Smile size={12} className="text-amber-400" />
                <span>Quick:</span>
              </span>
              
              {/* Quick Emojis */}
              {QUICK_EMOJIS.slice(0, 8).map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => handleInsertEmoji(em)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-purple-950/70 hover:bg-purple-800/80 border border-purple-700/40 text-sm hover:scale-110 active:scale-95 transition shrink-0 cursor-pointer"
                  title={`Insert ${em}`}
                >
                  {em}
                </button>
              ))}

              {/* Study Nudges */}
              <button
                type="button"
                onClick={() => handleSendNudge('☕ Take a mindful deep breath!')}
                className="px-2 py-1 bg-purple-900/40 hover:bg-purple-800 border border-purple-700/50 rounded-lg text-[11px] font-semibold text-purple-200 transition shrink-0 cursor-pointer"
              >
                ☕ Take breath
              </button>
              <button
                type="button"
                onClick={() => handleSendNudge('🔥 Great focus! Keep going!')}
                className="px-2 py-1 bg-purple-900/40 hover:bg-purple-800 border border-purple-700/50 rounded-lg text-[11px] font-semibold text-purple-200 transition shrink-0 cursor-pointer"
              >
                🔥 Keep going!
              </button>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs custom-scrollbar">
              {chatMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-purple-300/80 space-y-2 py-8">
                  <div className="w-12 h-12 rounded-2xl bg-purple-900/40 border border-purple-700/50 flex items-center justify-center text-2xl">
                    👋
                  </div>
                  <p className="font-bold text-xs text-white">No messages yet.</p>
                  <p className="text-[11px] max-w-[220px]">Send a hello, study question, or emoji to your study group at the table!</p>
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isSenderYou = msg.senderId === currentMemberId;

                  if (msg.isNudge) {
                    return (
                      <div
                        key={msg.id}
                        className="p-2 rounded-xl bg-purple-900/60 border border-purple-600/60 text-center font-bold text-purple-100 text-[11px] animate-in fade-in shadow-xs"
                      >
                        <span className="font-black text-amber-300">{msg.senderName}</span>: {msg.text}
                      </div>
                    );
                  }

                  if (msg.senderId === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="p-2 rounded-xl bg-[#0a122a] border border-purple-800/40 text-center font-semibold text-purple-300 text-[11px]"
                      >
                        {msg.text}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isSenderYou ? 'items-end' : 'items-start'} space-y-1 group/msg relative`}
                    >
                      <div className="flex items-center space-x-1 text-[10px] text-purple-400 px-1">
                        <span className="font-bold">{msg.senderName}</span>
                        <span>•</span>
                        <span>
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <div className="relative max-w-[88%]">
                        <div
                          className={`p-2.5 rounded-2xl font-medium text-xs break-words shadow-xs ${
                            isSenderYou
                              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-br-none'
                              : 'bg-[#182244] border border-purple-700/50 text-white rounded-bl-none'
                          }`}
                        >
                          {msg.text}
                        </div>

                        {/* Floating Quick Reaction Trigger Button on Hover */}
                        <div
                          className={`opacity-0 group-hover/msg:opacity-100 transition-opacity absolute -top-3 ${
                            isSenderYou ? 'left-1' : 'right-1'
                          } flex items-center bg-[#0b1227] border border-purple-600/60 rounded-full px-1 py-0.5 shadow-lg space-x-0.5 z-10`}
                        >
                          {REACTION_PALETTE.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => handleToggleReaction(msg.id, emoji)}
                              className="hover:scale-130 transition-transform text-xs px-0.5 cursor-pointer"
                              title={`React with ${emoji}`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Displayed Emoji Reactions */}
                      {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                        <div className={`flex flex-wrap gap-1 mt-0.5 px-1 ${isSenderYou ? 'justify-end' : 'justify-start'}`}>
                          {Object.entries(msg.reactions).map(([emoji, voters]) => {
                            if (!voters || voters.length === 0) return null;
                            const hasVoted = voters.includes(currentMemberName || user.name || 'Student');
                            return (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => handleToggleReaction(msg.id, emoji)}
                                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold flex items-center space-x-1 border transition cursor-pointer ${
                                  hasVoted
                                    ? 'bg-purple-600/60 border-purple-400 text-white shadow-xs'
                                    : 'bg-purple-950/80 border-purple-800/70 text-purple-200 hover:border-purple-500'
                                }`}
                                title={`Reacted by: ${voters.join(', ')}`}
                              >
                                <span>{emoji}</span>
                                <span>{voters.length}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Emoji Picker Popover Modal */}
            {showEmojiPicker && (
              <div
                ref={emojiPickerRef}
                className="absolute bottom-16 right-4 left-4 sm:left-auto sm:w-80 bg-gradient-to-b from-[#131c3a] to-[#0a0f22] border border-purple-600/70 rounded-2xl shadow-2xl p-3.5 z-40 space-y-2.5 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
              >
                {/* Emoji Picker Header */}
                <div className="flex items-center justify-between border-b border-purple-800/50 pb-2">
                  <span className="text-xs font-black text-white flex items-center gap-1.5">
                    <Smile size={14} className="text-amber-400" />
                    <span>Table Study Emojis</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker(false)}
                    className="text-purple-400 hover:text-white p-1 rounded-md hover:bg-purple-900/50 text-xs transition cursor-pointer"
                    title="Close"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Category Tabs */}
                <div className="grid grid-cols-4 gap-1 p-1 bg-purple-950/80 rounded-xl border border-purple-800/40">
                  {EMOJI_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setEmojiTab(cat.id as any);
                        setEmojiSearch('');
                      }}
                      className={`py-1 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1 transition cursor-pointer ${
                        emojiTab === cat.id && !emojiSearch
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
                      }`}
                      title={cat.name}
                    >
                      <span>{cat.icon}</span>
                      <span className="hidden sm:inline text-[10px]">{cat.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative">
                  <input
                    type="text"
                    value={emojiSearch}
                    onChange={(e) => setEmojiSearch(e.target.value)}
                    placeholder="Search emojis (books, fire, coffee, star...)"
                    className="w-full pl-7 pr-7 py-1.5 bg-[#070b19] border border-purple-800/60 focus:border-purple-400 rounded-lg text-[11px] text-white placeholder-purple-400/50 outline-none transition"
                  />
                  <Search size={12} className="absolute left-2.5 top-2 text-purple-400" />
                  {emojiSearch && (
                    <button
                      type="button"
                      onClick={() => setEmojiSearch('')}
                      className="absolute right-2 top-2 text-purple-400 hover:text-white cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Emojis Grid */}
                <div className="max-h-48 overflow-y-auto grid grid-cols-6 gap-1.5 p-1 pr-1.5 custom-scrollbar">
                  {(() => {
                    const activeCat = EMOJI_CATEGORIES.find((c) => c.id === emojiTab);
                    const allEmojis = emojiSearch.trim()
                      ? EMOJI_CATEGORIES.flatMap((c) => c.emojis)
                      : (activeCat?.emojis || []);

                    const filtered = emojiSearch.trim()
                      ? allEmojis.filter((e) =>
                          e.name.toLowerCase().includes(emojiSearch.trim().toLowerCase())
                        )
                      : allEmojis;

                    if (filtered.length === 0) {
                      return (
                        <div className="col-span-full py-4 text-center text-xs text-purple-400">
                          No emojis found for &quot;{emojiSearch}&quot;
                        </div>
                      );
                    }

                    return filtered.map((item) => (
                      <button
                        key={item.char}
                        type="button"
                        onClick={() => handleInsertEmoji(item.char)}
                        className="w-8 h-8 flex items-center justify-center text-lg rounded-xl hover:bg-purple-700/60 hover:scale-125 active:scale-95 transition cursor-pointer"
                        title={item.name}
                      >
                        {item.char}
                      </button>
                    ));
                  })()}
                </div>
              </div>
            )}

            {/* Message Input Box with Emoji Button */}
            <form onSubmit={handleSendMessage} className="pt-3 border-t border-purple-800/40 flex items-center space-x-2">
              <div className="relative flex-1 flex items-center">
                <input
                  ref={chatInputRef}
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Message table with text or emojis... 📚✨"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-[#0a1023] border border-purple-700/50 focus:border-purple-400 rounded-xl text-xs font-semibold text-white placeholder-purple-400/60 outline-none transition"
                  maxLength={200}
                />
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker((prev) => !prev)}
                  className={`absolute right-2 p-1.5 rounded-lg transition cursor-pointer ${
                    showEmojiPicker
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-purple-300 hover:text-amber-300 hover:bg-purple-900/60'
                  }`}
                  title="Open Emoji Picker (Study, Energy, Breaks, Expressions)"
                >
                  <Smile size={16} />
                </button>
              </div>

              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="p-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl shadow-md transition cursor-pointer"
                title="Send Message"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
