export type StoryLayout = 'hub' | 'flow' | 'cycle' | 'list';

export interface StoryScene {
  heading: string;
  narration: string;
  layout: StoryLayout;
  points: string[];
}

export interface Story {
  topic: string;
  title: string;
  tagline: string;
  language: string;
  scenes: StoryScene[];
  recap: string[];
}

export type SegmentKind = 'intro' | 'scene' | 'outro';

export interface Segment {
  kind: SegmentKind;
  scene: number; // index for kind "scene", otherwise -1
  start: number; // seconds from the start of the video
  dur: number;
}

export interface Timeline {
  segments: Segment[];
  total: number;
}

export interface Frame {
  kind: SegmentKind;
  scene: number;
  t: number; // seconds since this segment began
  dur: number;
  p: number; // 0..1 through this segment
  globalP: number; // 0..1 through the whole video
}

export const INTRO_SECONDS = 3.4;
export const OUTRO_SECONDS = 5.5;

/** How long a scene lasts when there is no real audio length yet (about 150 words a minute). */
export function estimateSceneSeconds(narration: string, rate = 1): number {
  const words = narration.split(/\s+/).filter(Boolean).length;
  return Math.max(4, (words / (2.5 * rate)) + 0.8);
}

export function buildTimeline(story: Story, sceneSeconds: number[]): Timeline {
  const segments: Segment[] = [];
  let at = 0;
  segments.push({ kind: 'intro', scene: -1, start: at, dur: INTRO_SECONDS });
  at += INTRO_SECONDS;
  story.scenes.forEach((_, i) => {
    const dur = Math.max(2.5, sceneSeconds[i] ?? 6);
    segments.push({ kind: 'scene', scene: i, start: at, dur });
    at += dur;
  });
  segments.push({ kind: 'outro', scene: -1, start: at, dur: OUTRO_SECONDS });
  at += OUTRO_SECONDS;
  return { segments, total: at };
}

export function frameAt(tl: Timeline, time: number): Frame {
  const t = Math.min(Math.max(0, time), tl.total - 1e-6);
  let seg = tl.segments[tl.segments.length - 1];
  for (const s of tl.segments) {
    if (t >= s.start && t < s.start + s.dur) {
      seg = s;
      break;
    }
  }
  const local = t - seg.start;
  return { kind: seg.kind, scene: seg.scene, t: local, dur: seg.dur, p: Math.min(1, local / seg.dur), globalP: t / tl.total };
}
