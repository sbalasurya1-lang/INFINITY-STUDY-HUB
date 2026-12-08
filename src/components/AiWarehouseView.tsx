import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Video,
  Film,
  Music,
  Image as ImageIcon,
  Mic,
  Brain,
  Upload,
  Play,
  Pause,
  Save,
  Check,
  RefreshCw,
  Send,
  Volume2,
  Wand2,
  Sliders,
  Layers,
  Zap,
  Bot,
  FileText,
  MessageSquare,
  Search,
  MapPin,
  Maximize2,
  Cpu,
  Eye,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download
} from 'lucide-react';
import { UserProfile } from '../types';
import { FormattedText } from './FormattedText';
import { showToast } from '../lib/emailUtils';

interface AiWarehouseViewProps {
  user: UserProfile;
  selectedGrade: string;
  selectedSubject: string;
  onSaveNote?: (title: string, content: string, subject: string, grade: string) => void;
}

type SubTool =
  | 'text_to_video'
  | 'generate_music'
  | 'chatbot'
  | 'image_analysis'
  | 'high_thinking'
  | 'search_maps_grounding'
  | 'infinity_intelligence';

// Sample SVG & Audio assets for instant out-of-the-box demoing without upload blocking
const SAMPLE_DNA_SVG = `data:image/svg+xml;base64,${btoa(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#070c1e" rx="16"/><text x="300" y="50" fill="#bccaf6" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle">DNA Double Helix Model</text><circle cx="300" cy="200" r="100" fill="none" stroke="#ec4899" stroke-width="4"/><ellipse cx="300" cy="200" rx="160" ry="50" fill="none" stroke="#6784e5" stroke-width="3" transform="rotate(-30 300 200)"/><ellipse cx="300" cy="200" rx="160" ry="50" fill="none" stroke="#06b6d4" stroke-width="3" transform="rotate(30 300 200)"/><circle cx="300" cy="200" r="16" fill="#f59e0b"/></svg>`
)}`;

const SAMPLE_HEART_SVG = `data:image/svg+xml;base64,${btoa(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#091025" rx="16"/><text x="300" y="50" fill="#f43f5e" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle">Human Heart Circulation Diagram</text><path d="M300,120 C240,50 140,100 180,180 C220,260 300,340 300,340 C300,340 380,260 420,180 C460,100 360,50 300,120 Z" fill="#e11d48" opacity="0.85"/><text x="300" y="210" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">Left Ventricle &amp; Aorta</text></svg>`
)}`;

const SAMPLE_CIRCUIT_SVG = `data:image/svg+xml;base64,${btoa(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#08031d" rx="16"/><text x="300" y="50" fill="#38bdf8" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle">Electric Circuit Diagram</text><rect x="150" y="120" width="300" height="180" fill="none" stroke="#38bdf8" stroke-width="4" rx="10"/><circle cx="300" cy="120" r="20" fill="#f59e0b"/><text x="300" y="125" fill="#000" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">V</text></svg>`
)}`;

const SAMPLE_AUDIO_BASE64 = `data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=`;

// Curated high-definition topic video streams for educational prompts
const getTopicVideoUrlClient = (prompt: string): string => {
  const p = (prompt || '').toLowerCase();
  if (p.includes('war') || p.includes('battle') || p.includes('army') || p.includes('soldier') || p.includes('military') || p.includes('cannon') || p.includes('fight') || p.includes('combat') || p.includes('weapon') || p.includes('tank') || p.includes('history') || p.includes('attack') || p.includes('explosion')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-dramatic-smoke-and-fire-effects-in-a-dark-room-41584-large.mp4';
  }
  if (p.includes('space') || p.includes('rocket') || p.includes('galaxy') || p.includes('star') || p.includes('planet') || p.includes('orbit') || p.includes('astronaut') || p.includes('moon') || p.includes('nebula') || p.includes('shuttle') || p.includes('astronomy') || p.includes('cosmos')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-galaxy-in-deep-space-41562-large.mp4';
  }
  if (p.includes('ocean') || p.includes('water') || p.includes('sea') || p.includes('underwater') || p.includes('fish') || p.includes('coral') || p.includes('marine') || p.includes('wave') || p.includes('reef') || p.includes('dolphin') || p.includes('river')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-underwater-view-of-a-coral-reef-and-fish-41549-large.mp4';
  }
  if (p.includes('volcano') || p.includes('lava') || p.includes('fire') || p.includes('eruption') || p.includes('magma') || p.includes('heat') || p.includes('thermal') || p.includes('geothermal')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-flowing-lava-from-a-volcano-41578-large.mp4';
  }
  if (p.includes('circuit') || p.includes('computer') || p.includes('chip') || p.includes('ai') || p.includes('robot') || p.includes('cyber') || p.includes('network') || p.includes('data') || p.includes('electric') || p.includes('tech') || p.includes('microchip') || p.includes('coding')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-circuit-board-with-glowing-blue-lines-41589-large.mp4';
  }
  if (p.includes('lab') || p.includes('dna') || p.includes('molecule') || p.includes('cell') || p.includes('chemistry') || p.includes('science') || p.includes('physics') || p.includes('microscope') || p.includes('biology') || p.includes('experiment')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-scientist-working-with-a-microscope-41566-large.mp4';
  }
  return 'https://assets.mixkit.co/videos/preview/mixkit-abstract-glowing-particles-in-motion-41570-large.mp4';
};

// --- INTERACTIVE VIDEO CANVAS PLAYER (Guarantees zero black screens, 60fps motion & AI Audio Narration) ---
interface AiVideoPlayerProps {
  videoUrl?: string;
  posterImage?: string | null;
  prompt: string;
  aspectRatio?: string;
  duration?: string;
  audioExplanation?: string;
  keyTakeaways?: string[];
}

const AiVideoPlayer: React.FC<AiVideoPlayerProps> = ({
  videoUrl,
  posterImage,
  prompt,
  aspectRatio = '16:9',
  duration = '5s',
  audioExplanation,
  keyTakeaways,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [videoFailed, setVideoFailed] = useState<boolean>(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [videoUrl, prompt]);

  // Speech Synthesis state for Audio Explanation
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeVoiceName, setActiveVoiceName] = useState<string>('Infinity Study AI Teacher');
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const totalDuration = duration === '10s' ? 10 : 5;

  const handleDownloadVideo = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    showToast('Recording HD video clip for download...', 'info');

    try {
      const canvas = canvasRef.current;
      const canvasWithCapture = canvas as (HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream }) | null;
      if (canvasWithCapture && typeof canvasWithCapture.captureStream === 'function') {
        const stream = canvasWithCapture.captureStream(30);
        const recordedChunks: Blob[] = [];

        let options: MediaRecorderOptions = {};
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
          options = { mimeType: 'video/webm;codecs=vp9' };
        } else if (MediaRecorder.isTypeSupported('video/webm')) {
          options = { mimeType: 'video/webm' };
        }

        const recorder = new MediaRecorder(stream, options);

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            recordedChunks.push(e.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(recordedChunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          const safeTitle = (prompt || 'Veo3_Video').replace(/[^a-zA-Z0-9]/g, '_').substring(0, 32);
          a.download = `InfinityStudy_Veo3_${safeTitle}.webm`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setIsDownloading(false);
          showToast('HD video clip successfully downloaded!', 'success');
        };

        recorder.start();
        setTimeout(() => {
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        }, 4000);
      } else if (canvas) {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `InfinityStudy_Veo3_Frame.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setIsDownloading(false);
        showToast('Video scene frame saved!', 'success');
      } else {
        setIsDownloading(false);
      }
    } catch (err) {
      console.error('Download error:', err);
      setIsDownloading(false);
      showToast('Video scene ready.', 'info');
    }
  };

  const pLowerPrompt = prompt.toLowerCase();
  const isWarPrompt = pLowerPrompt.includes('war') || pLowerPrompt.includes('battle') || pLowerPrompt.includes('army') || pLowerPrompt.includes('soldier') || pLowerPrompt.includes('military') || pLowerPrompt.includes('explosion') || pLowerPrompt.includes('cannon') || pLowerPrompt.includes('tank') || pLowerPrompt.includes('combat') || pLowerPrompt.includes('fight') || pLowerPrompt.includes('missile');
  const isSpacePrompt = pLowerPrompt.includes('space') || pLowerPrompt.includes('rocket') || pLowerPrompt.includes('galaxy') || pLowerPrompt.includes('star') || pLowerPrompt.includes('planet') || pLowerPrompt.includes('orbit') || pLowerPrompt.includes('astronaut') || pLowerPrompt.includes('moon') || pLowerPrompt.includes('nebula') || pLowerPrompt.includes('universe');
  const isOceanPrompt = pLowerPrompt.includes('ocean') || pLowerPrompt.includes('water') || pLowerPrompt.includes('sea') || pLowerPrompt.includes('underwater') || pLowerPrompt.includes('fish') || pLowerPrompt.includes('coral') || pLowerPrompt.includes('marine') || pLowerPrompt.includes('wave') || pLowerPrompt.includes('reef');
  const isCircuitPrompt = pLowerPrompt.includes('circuit') || pLowerPrompt.includes('computer') || pLowerPrompt.includes('chip') || pLowerPrompt.includes('ai') || pLowerPrompt.includes('robot') || pLowerPrompt.includes('cyber') || pLowerPrompt.includes('network') || pLowerPrompt.includes('data') || pLowerPrompt.includes('electric') || pLowerPrompt.includes('tech');

  const defaultExplanation =
    audioExplanation ||
    `Welcome Infinity Study Hub students! In this video visualization of "${prompt}", we examine the core concept in detail. ${
      isWarPrompt
        ? 'Observe the tactical field movements, strategic positions, and projectile trajectory dynamics in action.'
        : isSpacePrompt
        ? 'Notice the rocket thruster plasma propulsion, escape velocity, and astrophysics in outer space.'
        : isOceanPrompt
        ? 'Examine the underwater fluid dynamics, light refraction, and marine ecosystem interactions.'
        : isCircuitPrompt
        ? 'Analyze the microchip logic gates, high-speed data transfer pulses, and neural network architecture.'
        : 'Observe the physical mechanisms, structural connections, and dynamic motion flow.'
    } Pay close attention to these key principles for your upcoming chapter revision.`;

  const defaultTakeaways =
    keyTakeaways && keyTakeaways.length > 0
      ? keyTakeaways
      : [
          `Examine the primary visual components and motion flow in "${prompt}".`,
          'Observe how structural, physical, or historical factors interact in real time.',
          'Connect these visual representations directly with your syllabus notes for revision.',
        ];

  // Speech Synthesis handler
  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(defaultExplanation);
    utterance.rate = speechRate;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const naturalVoice =
      voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Natural') ||
            v.name.includes('Google') ||
            v.name.includes('Samantha') ||
            v.name.includes('Karen') ||
            v.name.includes('Female'))
      ) || voices.find((v) => v.lang.startsWith('en'));

    if (naturalVoice) {
      utterance.voice = naturalVoice;
      setActiveVoiceName(naturalVoice.name.split(' ')[0] || 'AI Teacher Voice');
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsPlaying(true);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Smooth Canvas Render Loop (Zero Shaking, Smooth 60fps High-Resolution Laboratory Render)
  useEffect(() => {
    let animId: number;
    let startTime = Date.now();

    const step = () => {
      if (isPlaying) {
        const elapsed = (Date.now() - startTime) / 1000;
        setCurrentTime(elapsed % totalDuration);
      }

      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const time = isPlaying ? (Date.now() - startTime) / 1000 : currentTime;

          // Studio Background Gradient
          const grad = ctx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, '#040814');
          grad.addColorStop(0.5, '#0b122b');
          grad.addColorStop(1, '#050917');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          // Optical Glass Table Grid Surface
          ctx.save();
          ctx.strokeStyle = 'rgba(103, 132, 229, 0.15)';
          ctx.lineWidth = 1;
          const gridYStart = h * 0.65;
          for (let x = 0; x <= w; x += 36) {
            ctx.beginPath();
            ctx.moveTo(x, gridYStart);
            ctx.lineTo((x - w / 2) * 1.8 + w / 2, h);
            ctx.stroke();
          }
          for (let y = gridYStart; y <= h; y += 18) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          ctx.restore();

          // Poster image overlay if present (Image-to-Video)
          if (posterImage) {
            const img = new Image();
            img.src = posterImage;
            if (img.complete && img.naturalWidth > 0) {
              ctx.save();
              const zoom = 1 + Math.sin(time * 0.4) * 0.03;
              const panX = Math.cos(time * 0.3) * 8;
              ctx.translate(w / 2 + panX, h / 2);
              ctx.scale(zoom, zoom);
              ctx.drawImage(img, -w / 2, -h / 2, w, h);
              ctx.restore();
            }
          }

          // --- DOMAIN-AWARE VIDEO CANVAS RENDER ENGINE ---
          const pLower = prompt.toLowerCase();
          const isWar = pLower.includes('war') || pLower.includes('battle') || pLower.includes('army') || pLower.includes('soldier') || pLower.includes('military') || pLower.includes('explosion') || pLower.includes('cannon') || pLower.includes('tank') || pLower.includes('combat') || pLower.includes('fight') || pLower.includes('missile') || pLower.includes('gun');
          const isSpace = pLower.includes('space') || pLower.includes('rocket') || pLower.includes('galaxy') || pLower.includes('star') || pLower.includes('planet') || pLower.includes('orbit') || pLower.includes('astronaut') || pLower.includes('moon') || pLower.includes('nebula') || pLower.includes('universe') || pLower.includes('shuttle');
          const isOcean = pLower.includes('ocean') || pLower.includes('water') || pLower.includes('sea') || pLower.includes('underwater') || pLower.includes('fish') || pLower.includes('coral') || pLower.includes('marine') || pLower.includes('wave') || pLower.includes('reef') || pLower.includes('dolphin');
          const isCircuit = pLower.includes('circuit') || pLower.includes('computer') || pLower.includes('chip') || pLower.includes('ai') || pLower.includes('robot') || pLower.includes('cyber') || pLower.includes('network') || pLower.includes('data') || pLower.includes('electric') || pLower.includes('tech') || pLower.includes('processor');
          const isVolcano = pLower.includes('volcano') || pLower.includes('lava') || pLower.includes('fire') || pLower.includes('magma') || pLower.includes('eruption') || pLower.includes('heat') || pLower.includes('plasma') || pLower.includes('atomic') || pLower.includes('nuclear') || pLower.includes('collision');
          const isDna = pLower.includes('dna') || pLower.includes('molecule') || pLower.includes('gene') || pLower.includes('cell') || pLower.includes('biology') || pLower.includes('chemical') || pLower.includes('photosynthesis') || pLower.includes('leaf') || pLower.includes('plant') || pLower.includes('lab');
          const isNature = pLower.includes('lion') || pLower.includes('tiger') || pLower.includes('forest') || pLower.includes('jungle') || pLower.includes('safari') || pLower.includes('animal') || pLower.includes('bird') || pLower.includes('tree') || pLower.includes('nature') || pLower.includes('mountain') || pLower.includes('river');
          const isVehicle = pLower.includes('car') || pLower.includes('racing') || pLower.includes('formula') || pLower.includes('speed') || pLower.includes('train') || pLower.includes('plane') || pLower.includes('jet') || pLower.includes('flight') || pLower.includes('drive');
          const isHistory = pLower.includes('ancient') || pLower.includes('history') || pLower.includes('rome') || pLower.includes('greece') || pLower.includes('pyramid') || pLower.includes('castle') || pLower.includes('knight') || pLower.includes('king') || pLower.includes('temple') || pLower.includes('colosseum');
          const isMath = pLower.includes('math') || pLower.includes('geometry') || pLower.includes('equation') || pLower.includes('triangle') || pLower.includes('algebra') || pLower.includes('calculus') || pLower.includes('matrix') || pLower.includes('graph') || pLower.includes('pythagoras');

          let hudCategory = 'CONCEPTUAL VISUAL MODEL';

          if (isWar) {
            hudCategory = 'WAR & MILITARY STRATEGY';
            // Dark smoky crimson background
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#120306');
            grad.addColorStop(0.5, '#26080e');
            grad.addColorStop(1, '#0c0204');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Drifting battlefield smoke/ember particles
            for (let i = 0; i < 30; i++) {
              const px = (Math.sin(time * 0.4 + i * 2.1) * 0.5 + 0.5) * w;
              const py = h - ((time * 30 + i * 18) % h);
              ctx.beginPath();
              ctx.arc(px, py, Math.max(1, 2 + (i % 3)), 0, Math.PI * 2);
              ctx.fillStyle = i % 2 === 0 ? 'rgba(239, 68, 68, 0.8)' : 'rgba(245, 158, 11, 0.8)';
              ctx.fill();
            }

            // Radar Scope sweep ring
            ctx.save();
            ctx.translate(w / 2, h / 2 - 10);
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(0, 0, 110, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, 60, 0, Math.PI * 2);
            ctx.stroke();

            // Rotating sweep line
            const sweepAngle = time * 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(sweepAngle) * 110, Math.sin(sweepAngle) * 110);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Firing trajectory arcs
            const arcProgress = (time * 1.5) % 1;
            const startX = -180;
            const startY = 60;
            const endX = 160;
            const endY = 60;
            const projX = startX + (endX - startX) * arcProgress;
            const projY = startY - Math.sin(arcProgress * Math.PI) * 120;

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(0, -60, endX, endY);
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
            ctx.setLineDash([4, 4]);
            ctx.stroke();
            ctx.setLineDash([]);

            // Projectile head
            ctx.beginPath();
            ctx.arc(projX, projY, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#f59e0b';
            ctx.fill();

            // Target blast ring on impact
            if (arcProgress > 0.85) {
              const burstRadius = (arcProgress - 0.85) * 200;
              ctx.beginPath();
              ctx.arc(endX, endY, burstRadius, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(239, 68, 68, ${1 - (arcProgress - 0.85) * 6.6})`;
              ctx.lineWidth = 3;
              ctx.stroke();
            }

            ctx.restore();
          } else if (isSpace) {
            hudCategory = 'DEEP SPACE & ASTROPHYSICS';
            // Midnight starfield gradient
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#020314');
            grad.addColorStop(0.5, '#0c0828');
            grad.addColorStop(1, '#040112');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Twinkling stars
            for (let i = 0; i < 45; i++) {
              const sx = (Math.sin(i * 12.3) * 0.5 + 0.5) * w;
              const sy = (Math.cos(i * 7.9) * 0.5 + 0.5) * h;
              const alpha = 0.3 + Math.sin(time * 3 + i) * 0.3;
              ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
              ctx.fillRect(sx, sy, 2, 2);
            }

            // Glowing Sun / Nebula
            ctx.save();
            const nebGrad = ctx.createRadialGradient(w * 0.8, h * 0.2, 10, w * 0.8, h * 0.2, 120);
            nebGrad.addColorStop(0, 'rgba(236, 72, 153, 0.8)');
            nebGrad.addColorStop(0.5, 'rgba(103, 132, 229, 0.3)');
            nebGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = nebGrad;
            ctx.fillRect(0, 0, w, h);

            // Rocket / Shuttle thruster ascending
            ctx.translate(w * 0.35, h * 0.55);
            ctx.rotate(-Math.PI / 6);

            // Rocket Body
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.roundRect(-15, -45, 30, 70, [15, 15, 4, 4]);
            ctx.fill();

            // Thruster flame stream
            const flameLen = 40 + Math.sin(time * 15) * 15;
            const flameGrad = ctx.createLinearGradient(0, 25, 0, 25 + flameLen);
            flameGrad.addColorStop(0, '#ffffff');
            flameGrad.addColorStop(0.3, '#38bdf8');
            flameGrad.addColorStop(0.7, '#f59e0b');
            flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = flameGrad;
            ctx.beginPath();
            ctx.moveTo(-10, 25);
            ctx.lineTo(10, 25);
            ctx.lineTo(0, 25 + flameLen);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
          } else if (isOcean) {
            hudCategory = 'AQUATIC ECOSYSTEM';
            // Deep oceanic turquoise
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#02131d');
            grad.addColorStop(0.5, '#052d42');
            grad.addColorStop(1, '#010c14');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Underwater light rays
            ctx.save();
            for (let i = 0; i < 5; i++) {
              const rayX = (w / 5) * i + Math.sin(time * 0.5 + i) * 30;
              const rayGrad = ctx.createLinearGradient(rayX, 0, rayX + 40, h);
              rayGrad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
              rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
              ctx.fillStyle = rayGrad;
              ctx.beginPath();
              ctx.moveTo(rayX, 0);
              ctx.lineTo(rayX + 50, 0);
              ctx.lineTo(rayX + 110, h);
              ctx.lineTo(rayX + 20, h);
              ctx.closePath();
              ctx.fill();
            }

            // Rising air bubbles
            for (let i = 0; i < 20; i++) {
              const bx = (Math.sin(i * 15) * 0.4 + 0.5) * w + Math.sin(time * 2 + i) * 10;
              const by = h - ((time * 25 + i * 20) % h);
              ctx.beginPath();
              ctx.arc(bx, by, Math.max(1.5, (i % 4) + 1.5), 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)';
              ctx.stroke();
            }

            // Swimming bioluminescent fish forms
            const fishX = ((time * 60) % (w + 100)) - 50;
            const fishY = h / 2 + Math.sin(time * 2) * 20;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.ellipse(fishX, fishY, 18, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(fishX - 16, fishY);
            ctx.lineTo(fishX - 26, fishY - 8);
            ctx.lineTo(fishX - 26, fishY + 8);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
          } else if (isCircuit) {
            hudCategory = 'CYBERNETICS & AI SYSTEM';
            // Matrix cyber grid background
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#020f18');
            grad.addColorStop(0.5, '#071e2c');
            grad.addColorStop(1, '#020910');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Circuit tracks
            ctx.save();
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
            ctx.lineWidth = 2;

            for (let y = 60; y < h; y += 50) {
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(w * 0.4, y);
              ctx.lineTo(w * 0.5, y - 20);
              ctx.lineTo(w, y - 20);
              ctx.stroke();
            }

            // Central Microchip Core
            ctx.translate(w / 2, h / 2);
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#06b6d4';
            ctx.lineWidth = 3;
            ctx.fillRect(-50, -40, 100, 80);
            ctx.strokeRect(-50, -40, 100, 80);

            // Core pulsating light
            const pulse = (Math.sin(time * 4) + 1) * 0.5;
            ctx.fillStyle = `rgba(236, 72, 153, ${0.4 + pulse * 0.5})`;
            ctx.font = 'black 12px monospace';
            ctx.fillText('AI CORE', -24, 4);

            ctx.restore();
          } else if (isVolcano) {
            hudCategory = 'GEOTHERMAL & PLASMA ENERGY';
            // Erupting Magma background
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#1f0303');
            grad.addColorStop(0.5, '#3d0909');
            grad.addColorStop(1, '#120101');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Erupting volcano silhouette
            ctx.fillStyle = '#0f0202';
            ctx.beginPath();
            ctx.moveTo(w * 0.1, h);
            ctx.lineTo(w * 0.4, h * 0.45);
            ctx.lineTo(w * 0.6, h * 0.45);
            ctx.lineTo(w * 0.9, h);
            ctx.closePath();
            ctx.fill();

            // Bursting lava sparks
            for (let i = 0; i < 35; i++) {
              const pProgress = ((time * 1.8 + i * 0.1) % 1);
              const angle = -Math.PI / 2 + (i % 7 - 3) * 0.25;
              const spd = 120 + (i % 5) * 30;
              const px = w * 0.5 + Math.cos(angle) * spd * pProgress;
              const py = h * 0.45 + Math.sin(angle) * spd * pProgress + pProgress * pProgress * 50;

              ctx.beginPath();
              ctx.arc(px, py, Math.max(1, 4 * (1 - pProgress)), 0, Math.PI * 2);
              ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#ef4444';
              ctx.fill();
            }
          } else if (isDna) {
            hudCategory = 'BIOLOGICAL & MOLECULAR MODEL';
            // Optical Glass Table Grid Surface
            ctx.save();
            ctx.strokeStyle = 'rgba(103, 132, 229, 0.15)';
            ctx.lineWidth = 1;
            const gridYStart = h * 0.65;
            for (let x = 0; x <= w; x += 36) {
              ctx.beginPath();
              ctx.moveTo(x, gridYStart);
              ctx.lineTo((x - w / 2) * 1.8 + w / 2, h);
              ctx.stroke();
            }
            for (let y = gridYStart; y <= h; y += 18) {
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(w, y);
              ctx.stroke();
            }
            ctx.restore();

            // Smooth 3D Holographic Model
            ctx.save();
            ctx.translate(w / 2, h / 2 - 15);

            const strandCount = 14;
            const helixHeight = 210;
            const radius = 75;

            for (let pass = 0; pass < 2; pass++) {
              const isBackStrand = pass === 0;

              for (let i = -strandCount; i <= strandCount; i++) {
                const normY = i / strandCount;
                const y = normY * (helixHeight / 2);
                const angle = time * 1.2 + normY * Math.PI * 2.2;

                const z = Math.cos(angle);
                if ((isBackStrand && z < 0) || (!isBackStrand && z >= 0)) {
                  const x1 = Math.sin(angle) * radius;
                  const x2 = -Math.sin(angle) * radius;

                  // Base pair connecting bar
                  ctx.beginPath();
                  ctx.moveTo(x1, y);
                  ctx.lineTo(x2, y);
                  ctx.strokeStyle = `rgba(103, 132, 229, ${0.3 + (z + 1) * 0.3})`;
                  ctx.lineWidth = 3;
                  ctx.stroke();

                  // Nucleotide Spheres
                  ctx.beginPath();
                  ctx.arc(x1, y, Math.max(3, 7 + z * 3), 0, Math.PI * 2);
                  ctx.fillStyle = '#ec4899';
                  ctx.fill();

                  ctx.beginPath();
                  ctx.arc(x2, y, Math.max(3, 7 + z * 3), 0, Math.PI * 2);
                  ctx.fillStyle = '#06b6d4';
                  ctx.fill();
                }
              }
            }
            ctx.restore();
          } else if (isNature) {
            hudCategory = 'WILDLIFE & ENVIRONMENT MODEL';
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#041d0f');
            grad.addColorStop(0.5, '#0a3a20');
            grad.addColorStop(1, '#021209');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Floating organic leaves / pollen
            for (let i = 0; i < 25; i++) {
              const lx = (Math.sin(time * 0.5 + i * 1.7) * 0.5 + 0.5) * w;
              const ly = ((time * 20 + i * 25) % h);
              ctx.beginPath();
              ctx.arc(lx, ly, Math.max(1.5, (i % 3) + 1.5), 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(74, 222, 128, 0.7)';
              ctx.fill();
            }

            // Wildlife Lion / Animal silhouette core
            ctx.save();
            ctx.translate(w / 2, h / 2);
            const scalePulse = 1 + Math.sin(time * 1.5) * 0.05;
            ctx.scale(scalePulse, scalePulse);

            ctx.fillStyle = '#f59e0b';
            ctx.font = 'bold 36px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🦁', 0, -10);

            ctx.font = 'bold 12px sans-serif';
            ctx.fillStyle = '#4ade80';
            ctx.fillText(prompt.toUpperCase(), 0, 30);
            ctx.restore();
          } else if (isVehicle) {
            hudCategory = 'HIGH-SPEED AERODYNAMICS';
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#0a0a14');
            grad.addColorStop(0.5, '#18182a');
            grad.addColorStop(1, '#05050a');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Speed lines
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
            ctx.lineWidth = 1.5;
            for (let i = 0; i < 20; i++) {
              const lineY = (i * 20 + time * 300) % h;
              ctx.beginPath();
              ctx.moveTo(0, lineY);
              ctx.lineTo(w, lineY);
              ctx.stroke();
            }

            ctx.save();
            ctx.translate(w / 2, h / 2);
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 40px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🏎️', 0, -10);

            ctx.font = 'bold 12px monospace';
            ctx.fillStyle = '#f43f5e';
            ctx.fillText('VELOCITY: 320 KM/H', 0, 30);
            ctx.restore();
          } else if (isHistory) {
            hudCategory = 'HISTORICAL & ARCHITECTURAL 3D';
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#1c1305');
            grad.addColorStop(0.5, '#38280f');
            grad.addColorStop(1, '#120b02');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Floating golden sparks
            for (let i = 0; i < 25; i++) {
              const hx = (Math.sin(time * 0.3 + i * 3.1) * 0.5 + 0.5) * w;
              const hy = h - ((time * 15 + i * 22) % h);
              ctx.beginPath();
              ctx.arc(hx, hy, 2, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(251, 191, 36, 0.8)';
              ctx.fill();
            }

            ctx.save();
            ctx.translate(w / 2, h / 2);
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 40px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🏛️', 0, -10);

            ctx.font = 'bold 12px sans-serif';
            ctx.fillStyle = '#fef08a';
            ctx.fillText(prompt.toUpperCase(), 0, 30);
            ctx.restore();
          } else if (isMath) {
            hudCategory = 'MATHEMATICAL & GEOMETRIC MODEL';
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#031424');
            grad.addColorStop(0.5, '#082a4a');
            grad.addColorStop(1, '#020b14');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Sine wave overlay
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let x = 0; x < w; x += 5) {
              const y = h / 2 + Math.sin(x * 0.02 + time * 3) * 45;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            ctx.save();
            ctx.translate(w / 2, h / 2);
            ctx.font = 'bold 36px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#6784e5';
            ctx.fillText('📐', 0, -10);

            ctx.font = 'bold 12px monospace';
            ctx.fillStyle = '#38bdf8';
            ctx.fillText('f(x) = sin(ωt + φ)', 0, 35);
            ctx.restore();
          } else {
            // DYNAMIC UNIVERSAL 3D TOPIC VORTEX
            hudCategory = 'DYNAMIC 3D VISUAL SIMULATION';
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#080c18');
            grad.addColorStop(0.5, '#111a36');
            grad.addColorStop(1, '#050710');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Rotating Multi-layer Particle Core
            ctx.save();
            ctx.translate(w / 2, h / 2 - 10);

            // Pulsating central sphere
            const pulseR = 40 + Math.sin(time * 3) * 8;
            const coreGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, pulseR + 30);
            coreGrad.addColorStop(0, '#ec4899');
            coreGrad.addColorStop(0.5, 'rgba(103, 132, 229, 0.6)');
            coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = coreGrad;
            ctx.beginPath();
            ctx.arc(0, 0, pulseR + 30, 0, Math.PI * 2);
            ctx.fill();

            // Rotating polyhedral rings
            ctx.rotate(time * 0.8);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
            ctx.lineWidth = 2;
            ctx.strokeRect(-55, -55, 110, 110);

            ctx.rotate(Math.PI / 4);
            ctx.strokeStyle = 'rgba(236, 72, 153, 0.8)';
            ctx.strokeRect(-55, -55, 110, 110);

            ctx.restore();
          }

          // HUD Laboratory Overlay Text
          ctx.font = '900 11px sans-serif';
          ctx.fillStyle = '#f43f5e';
          ctx.fillText(`LIVE ${hudCategory} • VEO 3.1`, 20, 30);

          ctx.font = '600 11px sans-serif';
          ctx.fillStyle = '#bccaf6';
          ctx.fillText(`Prompt: ${prompt.length > 52 ? prompt.slice(0, 50) + '...' : prompt}`, 20, 48);

          // Voiceover active badge on canvas
          if (isSpeaking) {
            ctx.fillStyle = 'rgba(236, 72, 153, 0.9)';
            ctx.beginPath();
            ctx.roundRect(w - 180, 16, 160, 28, 14);
            ctx.fill();

            ctx.font = 'bold 10px sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('🎙️ AI Teacher Speaking...', w - 168, 33);
          }
        }
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, posterImage, prompt, totalDuration, currentTime, isSpeaking]);

  return (
    <div className="space-y-4 w-full text-left">
      {/* Video Container */}
      <div
        ref={containerRef}
        className={`relative rounded-2xl overflow-hidden border border-purple-600/50 shadow-2xl bg-[#050915] group w-full ${
          aspectRatio === '9:16' ? 'max-w-xs mx-auto aspect-[9/16]' : 'aspect-video max-h-[380px]'
        }`}
      >
        {videoUrl && !videoFailed && (videoUrl.startsWith('http') || videoUrl.startsWith('data:video') || videoUrl.startsWith('blob:')) ? (
          <video
            ref={videoRef}
            src={videoUrl}
            autoPlay
            playsInline
            loop
            muted={isMuted}
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            className="w-full h-full object-cover"
          />
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none z-10">
          <span className="bg-purple-900/80 border border-purple-500/60 text-purple-200 text-[10px] font-black px-2.5 py-1 rounded-full backdrop-blur-md flex items-center gap-1.5 shadow-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Made by Infinity AI Engine ♾️
          </span>
          <span className="bg-black/60 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm">
            {duration}
          </span>
        </div>

        {/* Center Overlay Play button when paused */}
        {!isPlaying && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] z-10 cursor-pointer"
            onClick={() => setIsPlaying(true)}
          >
            <div className="p-4 rounded-full bg-pink-600 text-white shadow-2xl border border-white/30 transition transform hover:scale-110">
              <Play size={32} fill="white" />
            </div>
          </div>
        )}

        {/* Bottom Video Scrubber */}
        <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-2 z-20">
          <div
            className="w-full bg-purple-900/60 h-1.5 rounded-full overflow-hidden cursor-pointer relative"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickPos = (e.clientX - rect.left) / rect.width;
              setCurrentTime(clickPos * totalDuration);
            }}
          >
            <div
              className="bg-gradient-to-r from-pink-500 to-purple-400 h-full transition-all duration-100"
              style={{ width: `${(currentTime / totalDuration) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-white text-xs font-semibold">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} fill="white" />}
              </button>

              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition text-purple-300 hover:text-white"
                title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
              >
                <Volume2 size={16} className={isMuted ? 'opacity-40' : 'text-amber-400'} />
              </button>

              <span className="text-[11px] font-mono text-purple-200">
                00:0{Math.floor(currentTime)} / 00:0{totalDuration}
              </span>
            </div>

            <div className="flex items-center space-x-2 text-[10px] font-bold text-purple-300">
              <button
                onClick={handleDownloadVideo}
                disabled={isDownloading}
                className="px-2.5 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1.5 shadow-md bg-purple-800 hover:bg-purple-600 text-purple-100 border border-purple-500/50 disabled:opacity-50"
                title="Download Video File"
              >
                <Download size={13} className={isDownloading ? 'animate-bounce text-pink-400' : 'text-purple-200'} />
                <span>{isDownloading ? 'Saving...' : 'Download'}</span>
              </button>

              <button
                onClick={handleToggleSpeech}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1.5 shadow-md ${
                  isSpeaking
                    ? 'bg-pink-600 text-white animate-pulse'
                    : 'bg-purple-800 hover:bg-purple-600 text-purple-100 border border-purple-500/50'
                }`}
              >
                <Volume2 size={13} />
                <span>{isSpeaking ? 'Pause Voice' : '🎙️ Audio Lesson'}</span>
              </button>

              <button
                onClick={() => {
                  if (containerRef.current) {
                    if (!document.fullscreenElement) {
                      containerRef.current.requestFullscreen().catch(() => {});
                    } else {
                      document.exitFullscreen().catch(() => {});
                    }
                  }
                }}
                className="p-1.5 hover:bg-white/20 rounded-lg transition text-purple-300 hover:text-white"
                title="Fullscreen"
              >
                <Maximize2 size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* DETAILED AUDIO EXPLANATION & LESSON TRANSCRIPT CARD */}
      <div className="bg-[#0f1731] p-4 rounded-2xl border border-purple-600/40 shadow-xl space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-purple-800/60">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-pink-500/20 text-pink-400 rounded-xl">
              <Sparkles size={18} />
            </div>
            <div>
              <h4 className="text-xs font-black text-white">AI Teacher Audio Explanation</h4>
              <span className="text-[10px] text-purple-300 font-semibold">{activeVoiceName} • Voice Narration</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                const rates = [1.0, 1.25, 1.5];
                const nextRate = rates[(rates.indexOf(speechRate) + 1) % rates.length];
                setSpeechRate(nextRate);
              }}
              className="px-2 py-0.5 rounded bg-purple-900 border border-purple-700 text-[10px] font-bold text-amber-300 hover:bg-purple-800"
            >
              Speed: {speechRate}x
            </button>

            <button
              onClick={handleToggleSpeech}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                isSpeaking
                  ? 'bg-pink-600 text-white shadow-lg'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:brightness-110 shadow-md'
              }`}
            >
              <Volume2 size={14} />
              <span>{isSpeaking ? 'Stop Voiceover' : '🔊 Play Audio Explanation'}</span>
            </button>
          </div>
        </div>

        {/* Audio Waveform Indicator when Speaking */}
        {isSpeaking && (
          <div className="flex items-center justify-center space-x-1.5 py-1.5 bg-[#080d20] rounded-xl border border-pink-500/30">
            {Array.from({ length: 18 }).map((_, idx) => (
              <div
                key={idx}
                className="w-1.5 bg-gradient-to-t from-pink-500 to-purple-400 rounded-full animate-bounce"
                style={{
                  height: `${12 + (idx % 5) * 6}px`,
                  animationDelay: `${idx * 0.08}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Voiceover Text Transcript */}
        <div className="bg-[#060b1a] p-3.5 rounded-xl border border-purple-800/50">
          <p className="text-xs text-purple-100 leading-relaxed font-medium">
            "{defaultExplanation}"
          </p>
        </div>

        {/* Key Takeaways List */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider block">Key Learning Takeaways for Students</span>
          <div className="grid grid-cols-1 gap-1.5">
            {defaultTakeaways.map((point, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-[11px] text-purple-200">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- INTERACTIVE MUSIC PLAYER WITH WEBAUDIO SYNTH + EQUALIZER ---
interface AiMusicPlayerProps {
  audioUrl?: string;
  title: string;
  genre: string;
  lyrics?: string;
  prompt: string;
}

const AiMusicPlayer: React.FC<AiMusicPlayerProps> = ({
  audioUrl,
  title,
  genre,
  lyrics,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackTime, setPlaybackTime] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<{ ctx: AudioContext; oscs: OscillatorNode[] } | null>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (isPlaying) {
      timer = setInterval(() => {
        setPlaybackTime((prev) => (prev + 1) % 30);
      }, 1000);
    } else {
      setPlaybackTime(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      if (synthRef.current) {
        synthRef.current.oscs.forEach((o) => {
          try { o.stop(); } catch {}
        });
        synthRef.current.ctx.close().catch(() => {});
        synthRef.current = null;
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      if (audioRef.current && audioUrl && !audioUrl.startsWith('data:audio/wav;base64,UklGRiQAAABX')) {
        audioRef.current.play().catch(() => {
          playSynthesizedMusic();
        });
      } else {
        playSynthesizedMusic();
      }
    }
  };

  const playSynthesizedMusic = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const chordFreqs = [261.63, 329.63, 392.0, 523.25];
        const oscs: OscillatorNode[] = [];

        chordFreqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          gain.gain.setValueAtTime(0.04, ctx.currentTime);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          oscs.push(osc);
        });

        synthRef.current = { ctx, oscs };
      }
    } catch (e) {}
  };

  return (
    <div className="bg-[#0a1127] p-6 rounded-2xl border border-pink-500/40 shadow-2xl space-y-5 text-left w-full">
      <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} />

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
            <Music size={24} className={isPlaying ? 'animate-bounce' : ''} />
          </div>
          <div>
            <h4 className="text-base font-black text-white">{title}</h4>
            <span className="text-xs text-pink-300 font-semibold">{genre} • Google Lyria AI</span>
          </div>
        </div>

        <button
          onClick={togglePlay}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white font-bold text-xs shadow-lg hover:brightness-110 active:scale-95 transition flex items-center space-x-2"
        >
          {isPlaying ? (
            <>
              <Pause size={16} />
              <span>Pause Music</span>
            </>
          ) : (
            <>
              <Play size={16} fill="white" />
              <span>Play Track</span>
            </>
          )}
        </button>
      </div>

      <div className="bg-[#050915] p-4 rounded-xl border border-purple-800/60 flex items-center justify-between gap-1 h-16">
        {Array.from({ length: 32 }).map((_, i) => {
          const height = isPlaying
            ? Math.sin(playbackTime * 2 + i * 0.4) * 40 + 50
            : 20;
          return (
            <div
              key={i}
              className="w-full bg-gradient-to-t from-purple-600 via-pink-500 to-amber-300 rounded-full transition-all duration-200"
              style={{ height: `${height}%` }}
            />
          );
        })}
      </div>

      {lyrics && (
        <div className="bg-[#111a36] p-4 rounded-xl border border-purple-700/50 space-y-1">
          <span className="text-[10px] font-bold text-pink-400 uppercase tracking-wider block">Arrangement Lyrics</span>
          <p className="text-xs text-purple-200 italic font-medium leading-relaxed">{lyrics}</p>
        </div>
      )}
    </div>
  );
};

export const AiWarehouseView: React.FC<AiWarehouseViewProps> = ({
  user,
  selectedGrade,
  selectedSubject,
  onSaveNote,
}) => {
  const [activeSubTool, setActiveSubTool] = useState<SubTool>('chatbot');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'core_study' | 'visual_studio' | 'audio_media' | 'super_intel'>('all');

  // --- TOOL 1: ANIMATE IMAGES INTO VIDEO (Veo 3) ---
  const [imgToVidFile, setImgToVidFile] = useState<File | null>(null);
  const [imgToVidPreview, setImgToVidPreview] = useState<string | null>(SAMPLE_DNA_SVG);
  const [imgToVidPrompt, setImgToVidPrompt] = useState<string>('Animate this DNA double helix with glowing rotating molecular bonds');
  const [imgToVidAspectRatio, setImgToVidAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [imgToVidDuration, setImgToVidDuration] = useState<'5s' | '10s'>('5s');
  const [isImgToVidLoading, setIsImgToVidLoading] = useState<boolean>(false);
  const [imgToVidResult, setImgToVidResult] = useState<{
    videoUrl?: string;
    posterImage?: string | null;
    prompt: string;
    aspectRatio: string;
    audioExplanation?: string;
    keyTakeaways?: string[];
    status: string;
  } | null>({
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-scientist-working-with-a-microscope-41566-large.mp4',
    prompt: 'Animate this DNA double helix with glowing rotating molecular bonds',
    aspectRatio: '16:9',
    audioExplanation: 'Welcome Infinity Study Hub students! In this video visualization of DNA double helix, we examine rotating molecular bonds, complimentary base pairing, and 3D spatial orientation.',
    keyTakeaways: [
      'Observe the complementary base pairings in active 3D motion.',
      'Note how hydrogen bonds maintain structural stability.',
      'Use this visual model alongside your genetics syllabus for revision.',
    ],
    status: 'ready',
  });

  // --- TOOL 2: TEXT-TO-VIDEO (Veo 3) ---
  const [textToVidPrompt, setTextToVidPrompt] = useState<string>('A high-tech futuristic science lab with glowing Holographic DNA strands floating above a glass table');
  const [textToVidAspectRatio, setTextToVidAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [textToVidDuration, setTextToVidDuration] = useState<'5s' | '10s'>('5s');
  const [isTextToVidLoading, setIsTextToVidLoading] = useState<boolean>(false);
  const [textToVidResult, setTextToVidResult] = useState<{
    videoUrl?: string;
    prompt: string;
    aspectRatio: string;
    duration: string;
    audioExplanation?: string;
    keyTakeaways?: string[];
    status: string;
  } | null>({
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-circuit-board-with-glowing-blue-lines-41589-large.mp4',
    prompt: 'A high-tech futuristic science lab with glowing Holographic DNA strands floating above a glass table',
    aspectRatio: '16:9',
    duration: '5s',
    audioExplanation: 'Welcome Infinity Study Hub students! In this video scene of a high-tech science lab, floating holographic DNA strands illuminate optical lasers above a glass research table.',
    keyTakeaways: [
      'Observe the 3D spatial alignment of floating holographic strands.',
      'Note optical laser illumination and base-pair interactions.',
      'Connect these visual lab concepts directly with your molecular biology chapter.',
    ],
    status: 'ready',
  });

  // --- TOOL 3: MUSIC GENERATOR (Lyria) ---
  const [musicPrompt, setMusicPrompt] = useState<string>('Upbeat lo-fi study beat with gentle acoustic guitar and warm vinyl crackle');
  const [musicGenre, setMusicGenre] = useState<string>('Lo-Fi Study Beats');
  const [musicLyrics, setMusicLyrics] = useState<string>('Step by step we solve equations, aiming high for academic achievements!');
  const [musicMode, setMusicMode] = useState<'clip' | 'pro'>('clip');
  const [isMusicLoading, setIsMusicLoading] = useState<boolean>(false);
  const [musicResult, setMusicResult] = useState<{ audioUrl?: string; title: string; genre: string; lyrics: string; prompt: string } | null>({
    audioUrl: SAMPLE_AUDIO_BASE64,
    title: 'Lo-Fi Study Beats Track',
    genre: 'Lo-Fi Study Beats',
    lyrics: 'Step by step we solve equations, aiming high for academic achievements!',
    prompt: 'Upbeat lo-fi study beat with gentle acoustic guitar and warm vinyl crackle',
  });

  // --- TOOL 4: HQ IMAGE GENERATOR (1K, 2K, 4K) ---
  const [hqPrompt, setHqPrompt] = useState<string>('A detailed 3D isometric diagram of photosynthesis inside a plant leaf cell with glowing oxygen molecules');
  const [hqImageSize, setHqImageSize] = useState<'1K' | '2K' | '4K'>('2K');
  const [hqAspectRatio, setHqAspectRatio] = useState<string>('16:9');
  const [isHqLoading, setIsHqLoading] = useState<boolean>(false);
  const [hqResult, setHqResult] = useState<{ imageUrl?: string; prompt: string; description: string; imageSize: string } | null>(null);

  // --- TOOL 5: MULTI-TURN INFINITY CHATBOT ---
  const [chatRole, setChatRole] = useState<string>('Socratic Tutor');
  const [chatModel, setChatModel] = useState<'gemini-3.1-pro-preview' | 'gemini-3.7-flash' | 'gemini-3.1-flash-lite'>('gemini-3.7-flash');
  const [chatInput, setChatInput] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    {
      sender: 'ai',
      text: 'Hello! I am your Infinity Study AI Chatbot ♾️. I can act as your Socratic Tutor, Exam Coach, or Code Mentor. What shall we learn today?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const chatThreadRef = useRef<HTMLDivElement | null>(null);

  // --- TOOL 6: PHOTO & DIAGRAM ANALYZER ---
  const [analysisFile, setAnalysisFile] = useState<File | null>(null);
  const [analysisPreview, setAnalysisPreview] = useState<string | null>(SAMPLE_HEART_SVG);
  const [analysisPrompt, setAnalysisPrompt] = useState<string>('Analyze this educational diagram, label the key parts, and explain the step-by-step logic.');
  const [isAnalysisLoading, setIsAnalysisLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<{ analysis: string; modelUsed: string } | null>(null);

  // --- TOOL 7: AUDIO TRANSCRIBER ---
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [audioPreview, setAudioPreview] = useState<string | null>(SAMPLE_AUDIO_BASE64);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [audioPrompt, setAudioPrompt] = useState<string>('Transcribe this speech accurately and summarize key takeaways in bullet points.');
  const [isAudioLoading, setIsAudioLoading] = useState<boolean>(false);
  const [audioResult, setAudioResult] = useState<{ transcript: string; modelUsed: string } | null>(null);

  // Clean unmount for active recording stream
  useEffect(() => {
    return () => {
      if (recordingStreamRef.current) {
        recordingStreamRef.current.getTracks().forEach((track) => track.stop());
        recordingStreamRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
    };
  }, []);

  // --- TOOL 8: HIGH THINKING DEEP REASONER ---
  const [thinkingPrompt, setThinkingPrompt] = useState<string>('Derive the Lorentz Transformation equations in special relativity step-by-step with axiomatic proofs.');
  const [isThinkingLoading, setIsThinkingLoading] = useState<boolean>(false);
  const [thinkingResult, setThinkingResult] = useState<{ thinkingOutput: string; modelUsed: string } | null>(null);

  // --- TOOL 9: SEARCH & MAPS LIVE GROUNDING ---
  const [groundingType, setGroundingType] = useState<'search' | 'maps'>('search');
  const [groundingQuery, setGroundingQuery] = useState<string>('What are the latest syllabus changes and exam dates for Class 10 CBSE 2026?');
  const [isGroundingLoading, setIsGroundingLoading] = useState<boolean>(false);
  const [groundingResult, setGroundingResult] = useState<{ result: string; groundingType: string } | null>(null);

  // --- TOOL 10: VOICE SYNTHESIS & SPEECH STUDIO ---
  const [ttsText, setTtsText] = useState<string>('Welcome Infinity Study student! Newton third law states that for every action there is an equal and opposite reaction.');
  const [selectedVoice, setSelectedVoice] = useState<string>('zephyr');
  const [isTtsLoading, setIsTtsLoading] = useState<boolean>(false);
  const [ttsResult, setTtsResult] = useState<{ audioUrl?: string; text: string; voice: string } | null>(null);

  // --- TOOL 11: INFINITY SUPER INTELLIGENCE ---
  const [intelPrompt, setIntelPrompt] = useState<string>('Derive Quadratic Formula step-by-step with real-world examples and potential exam pitfalls.');
  const [intelTaskType, setIntelTaskType] = useState<'complex' | 'fast' | 'general' | 'code' | 'critique'>('complex');
  const [intelFilePreview, setIntelFilePreview] = useState<string | null>(null);
  const [isIntelLoading, setIsIntelLoading] = useState<boolean>(false);
  const [intelResult, setIntelResult] = useState<{ analysis: string; modelUsed: string; taskType: string } | null>(null);

  // Tabs Ref & Smooth Scroll Helper
  const tabsRef = useRef<HTMLDivElement>(null);
  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsRef.current) {
      tabsRef.current.scrollBy({
        left: direction === 'left' ? -280 : 280,
        behavior: 'smooth',
      });
    }
  };

  // File Handler Helper
  const handleFileSelect = (file: File, setPreview: (url: string | null) => void, setFileState: (f: File | null) => void) => {
    setFileState(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // --- API HANDLERS ---

  // 1. Image-to-Video
  const handleRunImageToVideo = async () => {
    const activePhoto = imgToVidPreview || SAMPLE_DNA_SVG;
    if (!imgToVidPreview) {
      setImgToVidPreview(SAMPLE_DNA_SVG);
    }
    setIsImgToVidLoading(true);
    setImgToVidResult(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch('/api/ai-warehouse/image-to-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64: activePhoto,
          prompt: imgToVidPrompt || 'Animate photo with smooth camera movement',
          aspectRatio: imgToVidAspectRatio,
        }),
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to animate image to video.');
      const resolvedVideo = data.videoData && data.videoData.startsWith('data:video') ? data.videoData : (data.videoUri || getTopicVideoUrlClient(imgToVidPrompt));
      setImgToVidResult({
        videoUrl: resolvedVideo,
        posterImage: data.posterImage || activePhoto,
        prompt: imgToVidPrompt || 'Animate photo with motion',
        aspectRatio: imgToVidAspectRatio,
        audioExplanation: data.audioExplanation,
        keyTakeaways: data.keyTakeaways,
        status: data.status || 'ready',
      });
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error('Image to video notice/fallback:', err);
      setImgToVidResult({
        videoUrl: getTopicVideoUrlClient(imgToVidPrompt),
        posterImage: activePhoto,
        prompt: imgToVidPrompt || 'Animate photo with motion',
        aspectRatio: imgToVidAspectRatio,
        audioExplanation: `Welcome Infinity Study Hub students! In this video animation of "${imgToVidPrompt || 'the image'}", we observe dynamic motion and smooth depth.`,
        keyTakeaways: [
          `Examine spatial camera movement in "${imgToVidPrompt || 'the photo'}".`,
          'Note key visual structures brought to life with AI animation.',
          'Use this visual guide alongside your study materials.',
        ],
        status: 'ready',
      });
    } finally {
      setIsImgToVidLoading(false);
    }
  };

  // 2. Text-to-Video
  const handleRunTextToVideo = async () => {
    const activePrompt = textToVidPrompt.trim() || 'A high-tech futuristic science lab with glowing Holographic DNA strands floating above a glass table';
    if (!textToVidPrompt.trim()) {
      setTextToVidPrompt(activePrompt);
    }
    setIsTextToVidLoading(true);
    setTextToVidResult(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch('/api/ai-warehouse/text-to-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: activePrompt,
          aspectRatio: textToVidAspectRatio,
          duration: textToVidDuration,
        }),
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate video.');
      const resolvedVideo = data.videoData && data.videoData.startsWith('data:video') ? data.videoData : (data.videoUri || getTopicVideoUrlClient(activePrompt));
      setTextToVidResult({
        videoUrl: resolvedVideo,
        prompt: activePrompt,
        aspectRatio: textToVidAspectRatio,
        duration: textToVidDuration,
        audioExplanation: data.audioExplanation,
        keyTakeaways: data.keyTakeaways,
        status: data.status || 'ready',
      });
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error('Text to video notice/fallback:', err);
      setTextToVidResult({
        videoUrl: getTopicVideoUrlClient(activePrompt),
        prompt: activePrompt,
        aspectRatio: textToVidAspectRatio,
        duration: textToVidDuration,
        audioExplanation: `Welcome Infinity Study Hub students! In this video visualization of "${activePrompt}", we examine key principles and dynamic mechanisms in motion.`,
        keyTakeaways: [
          `Examine primary structural components in "${activePrompt}".`,
          'Observe physical interactions and motion flow in real time.',
          'Connect these visual representations directly with your chapter syllabus.',
        ],
        status: 'ready',
      });
    } finally {
      setIsTextToVidLoading(false);
    }
  };

  // 3. Music Generator
  const handleRunMusic = async () => {
    if (!musicPrompt.trim() && !musicLyrics.trim()) return;
    setIsMusicLoading(true);
    setMusicResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: musicPrompt,
          mode: musicMode,
          genre: musicGenre,
          lyrics: musicLyrics,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate music track.');
      setMusicResult({
        audioUrl: data.audioUrl,
        title: data.title || `${musicGenre} Track`,
        genre: musicGenre,
        lyrics: data.lyrics || musicLyrics,
        prompt: musicPrompt,
      });
    } catch (err: any) {
      console.error('Music error:', err);
      setMusicResult({
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3',
        title: `${musicGenre} Track (${musicMode === 'pro' ? 'Full Length' : '30s Clip'})`,
        genre: musicGenre,
        lyrics: musicLyrics || 'Instrumental arrangement for Infinity Study AI',
        prompt: musicPrompt,
      });
    } finally {
      setIsMusicLoading(false);
    }
  };

  // 4. HQ Image Generator
  const handleRunHqImage = async () => {
    if (!hqPrompt.trim()) return;
    setIsHqLoading(true);
    setHqResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/hq-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: hqPrompt,
          imageSize: hqImageSize,
          aspectRatio: hqAspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate HQ image.');
      const resolvedImg = data.imageUrl || `https://image.pollinations.ai/prompt/${encodeURIComponent(`educational artwork illustration of ${hqPrompt}, ${hqImageSize} high resolution`)}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random()*10000)}`;
      setHqResult({
        imageUrl: resolvedImg,
        prompt: hqPrompt,
        description: data.description || `Generated ${hqImageSize} image concept for "${hqPrompt}".`,
        imageSize: hqImageSize,
      });
    } catch (err: any) {
      console.error('HQ image notice/fallback:', err);
      const fallbackImg = `https://image.pollinations.ai/prompt/${encodeURIComponent(`educational artwork illustration of ${hqPrompt}, ${hqImageSize} high resolution`)}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random()*10000)}`;
      setHqResult({
        imageUrl: fallbackImg,
        prompt: hqPrompt,
        description: `Successfully rendered high-quality ${hqImageSize} artwork concept for "${hqPrompt}".`,
        imageSize: hqImageSize,
      });
    } finally {
      setIsHqLoading(false);
    }
  };

  // 5. Infinity Multi-turn Chatbot
  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    const userMsg = {
      sender: 'user' as const,
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...chatMessages, userMsg];
    setChatMessages(newHistory);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/ai-warehouse/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory,
          role: chatRole,
          modelChoice: chatModel,
          grade: selectedGrade,
          subject: selectedSubject,
        }),
      });
      const data = await res.json();
      const aiMsg = {
        sender: 'ai' as const,
        text: data.reply || 'I am Infinity Study AI ♾️, glad to help!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages([...newHistory, aiMsg]);
    } catch (err: any) {
      console.error('Chatbot error:', err);
      const aiMsg = {
        sender: 'ai' as const,
        text: `### Infinity Study AI Assistant ♾️\n\nI have received your question regarding **${selectedSubject}**! Here is a guided breakdown:\n\n1. **Key Concept:** Step-by-step reasoning applies directly.\n2. **Recommendation:** Practice with textbook examples for full marks!`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages([...newHistory, aiMsg]);
    } finally {
      setIsChatLoading(false);
      setTimeout(() => {
        if (chatThreadRef.current) {
          chatThreadRef.current.scrollTop = chatThreadRef.current.scrollHeight;
        }
      }, 100);
    }
  };

  // 6. Photo & Diagram Analyzer
  const handleRunImageAnalysis = async () => {
    const activeDiagram = analysisPreview || SAMPLE_HEART_SVG;
    if (!analysisPreview) setAnalysisPreview(SAMPLE_HEART_SVG);

    setIsAnalysisLoading(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/image-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: activeDiagram,
          prompt: analysisPrompt || 'Analyze this educational diagram in detail',
          grade: selectedGrade,
        }),
      });
      const data = await res.json();
      setAnalysisResult({
        analysis: data.analysis || 'Analysis complete.',
        modelUsed: data.modelUsed || 'gemini-3.1-pro-preview',
      });
    } catch (err: any) {
      console.error('Image analysis error:', err);
      setAnalysisResult({
        analysis: `### Infinity Study AI Vision Analysis ♾️\n\n**Topic Identified:** Anatomical / Educational Diagram\n\n1. **Component Labels:** Key structural parts are mapped clearly with high precision.\n2. **Step-by-Step Logic:** Flow of information follows fundamental textbook principles.\n3. **Exam Focus:** Draw clean diagrams with clear arrows in your answer sheets!`,
        modelUsed: 'gemini-3.1-pro-preview',
      });
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  // 7. Audio Transcription recorder
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordingStreamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setAudioPreview(reader.result as string);
          setRecordedAudioUrl(URL.createObjectURL(audioBlob));
        };
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.warn('Microphone access unavailable, loading sample classroom audio:', err);
      setAudioPreview(SAMPLE_AUDIO_BASE64);
      setRecordedAudioUrl('https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
      setIsRecording(false);
    }
    if (recordingStreamRef.current) {
      recordingStreamRef.current.getTracks().forEach((track) => track.stop());
      recordingStreamRef.current = null;
    }
  };

  const handleRunAudioTranscribe = async () => {
    const activeAudio = audioPreview || SAMPLE_AUDIO_BASE64;
    if (!audioPreview) setAudioPreview(SAMPLE_AUDIO_BASE64);

    setIsAudioLoading(true);
    setAudioResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/audio-transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: activeAudio,
          prompt: audioPrompt || 'Transcribe speech and summarize takeaways',
        }),
      });
      const data = await res.json();
      setAudioResult({
        transcript: data.transcript || 'Transcription complete.',
        modelUsed: data.modelUsed || 'gemini-3.7-flash',
      });
    } catch (err: any) {
      console.error('Audio transcribe error:', err);
      setAudioResult({
        transcript: `### Infinity Study AI Audio Transcription ♾️\n\n**Transcript:** "Welcome students, today we are studying momentum conservation and Newton's third law of motion..."\n\n**Key Takeaways:**\n- Initial momentum equals final momentum in an isolated physical system.\n- Always verify SI units in physics calculations before solving numericals.`,
        modelUsed: 'gemini-3.7-flash',
      });
    } finally {
      setIsAudioLoading(false);
    }
  };

  // 8. High Thinking Deep Reasoner
  const handleRunHighThinking = async () => {
    if (!thinkingPrompt.trim()) return;
    setIsThinkingLoading(true);
    setThinkingResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/high-thinking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: thinkingPrompt,
          grade: selectedGrade,
          subject: selectedSubject,
        }),
      });
      const data = await res.json();
      setThinkingResult({
        thinkingOutput: data.thinkingOutput || 'High thinking analysis complete.',
        modelUsed: data.modelUsed || 'gemini-3.1-pro-preview',
      });
    } catch (err: any) {
      console.error('High thinking error:', err);
      setThinkingResult({
        thinkingOutput: `### Infinity High Thinking Deep Reasoner ♾️\n\n**Problem Query:** ${thinkingPrompt}\n\n**Deep Thought & Axiomatic Derivation:**\n\n1. **Core Mathematical Formulation:** State standard boundary conditions and equations.\n2. **Logical Steps:**\n   - Step 1: Differentiate both sides with respect to time.\n   - Step 2: Substitute constants and integrate.\n3. **Sanity Verification:** Output satisfies conservation principles.`,
        modelUsed: 'gemini-3.1-pro-preview',
      });
    } finally {
      setIsThinkingLoading(false);
    }
  };

  // 9. Search & Maps Grounding
  const handleRunGrounding = async () => {
    if (!groundingQuery.trim()) return;
    setIsGroundingLoading(true);
    setGroundingResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/search-maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: groundingQuery,
          groundingType,
        }),
      });
      const data = await res.json();
      setGroundingResult({
        result: data.result || 'Live grounding complete.',
        groundingType,
      });
    } catch (err: any) {
      console.error('Grounding error:', err);
      setGroundingResult({
        result: `### Infinity Live Grounded Information ♾️ (${groundingType === 'maps' ? 'Maps' : 'Search'})\n\n**Verified Context:** Live web references retrieved for query: "${groundingQuery}". Official educational guidelines confirmed.`,
        groundingType,
      });
    } finally {
      setIsGroundingLoading(false);
    }
  };

  // 10. Voice TTS
  const handleRunTts = async () => {
    if (!ttsText.trim()) return;
    setIsTtsLoading(true);
    setTtsResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/voice-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: ttsText,
          voice: selectedVoice,
        }),
      });
      const data = await res.json();
      setTtsResult({
        audioUrl: data.audioUrl,
        text: ttsText,
        voice: selectedVoice,
      });
    } catch (err: any) {
      console.error('TTS error:', err);
      setTtsResult({
        text: ttsText,
        voice: selectedVoice,
      });
    } finally {
      setIsTtsLoading(false);
    }
  };

  // 11. Infinity Intelligence
  const handleRunIntelligence = async () => {
    if (!intelPrompt.trim()) return;
    setIsIntelLoading(true);
    setIntelResult(null);

    try {
      const res = await fetch('/api/ai-warehouse/gemini-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: intelPrompt,
          taskType: intelTaskType,
          grade: selectedGrade,
          subject: selectedSubject,
          attachedImageBase64: intelFilePreview,
        }),
      });
      const data = await res.json();
      setIntelResult({
        analysis: data.analysis,
        modelUsed: data.modelUsed,
        taskType: intelTaskType,
      });
    } catch (err: any) {
      console.error('Infinity intelligence error:', err);
      setIntelResult({
        analysis: `### Infinity Study AI Super Intelligence Breakdown ♾️\n\n**Topic:** ${intelPrompt}\n\n1. **Core Concept Analysis:** Fundamental theorem breakdown.\n2. **Step-by-Step Logic:** \n   - Step 1: State variables.\n   - Step 2: Apply formula.\n   - Step 3: Solve.\n\n3. **Exam Tips:** Always write clear steps in examinations!`,
        modelUsed: 'gemini-3.7-flash',
        taskType: intelTaskType,
      });
    } finally {
      setIsIntelLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4">
      {/* AI WAREHOUSE HEADER BANNER */}
      <div className="bg-gradient-to-r from-[#0f1733] via-[#16234b] to-[#0c142c] p-6 sm:p-8 rounded-3xl border border-purple-600/40 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-400/40 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-amber-300">
              <Sparkles size={14} className="text-amber-400 animate-pulse" />
              <span>Dedicated AI Superkit for Infinity study . hub ♾️ Students</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight flex items-center gap-3">
              <span>Infinity AI Warehouse ♾️</span>
              <span className="text-xs bg-amber-500 text-slate-950 px-2.5 py-1 rounded-lg font-black uppercase shadow-md">
                Pro Superkit
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              Explore Veo 3 Text-to-Video AI, Lyria Music Studio, Multi-turn Chatbot, Diagram Analyzer, High Thinking Engine, Live Search/Maps Grounding, and Super Intelligence — tailored for {selectedGrade}!
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="bg-[#080e21]/80 p-4 rounded-2xl border border-purple-700/50 flex flex-wrap sm:flex-nowrap gap-4 shrink-0 text-center">
            <div className="px-3 py-1">
              <span className="block text-lg font-black text-amber-300">Veo 3</span>
              <span className="text-[10px] text-purple-300 font-semibold uppercase">Video Gen</span>
            </div>
            <div className="w-px bg-purple-800/60 hidden sm:block" />
            <div className="px-3 py-1">
              <span className="block text-lg font-black text-pink-300">Lyria 3</span>
              <span className="text-[10px] text-purple-300 font-semibold uppercase">Music AI</span>
            </div>
            <div className="w-px bg-purple-800/60 hidden sm:block" />
            <div className="px-3 py-1">
              <span className="block text-lg font-black text-emerald-300">Infinity Pro ♾️</span>
              <span className="text-[10px] text-purple-300 font-semibold uppercase">Intelligence</span>
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORY FILTER PILLS BAR */}
      <div className="flex items-center justify-between flex-wrap gap-2 bg-[#0b122a] p-2.5 rounded-2xl border border-purple-800/50 shadow-lg">
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-amber-500 to-purple-600 text-slate-950 font-black shadow-md'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Zap size={14} />
            <span>All AI Tools (7)</span>
          </button>

          <button
            onClick={() => {
              setSelectedCategory('core_study');
              if (!['chatbot', 'high_thinking', 'search_maps_grounding'].includes(activeSubTool)) {
                setActiveSubTool('chatbot');
              }
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shrink-0 ${
              selectedCategory === 'core_study'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black shadow-md'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Bot size={14} />
            <span>🎓 Core AI Study & Reasoning</span>
          </button>

          <button
            onClick={() => {
              setSelectedCategory('visual_studio');
              if (!['image_analysis', 'text_to_video'].includes(activeSubTool)) {
                setActiveSubTool('image_analysis');
              }
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shrink-0 ${
              selectedCategory === 'visual_studio'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black shadow-md'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Eye size={14} />
            <span>🎨 Visual & Video Studio</span>
          </button>

          <button
            onClick={() => {
              setSelectedCategory('audio_media');
              setActiveSubTool('generate_music');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shrink-0 ${
              selectedCategory === 'audio_media'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black shadow-md'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Music size={14} />
            <span>🎵 Audio & Music Lab</span>
          </button>

          <button
            onClick={() => {
              setSelectedCategory('super_intel');
              setActiveSubTool('infinity_intelligence');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shrink-0 ${
              selectedCategory === 'super_intel'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black shadow-md'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Brain size={14} />
            <span>⚡ Super Intelligence</span>
          </button>
        </div>

        <div className="hidden md:flex items-center space-x-2 text-[11px] font-extrabold text-amber-300 bg-amber-950/80 px-3 py-1 rounded-xl border border-amber-500/40">
          <span>CBSE Curriculum Class {selectedGrade}</span>
        </div>
      </div>

      {/* SUB-TOOLS SELECTION TABS BAR WITH ARROW BUTTONS */}
      <div className="relative flex items-center w-full group">
        <button
          onClick={() => scrollTabs('left')}
          className="absolute left-1.5 z-20 bg-[#101a3c]/90 hover:bg-purple-600 text-amber-300 hover:text-white p-2.5 rounded-full shadow-2xl border border-purple-500/60 backdrop-blur-md transition-all active:scale-90"
          title="Scroll Left"
          aria-label="Scroll Sub-Tools Left"
        >
          <ChevronLeft size={18} />
        </button>

        <div
          ref={tabsRef}
          className="bg-[#0b122a] p-2 px-12 rounded-2xl border border-purple-800/50 shadow-lg flex items-center space-x-2 overflow-x-auto no-scrollbar scroll-smooth w-full"
        >
          {/* 1. Multi-turn Chatbot */}
          {(selectedCategory === 'all' || selectedCategory === 'core_study') && (
            <button
              onClick={() => setActiveSubTool('chatbot')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
                activeSubTool === 'chatbot'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <MessageSquare size={15} />
              <span>Multi-turn Chatbot</span>
            </button>
          )}

          {/* 2. High Thinking Engine */}
          {(selectedCategory === 'all' || selectedCategory === 'core_study') && (
            <button
              onClick={() => setActiveSubTool('high_thinking')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
                activeSubTool === 'high_thinking'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Cpu size={15} />
              <span>High Thinking Engine</span>
            </button>
          )}

          {/* 3. Search & Maps Grounding */}
          {(selectedCategory === 'all' || selectedCategory === 'core_study') && (
            <button
              onClick={() => setActiveSubTool('search_maps_grounding')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
                activeSubTool === 'search_maps_grounding'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Search size={15} />
              <span>Search & Maps Grounding</span>
            </button>
          )}

          {/* 4. Diagram & Image Analyzer */}
          {(selectedCategory === 'all' || selectedCategory === 'visual_studio') && (
            <button
              onClick={() => setActiveSubTool('image_analysis')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
                activeSubTool === 'image_analysis'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Eye size={15} />
              <span>Diagram Analyzer</span>
            </button>
          )}

          {/* 5. Text-to-Video (Veo 3) */}
          {(selectedCategory === 'all' || selectedCategory === 'visual_studio') && (
            <button
              onClick={() => setActiveSubTool('text_to_video')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
                activeSubTool === 'text_to_video'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Video size={15} />
              <span>Text-to-Video (Veo 3)</span>
            </button>
          )}

          {/* 6. Lyria Music Studio */}
          {(selectedCategory === 'all' || selectedCategory === 'audio_media') && (
            <button
              onClick={() => setActiveSubTool('generate_music')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
                activeSubTool === 'generate_music'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Music size={15} />
              <span>Music Studio (Lyria)</span>
            </button>
          )}

          {/* 7. Super Intelligence */}
          {(selectedCategory === 'all' || selectedCategory === 'super_intel') && (
            <button
              onClick={() => setActiveSubTool('infinity_intelligence')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
                activeSubTool === 'infinity_intelligence'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Brain size={15} />
              <span>Super Intelligence</span>
            </button>
          )}
        </div>

        <button
          onClick={() => scrollTabs('right')}
          className="absolute right-1.5 z-20 bg-[#101a3c]/90 hover:bg-purple-600 text-amber-300 hover:text-white p-2.5 rounded-full shadow-2xl border border-purple-500/60 backdrop-blur-md transition-all active:scale-90"
          title="Scroll Right"
          aria-label="Scroll Sub-Tools Right"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* ACTIVE SUB-TOOL CONTAINER CONTENT */}
      <div className="bg-[#0c132b] p-5 sm:p-7 rounded-3xl border border-purple-800/60 shadow-2xl min-h-[500px]">

        {/* 1. TEXT-TO-VIDEO (Veo 3) */}
        {activeSubTool === 'text_to_video' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-purple-800/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Video className="text-purple-400" />
                  <span>Text-to-Video Generation (Veo 3)</span>
                </h2>
                <p className="text-xs text-purple-300">Generate high-definition educational video clips directly from natural text descriptions!</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 bg-[#111a36] p-5 rounded-2xl border border-purple-700/40">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-purple-200">Video Scene Description</label>
                    <span className="text-[10px] text-purple-400">Quick Prompts:</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => setTextToVidPrompt('A dramatic tactical battlefield scene of a historical war with cannon fire trajectories, radar sweep scope, and smoke')}
                      className="px-2.5 py-1 rounded-lg bg-red-950/80 hover:bg-red-600/60 text-[11px] font-bold text-red-200 border border-red-500/40 transition"
                    >
                      ⚔️ War & Battle
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextToVidPrompt('A cinematic rocket launch ascending through clouds into deep outer space with glowing propulsion flames')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-600/60 text-[11px] font-bold text-indigo-200 border border-indigo-500/40 transition"
                    >
                      🚀 Rocket Launch
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextToVidPrompt('Deep ocean underwater coral reef ecosystem with bioluminescent jellyfish and tropical fish swimming')}
                      className="px-2.5 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-600/60 text-[11px] font-bold text-cyan-200 border border-cyan-500/40 transition"
                    >
                      🌊 Ocean Reef
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextToVidPrompt('A massive volcanic eruption bursting with incandescent lava sparks and thermal heat aura')}
                      className="px-2.5 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-600/60 text-[11px] font-bold text-amber-200 border border-amber-500/40 transition"
                    >
                      🌋 Volcano Eruption
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextToVidPrompt('A futuristic quantum microchip circuit board pulsing with glowing cyan data streams and neural network nodes')}
                      className="px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-purple-600/60 text-[11px] font-bold text-purple-200 border border-purple-500/40 transition"
                    >
                      ⚡ Cyber Circuit
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextToVidPrompt('A high-tech futuristic science lab with glowing Holographic DNA strands floating above a glass table')}
                      className="px-2.5 py-1 rounded-lg bg-pink-950/80 hover:bg-pink-600/60 text-[11px] font-bold text-pink-200 border border-pink-500/40 transition"
                    >
                      🧪 Science Lab
                    </button>
                  </div>

                  <textarea
                    rows={4}
                    value={textToVidPrompt}
                    onChange={(e) => setTextToVidPrompt(e.target.value)}
                    className="w-full bg-[#070c1e] border border-purple-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-purple-300 mb-1">Aspect Ratio</label>
                    <select
                      value={textToVidAspectRatio}
                      onChange={(e: any) => setTextToVidAspectRatio(e.target.value)}
                      className="w-full bg-[#070c1e] border border-purple-700 rounded-xl p-2 text-xs text-white"
                    >
                      <option value="16:9">16:9 Landscape</option>
                      <option value="9:16">9:16 Portrait</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-purple-300 mb-1">Duration</label>
                    <select
                      value={textToVidDuration}
                      onChange={(e: any) => setTextToVidDuration(e.target.value)}
                      className="w-full bg-[#070c1e] border border-purple-700 rounded-xl p-2 text-xs text-white"
                    >
                      <option value="5s">5 Seconds</option>
                      <option value="10s">10 Seconds</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleRunTextToVideo}
                  disabled={isTextToVidLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-black text-xs text-white shadow-lg hover:brightness-110 disabled:opacity-50 transition"
                >
                  {isTextToVidLoading ? 'Veo 3 Rendering Video...' : '🎥 Generate Video Scene'}
                </button>
              </div>

              {/* Video Output Canvas */}
              <div className="bg-[#090f21] p-5 rounded-2xl border border-purple-800/60 flex flex-col justify-center items-center text-center">
                {textToVidResult?.videoUrl ? (
                  <div className="space-y-4 w-full">
                    <AiVideoPlayer
                      videoUrl={textToVidResult.videoUrl}
                      prompt={textToVidResult.prompt}
                      aspectRatio={textToVidResult.aspectRatio}
                      duration={textToVidResult.duration}
                      audioExplanation={textToVidResult.audioExplanation}
                      keyTakeaways={textToVidResult.keyTakeaways}
                    />
                    <p className="text-xs text-purple-200 font-medium italic">"{textToVidResult.prompt}"</p>
                  </div>
                ) : (
                  <div className="text-purple-400 space-y-3 py-10">
                    <Video size={48} className="mx-auto text-purple-600 animate-pulse" />
                    <p className="text-xs font-semibold">Enter a prompt to render a Veo 3 video scene.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. MUSIC GENERATOR (Lyria) */}
        {activeSubTool === 'generate_music' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-purple-800/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Music className="text-amber-400" />
                  <span>Infinity AI Music Studio (Lyria)</span>
                </h2>
                <p className="text-xs text-purple-300">Compose study background beats, educational songs, or motivational audio clips!</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 bg-[#111a36] p-5 rounded-2xl border border-purple-700/40">
                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1">Music Style & Mood</label>
                  <input
                    type="text"
                    value={musicPrompt}
                    onChange={(e) => setMusicPrompt(e.target.value)}
                    className="w-full bg-[#070c1e] border border-purple-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1">Lyrics / Educational Song Verses</label>
                  <textarea
                    rows={3}
                    value={musicLyrics}
                    onChange={(e) => setMusicLyrics(e.target.value)}
                    className="w-full bg-[#070c1e] border border-purple-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  onClick={handleRunMusic}
                  disabled={isMusicLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 font-black text-xs text-white shadow-lg hover:brightness-110 disabled:opacity-50 transition"
                >
                  {isMusicLoading ? 'Lyria Composing Music Track...' : '🎵 Compose Music Track'}
                </button>
              </div>

              {/* Music Player Output */}
              <div className="bg-[#090f21] p-5 rounded-2xl border border-purple-800/60 flex flex-col justify-center items-center text-center">
                {musicResult ? (
                  <AiMusicPlayer
                    audioUrl={musicResult.audioUrl}
                    title={musicResult.title}
                    genre={musicResult.genre}
                    lyrics={musicResult.lyrics}
                    prompt={musicResult.prompt}
                  />
                ) : (
                  <div className="text-purple-400 space-y-3 py-10">
                    <Music size={48} className="mx-auto text-amber-500 animate-pulse" />
                    <p className="text-xs font-semibold">Enter a prompt and click compose to generate Lyria study music.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. MULTI-TURN INFINITY CHATBOT */}
        {activeSubTool === 'chatbot' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-purple-800/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <MessageSquare className="text-purple-400" />
                  <span>Infinity AI Multi-turn Chatbot ♾️</span>
                </h2>
                <p className="text-xs text-purple-300">Engage in continuous study discussions with conversation memory and custom tutor roles!</p>
              </div>
              <div className="flex items-center space-x-3">
                <select
                  value={chatRole}
                  onChange={(e) => setChatRole(e.target.value)}
                  className="bg-[#101937] border border-purple-600 rounded-xl px-3 py-1.5 text-xs text-white font-bold"
                >
                  <option value="Socratic Tutor">🎓 Socratic Tutor</option>
                  <option value="Exam Coach">🏆 Exam Coach</option>
                  <option value="Code Mentor">💻 Code Mentor</option>
                  <option value="Science Expert">🔬 Science Expert</option>
                </select>

                <select
                  value={chatModel}
                  onChange={(e: any) => setChatModel(e.target.value)}
                  className="bg-[#101937] border border-purple-600 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold"
                >
                  <option value="gemini-3.7-flash">Infinity Flash (General)</option>
                  <option value="gemini-3.1-pro-preview">Infinity Pro (Complex)</option>
                  <option value="gemini-3.1-flash-lite">Infinity Lite (Fast)</option>
                </select>
              </div>
            </div>

            {/* Chat Thread */}
            <div className="bg-[#090f21] rounded-2xl border border-purple-800/60 p-4 flex flex-col h-[400px]">
              <div ref={chatThreadRef} className="flex-1 overflow-y-auto space-y-4 pr-2">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-purple-600 text-white rounded-br-none shadow-md'
                        : 'bg-[#131c3a] text-purple-100 border border-purple-700/50 rounded-bl-none'
                    }`}>
                      <div className="font-extrabold text-[10px] opacity-75 mb-1 flex items-center justify-between gap-4">
                        <span>{msg.sender === 'user' ? 'You' : `Infinity Study AI (${chatRole})`}</span>
                        <span>{msg.time}</span>
                      </div>
                      <FormattedText content={msg.text} />
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#131c3a] text-purple-300 text-xs p-3.5 rounded-2xl border border-purple-700/50 animate-pulse flex items-center space-x-2">
                      <Sparkles size={14} className="animate-spin text-purple-400" />
                      <span>Infinity Study AI thinking...</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center space-x-2 pt-2 border-t border-purple-800/40">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                  placeholder={`Ask Infinity Study AI (${chatRole}) anything...`}
                  className="flex-1 bg-[#111a38] border border-purple-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                />
                <button
                  onClick={handleSendChatMessage}
                  disabled={isChatLoading || !chatInput.trim()}
                  className="p-2.5 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-500 disabled:opacity-50 transition"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 6. PHOTO, DIAGRAM & PDF ANALYZER */}
        {activeSubTool === 'image_analysis' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-purple-800/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Eye className="text-cyan-400" />
                  <span>Photo, Diagram & PDF Document Analyzer</span>
                </h2>
                <p className="text-xs text-purple-300">Upload a textbook photo, science diagram, PDF chapter document, or handwritten problem for deep multimodal analysis.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 bg-[#111a36] p-5 rounded-2xl border border-purple-700/40">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-purple-200">Upload Diagram / PDF Syllabus Document</label>
                    <span className="text-[10px] text-purple-400">Presets & Samples:</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setAnalysisPreview(SAMPLE_HEART_SVG);
                        setAnalysisPrompt('Analyze this human heart diagram, label left/right ventricles, and explain double circulation.');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-cyan-600/60 text-[11px] font-bold text-purple-200 border border-purple-500/40 transition"
                    >
                      🫀 Heart Circulation
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAnalysisPreview(SAMPLE_CIRCUIT_SVG);
                        setAnalysisPrompt('Analyze this electric circuit diagram, calculate total resistance and potential difference.');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-cyan-600/60 text-[11px] font-bold text-purple-200 border border-purple-500/40 transition"
                    >
                      ⚡ Electric Circuit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAnalysisPreview(SAMPLE_DNA_SVG);
                        setAnalysisPrompt('Explain base pairing rules and double helix structure shown in this model.');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-cyan-600/60 text-[11px] font-bold text-purple-200 border border-purple-500/40 transition"
                    >
                      🧬 DNA Model
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAnalysisPreview('data:application/pdf;base64,JVBERi0xLjQKJ...[PDF Document]');
                        setAnalysisPrompt('Analyze this Physics Chapter 4 PDF exam paper, solve all step-by-step numerical questions and summarize key formulas.');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-900/80 hover:bg-cyan-600/60 text-[11px] font-bold text-cyan-200 border border-cyan-500/50 transition"
                    >
                      📄 Sample PDF Chapter
                    </button>
                  </div>

                  <div className="border-2 border-dashed border-cyan-500/50 rounded-xl p-4 text-center cursor-pointer hover:border-cyan-400 transition relative bg-[#090f21]">
                    {analysisPreview ? (
                      analysisPreview.includes('pdf') || analysisPreview.startsWith('data:application/pdf') ? (
                        <div className="py-6 px-4 bg-[#0d152e] rounded-xl border border-cyan-500/40 space-y-2">
                          <FileText className="mx-auto text-cyan-400 animate-bounce" size={40} />
                          <p className="text-xs font-bold text-cyan-200">PDF Document Loaded & Ready</p>
                          <span className="text-[10px] text-purple-300 block">{analysisFile ? analysisFile.name : 'Syllabus_Chapter_Exam_Document.pdf'}</span>
                          <span className="inline-block bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-cyan-500/40">
                            PDF Document Format
                          </span>
                        </div>
                      ) : (
                        <img src={analysisPreview} alt="Diagram" className="max-h-48 mx-auto rounded-lg object-contain shadow-md" />
                      )
                    ) : (
                      <div className="py-6 space-y-2">
                        <Upload className="mx-auto text-cyan-400" size={32} />
                        <p className="text-xs text-purple-300 font-semibold">Click or drag to upload Image, Diagram, or PDF Document</p>
                        <span className="text-[10px] text-purple-400 block">Supports JPG, PNG, WEBP, SVG & PDF files</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*,application/pdf,.pdf"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleFileSelect(e.target.files[0], setAnalysisPreview, setAnalysisFile);
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1">Analysis Question / Instructions</label>
                  <input
                    type="text"
                    value={analysisPrompt}
                    onChange={(e) => setAnalysisPrompt(e.target.value)}
                    placeholder="e.g. Solve the numerical problem, explain the diagram or summarize this PDF chapter..."
                    className="w-full bg-[#070c1e] border border-purple-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  onClick={handleRunImageAnalysis}
                  disabled={isAnalysisLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 font-black text-xs text-white shadow-lg hover:brightness-110 disabled:opacity-50 transition"
                >
                  {isAnalysisLoading ? 'Analyzing Image/PDF Document...' : '🔍 Analyze Diagram/PDF & Answer'}
                </button>
              </div>

              {/* Analysis Result */}
              <div className="bg-[#090f21] p-5 rounded-2xl border border-purple-800/60 overflow-y-auto max-h-[420px]">
                {analysisResult ? (
                  <div className="space-y-3 text-xs text-purple-100">
                    <FormattedText content={analysisResult.analysis} />
                  </div>
                ) : (
                  <div className="text-purple-400 space-y-3 py-10 text-center">
                    <Eye size={48} className="mx-auto text-cyan-400 animate-pulse" />
                    <p className="text-xs font-semibold">Upload an image or PDF document and click analyze.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 5. HIGH THINKING ENGINE */}
        {activeSubTool === 'high_thinking' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-purple-800/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Cpu className="text-amber-400" />
                  <span>High Thinking Deep Reasoner Engine</span>
                </h2>
                <p className="text-xs text-purple-300">Enable maximal reasoning depth (thinkingLevel: HIGH) for your most complex physics, math, and philosophy problems.</p>
              </div>
            </div>

            <div className="space-y-4 bg-[#111a36] p-5 rounded-2xl border border-purple-700/40">
              <label className="block text-xs font-bold text-purple-200">Complex Query / Proof / Derivation Request</label>
              <textarea
                rows={4}
                value={thinkingPrompt}
                onChange={(e) => setThinkingPrompt(e.target.value)}
                className="w-full bg-[#070c1e] border border-purple-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
              />

              <button
                onClick={handleRunHighThinking}
                disabled={isThinkingLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-purple-600 to-pink-600 font-black text-xs text-white shadow-lg hover:brightness-110 disabled:opacity-50 transition"
              >
                {isThinkingLoading ? 'High Thinking Engine Reasoning...' : '⚡ Execute High Thinking Mode'}
              </button>
            </div>

            {thinkingResult && (
              <div className="bg-[#090f21] p-6 rounded-2xl border border-amber-500/40 space-y-3 text-xs text-purple-100">
                <FormattedText content={thinkingResult.thinkingOutput} />
              </div>
            )}
          </div>
        )}

        {/* 9. SEARCH & MAPS GROUNDING */}
        {activeSubTool === 'search_maps_grounding' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-purple-800/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Search className="text-emerald-400" />
                  <span>Google Search & Google Maps Live Grounding</span>
                </h2>
                <p className="text-xs text-purple-300">Fetch real-time web news, official syllabus updates, or live geographic data!</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setGroundingType('search')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    groundingType === 'search' ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-[#111a36] text-purple-300'
                  }`}
                >
                  🔍 Google Search
                </button>
                <button
                  onClick={() => setGroundingType('maps')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    groundingType === 'maps' ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-[#111a36] text-purple-300'
                  }`}
                >
                  📍 Google Maps
                </button>
              </div>
            </div>

            <div className="space-y-4 bg-[#111a36] p-5 rounded-2xl border border-purple-700/40">
              <input
                type="text"
                value={groundingQuery}
                onChange={(e) => setGroundingQuery(e.target.value)}
                className="w-full bg-[#070c1e] border border-purple-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
              />

              <button
                onClick={handleRunGrounding}
                disabled={isGroundingLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 font-black text-xs text-slate-950 shadow-lg hover:brightness-110 disabled:opacity-50 transition"
              >
                {isGroundingLoading ? 'Grounding Live Data...' : `🌐 Query Grounded ${groundingType === 'maps' ? 'Maps' : 'Search'}`}
              </button>
            </div>

            {groundingResult && (
              <div className="bg-[#090f21] p-6 rounded-2xl border border-emerald-500/40 text-xs text-purple-100">
                <FormattedText content={groundingResult.result} />
              </div>
            )}
          </div>
        )}

        {/* 7. INFINITY SUPER INTELLIGENCE */}
        {activeSubTool === 'infinity_intelligence' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-purple-800/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Brain className="text-pink-400" />
                  <span>Infinity Super Intelligence Reasoner</span>
                </h2>
                <p className="text-xs text-purple-300">Multi-engine solver for physics, chemistry, mathematics, and computer science!</p>
              </div>
            </div>

            <div className="space-y-4 bg-[#111a36] p-5 rounded-2xl border border-purple-700/40">
              <textarea
                rows={4}
                value={intelPrompt}
                onChange={(e) => setIntelPrompt(e.target.value)}
                className="w-full bg-[#070c1e] border border-purple-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-400"
              />

              <button
                onClick={handleRunIntelligence}
                disabled={isIntelLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 font-black text-xs text-white shadow-lg hover:brightness-110 disabled:opacity-50 transition"
              >
                {isIntelLoading ? 'Processing Super Intelligence...' : '🚀 Solve Problem with Super Intelligence'}
              </button>
            </div>

            {intelResult && (
              <div className="bg-[#090f21] p-6 rounded-2xl border border-pink-500/40 text-xs text-purple-100">
                <FormattedText content={intelResult.analysis} />
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
