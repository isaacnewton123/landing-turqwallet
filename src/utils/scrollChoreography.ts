import type { ParticleModelMode } from './particleGeometry';

export type ChapterId = 'hero' | 'story' | 'security' | 'check' | 'start';

export interface ChapterMeta {
  id: ChapterId;
  indexLabel: string;
  navLabel: string;
  href: string;
}

export const CHAPTERS: readonly ChapterMeta[] = [
  { id: 'hero', indexLabel: '01', navLabel: 'Overview', href: '#top' },
  { id: 'story', indexLabel: '02', navLabel: 'Features', href: '#story' },
  { id: 'security', indexLabel: '03', navLabel: 'Security', href: '#security' },
  { id: 'check', indexLabel: '04', navLabel: 'Tools & AI', href: '#check' },
  { id: 'start', indexLabel: '05', navLabel: 'Get Started', href: '#start' },
] as const;

export interface StageKeyframe {
  chapter: ChapterId;
  /** Screen-space X center as fraction of viewport width [0..1] */
  x: number;
  /** Screen-space Y center as fraction of viewport height [0..1] */
  y: number;
  /** Relative scale multiplier of the 3D dot-particle sculpture */
  scale: number;
  /** Pitch in degrees */
  pitchDeg: number;
  /** Roll in degrees */
  rollDeg: number;
  /** Base yaw offset in radians */
  yawRad: number;
  /** Opacity/presence weight of the sculpture [0.7..1] */
  presence: number;
  /** Target sculptural form */
  shape: ParticleModelMode;
}

/**
 * Open, unobstructed Awwwards screen-space choreography modeled on
 * dot-portrait, cookie-tin, hot-sauce, and protein-bars:
 * Hero (right-center) -> Story (commanding right stage) -> Security (dramatic glide to left)
 * -> Check & AI (glide back to right) -> Start Finale (heroic center-right).
 */
export const DESKTOP_KEYFRAMES: readonly StageKeyframe[] = [
  {
    chapter: 'hero',
    x: 0.72,
    y: 0.48,
    scale: 1.18,
    pitchDeg: 6,
    rollDeg: 2,
    yawRad: -0.16,
    presence: 1.0,
    shape: 'lattice',
  },
  {
    chapter: 'story',
    x: 0.74,
    y: 0.51,
    scale: 1.24,
    pitchDeg: 11,
    rollDeg: -7,
    yawRad: 1.55,
    presence: 1.0,
    shape: 'shield',
  },
  {
    chapter: 'security',
    x: 0.27,
    y: 0.50,
    scale: 1.18,
    pitchDeg: -9,
    rollDeg: -11,
    yawRad: 3.15,
    presence: 0.98,
    shape: 'shield',
  },
  {
    chapter: 'check',
    x: 0.73,
    y: 0.50,
    scale: 1.16,
    pitchDeg: 10,
    rollDeg: 9,
    yawRad: 4.75,
    presence: 0.98,
    shape: 'mesh',
  },
  {
    chapter: 'start',
    x: 0.70,
    y: 0.48,
    scale: 1.22,
    pitchDeg: 6,
    rollDeg: -2,
    yawRad: 6.18,
    presence: 0.98,
    shape: 'lattice',
  },
];

export const MOBILE_KEYFRAMES: readonly StageKeyframe[] = [
  {
    chapter: 'hero',
    x: 0.50,
    y: 0.65,
    scale: 0.62,
    pitchDeg: 7,
    rollDeg: 4,
    yawRad: 0.18,
    presence: 0.84,
    shape: 'lattice',
  },
  {
    chapter: 'story',
    x: 0.50,
    y: 0.30,
    scale: 0.76,
    pitchDeg: 10,
    rollDeg: -6,
    yawRad: 1.55,
    presence: 0.84,
    shape: 'shield',
  },
  {
    chapter: 'security',
    x: 0.50,
    y: 0.27,
    scale: 0.74,
    pitchDeg: -7,
    rollDeg: -8,
    yawRad: 3.15,
    presence: 0.78,
    shape: 'shield',
  },
  {
    chapter: 'check',
    x: 0.50,
    y: 0.24,
    scale: 0.72,
    pitchDeg: 9,
    rollDeg: 7,
    yawRad: 4.75,
    presence: 0.72,
    shape: 'mesh',
  },
  {
    chapter: 'start',
    x: 0.50,
    y: 0.28,
    scale: 0.78,
    pitchDeg: 6,
    rollDeg: -2,
    yawRad: 6.18,
    presence: 0.86,
    shape: 'lattice',
  },
];

export const PINNED_STORY_SHAPES: readonly ParticleModelMode[] = [
  'lattice',
  'shield',
  'mesh',
  'astrolabe',
] as const;

export interface ComputedStagePose {
  chapter: ChapterId;
  x: number;
  y: number;
  scale: number;
  pitchDeg: number;
  rollDeg: number;
  yawRad: number;
  presence: number;
  shape: ParticleModelMode;
  /** Peaks smoothly during chapter boundary transitions [0..0.44] */
  explode: number;
  /** Normalized progress within active section segment [0..1] */
  segmentProgress: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Clamps aggressive wheel/trackpad scroll deltas per tick so fast flicks
 * glide smoothly without violently skipping scroll choreography chapters.
 */
export function clampScrollDelta(delta: number, limit = 120): number {
  if (!Number.isFinite(delta)) return 0;
  return Math.max(-limit, Math.min(limit, delta));
}

/**
 * Computes which act [0..stepCount-1] is active inside the pinned scroll stage,
 * plus the normalized progress within that act and a gentle particle bloom
 * as the sculpture flows between acts.
 */
export function computePinnedStep(
  sectionProgress: number,
  stepCount: number
): { index: number; stepProgress: number; transitionBurst: number } {
  if (stepCount <= 1) {
    return { index: 0, stepProgress: clamp01(sectionProgress), transitionBurst: 0 };
  }
  const p = clamp01(sectionProgress);
  const scaled = p * stepCount;
  const index = Math.min(stepCount - 1, Math.floor(scaled));
  const stepProgress = index === stepCount - 1 && p >= 1 ? 1 : scaled - index;

  // Gentle organic particle bloom near act boundaries
  const edgeDist = Math.min(stepProgress, 1 - stepProgress);
  const transitionBurst =
    p > 0.02 && p < 0.98 && edgeDist < 0.22
      ? Math.sin((1 - edgeDist / 0.22) * Math.PI * 0.5) * 0.24
      : 0;

  return { index, stepProgress, transitionBurst };
}

/**
 * Returns normalized timeline progress [0..1] resting inside the center of act `index`
 * for smooth tab-click jumps inside the pinned showcase.
 */
export function getPinnedActCenterProgress(index: number, stepCount: number): number {
  if (stepCount <= 1) return 0;
  const clamped = Math.max(0, Math.min(stepCount - 1, index));
  if (clamped === 0) return 0.04;
  if (clamped === stepCount - 1) return 0.96;
  return (clamped + 0.5) / stepCount;
}

export function computeLitWordCount(progress: number, totalWords: number): number {
  if (totalWords <= 0) return 0;
  const clamped = clamp01(progress);
  return Math.max(1, Math.min(totalWords, Math.round(clamped * totalWords)));
}

export interface StagePoseInput {
  /** Monotonically increasing scroll positions (in px) for the 5 chapters */
  sectionTops: readonly number[];
  scrollY: number;
  viewportHeight: number;
  isCompact: boolean;
  /** Optional hero manual override when user clicks shape tabs in the hero */
  heroShapeOverride: ParticleModelMode | null;
  /** Active pinned story step [0..3] */
  pinnedStepIndex: number;
  /** Normalized progress [0..1] inside the pinned story stage */
  pinnedSectionProgress: number;
  /** Burst intensity [0..0.4] during pinned step changes */
  pinnedBurst: number;
  /** Active Tools & AI tab state */
  checkTabMode: 'apps' | 'agent';
}

/**
 * Pure deterministic choreographer mapping scroll position & interactive state
 * into a smooth screen-space 3D pose, sculptural form, and transition burst intensity.
 */
export function computeStagePose(input: StagePoseInput): ComputedStagePose {
  const keyframes = input.isCompact ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
  const tops = input.sectionTops;
  const n = Math.min(keyframes.length, tops.length);

  if (n === 0) {
    return {
      chapter: 'hero',
      x: 0.72,
      y: 0.48,
      scale: 1.18,
      pitchDeg: 7,
      rollDeg: 4,
      yawRad: 0.18,
      presence: 1,
      shape: input.heroShapeOverride ?? 'lattice',
      explode: 0,
      segmentProgress: 0,
    };
  }

  const y = Math.max(0, input.scrollY);
  const vh = Math.max(input.viewportHeight, 1);

  let seg = 0;
  for (let i = 0; i < n - 1; i++) {
    if (y >= tops[i + 1] - vh * 0.34) {
      seg = i + 1;
    }
  }

  let anchorIdx = 0;
  while (anchorIdx < n - 2 && y >= tops[anchorIdx + 1]) {
    anchorIdx++;
  }

  const startY = tops[anchorIdx];
  const endY = Math.max(startY + 1, tops[Math.min(n - 1, anchorIdx + 1)]);
  const rawU = clamp01((y - startY) / (endY - startY));
  // Smooth cookie-tin transition curve across each section boundary
  const k = easeInOutCubic(clamp01((rawU - 0.06) / 0.74));

  const from = keyframes[anchorIdx];
  const to = keyframes[Math.min(n - 1, anchorIdx + 1)];

  let x = lerp(from.x, to.x, k);
  let yPos = lerp(from.y, to.y, k);
  let scale = lerp(from.scale, to.scale, k);
  let pitchDeg = lerp(from.pitchDeg, to.pitchDeg, k);
  let rollDeg = lerp(from.rollDeg, to.rollDeg, k);
  let yawRad = lerp(from.yawRad, to.yawRad, k);
  let presence = lerp(from.presence, to.presence, k);

  // Expressive particle dispersion blossom during section-to-section glides
  let explode =
    rawU > 0.10 && rawU < 0.86
      ? Math.sin(clamp01((rawU - 0.10) / 0.76) * Math.PI) * 0.34
      : 0;

  const activeChapter = keyframes[seg].chapter;
  let shape: ParticleModelMode = k < 0.5 ? from.shape : to.shape;

  // Respect manual hero form switcher while in hero chapter
  if (activeChapter === 'hero' && input.heroShapeOverride) {
    shape = input.heroShapeOverride;
  }

  // Inside the Pinned 4-Act Story, scrub a full sculptural showcase through all 4 forms
  if (activeChapter === 'story') {
    const stepIdx = Math.max(0, Math.min(PINNED_STORY_SHAPES.length - 1, input.pinnedStepIndex));
    shape = PINNED_STORY_SHAPES[stepIdx];
    const stepAngle = input.pinnedSectionProgress * Math.PI * 2.6;
    yawRad = 0.4 + stepAngle;
    pitchDeg = 9 + Math.sin(input.pinnedSectionProgress * Math.PI * 2) * 12;
    rollDeg = -6 + Math.cos(input.pinnedSectionProgress * Math.PI * 2) * 9;
    if (!input.isCompact) {
      x = 0.74 + Math.sin(input.pinnedSectionProgress * Math.PI) * 0.03;
      yPos = 0.51;
      scale = 1.22 + Math.sin(input.pinnedSectionProgress * Math.PI) * 0.07;
    }
    explode = Math.max(explode * 0.45, input.pinnedBurst);
  }

  // Inside Tools & AI chapter, switching tabs gently morphs the 3D sculpture
  if (activeChapter === 'check') {
    shape = input.checkTabMode === 'agent' ? 'mesh' : 'shield';
  }

  // Gently drift upward near the footer
  const lastTop = tops[n - 1];
  if (y > lastTop + vh * 0.85) {
    const over = clamp01((y - (lastTop + vh * 0.85)) / (vh * 1.0));
    yPos -= over * 0.14;
  }

  return {
    chapter: activeChapter,
    x,
    y: yPos,
    scale,
    pitchDeg,
    rollDeg,
    yawRad,
    presence,
    shape,
    explode,
    segmentProgress: rawU,
  };
}
