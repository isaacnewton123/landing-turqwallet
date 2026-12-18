export type Vec3 = [number, number, number];

export type VaultLayerName =
  | 'Layer1A_OuterArmored_TitaniumLid'
  | 'Layer1B_SkyBlue_SealingGasket'
  | 'Layer2_MCP_PolicyFirewall_PCB'
  | 'Layer3B_EnclaveShieldCage'
  | 'Layer3A_MLDSA65_SiliconCore'
  | 'Layer4_StellarP30_BaseChassis';

export interface LayerOffsets {
  Layer1A_OuterArmored_TitaniumLid: number;
  Layer1B_SkyBlue_SealingGasket: number;
  Layer2_MCP_PolicyFirewall_PCB: number;
  Layer3B_EnclaveShieldCage: number;
  Layer3A_MLDSA65_SiliconCore: number;
  Layer4_StellarP30_BaseChassis: number;
}

export interface ChapterPose {
  cameraPos: Vec3;
  cameraTarget: Vec3;
  fov: number;
  vaultRotation: Vec3;
  boltLift: number;
  boltSpin: number;
  layerY: LayerOffsets;
  accentGlow: number;
}

export interface ViewportProfile {
  width: number;
  height: number;
}

export type BreakpointMode = 'mobile' | 'tablet' | 'desktop';

export const VAULT_LAYER_NAMES: readonly VaultLayerName[] = [
  'Layer1A_OuterArmored_TitaniumLid',
  'Layer1B_SkyBlue_SealingGasket',
  'Layer2_MCP_PolicyFirewall_PCB',
  'Layer3B_EnclaveShieldCage',
  'Layer3A_MLDSA65_SiliconCore',
  'Layer4_StellarP30_BaseChassis',
] as const;

/**
 * Baked local Y origins extracted directly from `turq-quantum-vault.glb`.
 * Note that Layer1A and Layer1B are exported slightly elevated above the base chassis,
 * so negative offsets in Chapter 01 seat the titanium lid tightly onto the cyan gasket.
 */
export const BASE_LAYER_Y: Readonly<LayerOffsets> = {
  Layer1A_OuterArmored_TitaniumLid: 1.929,
  Layer1B_SkyBlue_SealingGasket: 1.576,
  Layer2_MCP_PolicyFirewall_PCB: 0.552,
  Layer3B_EnclaveShieldCage: 0.245,
  Layer3A_MLDSA65_SiliconCore: 0.165,
  Layer4_StellarP30_BaseChassis: 0.0,
};

/**
 * Six hand-tuned camera and disassembly poses synced to Turq Wallet's chapters.
 * Assumes the loaded model is vertically anchored at `model.position.y = -0.52`
 * (the assembled monolith center).
 */
export const CHAPTER_POSES: readonly ChapterPose[] = [
  // 01: Assembled Monolith — Lid seated flush onto cyan sealing gasket, monumental 3/4 view
  {
    cameraPos: [3.15, 2.25, 4.15],
    cameraTarget: [-0.58, -0.05, 0.0],
    fov: 34,
    vaultRotation: [0.14, -0.56, 0.03],
    boltLift: 0.0,
    boltSpin: 0.0,
    layerY: {
      Layer1A_OuterArmored_TitaniumLid: -1.16,
      Layer1B_SkyBlue_SealingGasket: -0.92,
      Layer2_MCP_PolicyFirewall_PCB: 0.0,
      Layer3B_EnclaveShieldCage: 0.0,
      Layer3A_MLDSA65_SiliconCore: 0.0,
      Layer4_StellarP30_BaseChassis: 0.0,
    },
    accentGlow: 0.9,
  },
  // 02: Outer Seal — Four Torx bolts unscrew & lift; Titanium Lid and Cyan Gasket unseal cleanly
  {
    cameraPos: [2.75, 1.58, 3.45],
    cameraTarget: [-0.52, 0.24, 0.02],
    fov: 32,
    vaultRotation: [0.08, -0.22, 0.0],
    boltLift: 0.22,
    boltSpin: Math.PI * 1.5,
    layerY: {
      Layer1A_OuterArmored_TitaniumLid: -0.34,
      Layer1B_SkyBlue_SealingGasket: -0.56,
      Layer2_MCP_PolicyFirewall_PCB: 0.08,
      Layer3B_EnclaveShieldCage: 0.0,
      Layer3A_MLDSA65_SiliconCore: 0.0,
      Layer4_StellarP30_BaseChassis: -0.06,
    },
    accentGlow: 1.45,
  },
  // 03: Policy Firewall — Lid & Gasket clear above frustum; unobstructed macro across MCP PCB
  {
    cameraPos: [1.95, 2.35, 2.55],
    cameraTarget: [-0.46, 0.26, 0.02],
    fov: 30,
    vaultRotation: [0.12, 0.42, -0.02],
    boltLift: 0.28,
    boltSpin: Math.PI * 2.0,
    layerY: {
      Layer1A_OuterArmored_TitaniumLid: 2.35,
      Layer1B_SkyBlue_SealingGasket: 1.95,
      Layer2_MCP_PolicyFirewall_PCB: 0.24,
      Layer3B_EnclaveShieldCage: 0.0,
      Layer3A_MLDSA65_SiliconCore: -0.04,
      Layer4_StellarP30_BaseChassis: -0.18,
    },
    accentGlow: 1.25,
  },
  // 04: Enclave Shield — PCB clears above frustum; crisp inspection of brushed-silver Faraday cage
  {
    cameraPos: [-1.88, 1.55, 2.32],
    cameraTarget: [-0.44, 0.14, 0.0],
    fov: 29,
    vaultRotation: [0.1, -0.78, 0.02],
    boltLift: 0.3,
    boltSpin: Math.PI * 2.0,
    layerY: {
      Layer1A_OuterArmored_TitaniumLid: 3.1,
      Layer1B_SkyBlue_SealingGasket: 2.7,
      Layer2_MCP_PolicyFirewall_PCB: 2.25,
      Layer3B_EnclaveShieldCage: 0.38,
      Layer3A_MLDSA65_SiliconCore: 0.02,
      Layer4_StellarP30_BaseChassis: -0.26,
    },
    accentGlow: 1.2,
  },
  // 05: ML-DSA-65 Core — Shield cage clears completely; dramatic macro onto laser-etched ML-DSA-65 die
  {
    cameraPos: [1.08, 1.56, 1.62],
    cameraTarget: [-0.36, 0.06, 0.02],
    fov: 27,
    vaultRotation: [0.16, 0.26, 0.0],
    boltLift: 0.32,
    boltSpin: Math.PI * 2.0,
    layerY: {
      Layer1A_OuterArmored_TitaniumLid: 3.6,
      Layer1B_SkyBlue_SealingGasket: 3.2,
      Layer2_MCP_PolicyFirewall_PCB: 2.85,
      Layer3B_EnclaveShieldCage: 2.15,
      Layer3A_MLDSA65_SiliconCore: 0.34,
      Layer4_StellarP30_BaseChassis: -0.34,
    },
    accentGlow: 1.65,
  },
  // 06: Stellar Protocol 30 — Complete six-stratum vertical exploded view inside clean studio margins
  {
    cameraPos: [4.25, 2.45, 5.75],
    cameraTarget: [-0.85, 0.34, 0.0],
    fov: 36,
    vaultRotation: [0.06, -0.52, 0.0],
    boltLift: 0.14,
    boltSpin: Math.PI * 2.0,
    layerY: {
      Layer1A_OuterArmored_TitaniumLid: -0.02,
      Layer1B_SkyBlue_SealingGasket: -0.1,
      Layer2_MCP_PolicyFirewall_PCB: 0.42,
      Layer3B_EnclaveShieldCage: 0.24,
      Layer3A_MLDSA65_SiliconCore: -0.08,
      Layer4_StellarP30_BaseChassis: -0.4,
    },
    accentGlow: 1.15,
  },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function getBreakpointMode(width: number): BreakpointMode {
  if (width < 768) return 'mobile';
  if (width < 1120) return 'tablet';
  return 'desktop';
}

export function progressToChapterIndex(progress: number, chapterCount: number): number {
  if (chapterCount <= 1) return 0;
  const clamped = clamp(progress, 0, 1);
  return Math.round(clamped * (chapterCount - 1));
}

export function chapterIndexToProgress(index: number, chapterCount: number): number {
  if (chapterCount <= 1) return 0;
  const safeIndex = clamp(Math.round(index), 0, chapterCount - 1);
  return safeIndex / (chapterCount - 1);
}

export function resolveNextChapter(
  currentIndex: number,
  delta: number,
  chapterCount: number,
): number {
  if (chapterCount <= 1) return 0;
  if (delta === 0) return clamp(currentIndex, 0, chapterCount - 1);
  const step = delta > 0 ? 1 : -1;
  return clamp(currentIndex + step, 0, chapterCount - 1);
}

export function sampleChapterPose(
  progress: number,
  poses: readonly ChapterPose[] = CHAPTER_POSES,
): ChapterPose {
  const count = poses.length;
  if (count === 0) {
    throw new Error('CHAPTER_POSES cannot be empty');
  }
  if (count === 1) return poses[0];

  const scaled = clamp(progress, 0, 1) * (count - 1);
  const idxA = Math.floor(scaled);
  const idxB = Math.min(count - 1, idxA + 1);
  const rawT = scaled - idxA;
  const t = smoothstep(0, 1, rawT);

  const a = poses[idxA];
  const b = poses[idxB];

  return {
    cameraPos: lerpVec3(a.cameraPos, b.cameraPos, t),
    cameraTarget: lerpVec3(a.cameraTarget, b.cameraTarget, t),
    fov: lerp(a.fov, b.fov, t),
    vaultRotation: lerpVec3(a.vaultRotation, b.vaultRotation, t),
    boltLift: lerp(a.boltLift, b.boltLift, t),
    boltSpin: lerp(a.boltSpin, b.boltSpin, t),
    layerY: {
      Layer1A_OuterArmored_TitaniumLid: lerp(
        a.layerY.Layer1A_OuterArmored_TitaniumLid,
        b.layerY.Layer1A_OuterArmored_TitaniumLid,
        t,
      ),
      Layer1B_SkyBlue_SealingGasket: lerp(
        a.layerY.Layer1B_SkyBlue_SealingGasket,
        b.layerY.Layer1B_SkyBlue_SealingGasket,
        t,
      ),
      Layer2_MCP_PolicyFirewall_PCB: lerp(
        a.layerY.Layer2_MCP_PolicyFirewall_PCB,
        b.layerY.Layer2_MCP_PolicyFirewall_PCB,
        t,
      ),
      Layer3B_EnclaveShieldCage: lerp(
        a.layerY.Layer3B_EnclaveShieldCage,
        b.layerY.Layer3B_EnclaveShieldCage,
        t,
      ),
      Layer3A_MLDSA65_SiliconCore: lerp(
        a.layerY.Layer3A_MLDSA65_SiliconCore,
        b.layerY.Layer3A_MLDSA65_SiliconCore,
        t,
      ),
      Layer4_StellarP30_BaseChassis: lerp(
        a.layerY.Layer4_StellarP30_BaseChassis,
        b.layerY.Layer4_StellarP30_BaseChassis,
        t,
      ),
    },
    accentGlow: lerp(a.accentGlow, b.accentGlow, t),
  };
}

export function resolveResponsiveCamera(
  pose: ChapterPose,
  viewport: ViewportProfile,
): { cameraPos: Vec3; cameraTarget: Vec3; fov: number } {
  const mode = getBreakpointMode(viewport.width);
  const aspect = viewport.height > 0 ? viewport.width / viewport.height : 16 / 9;

  if (mode === 'mobile') {
    const pullback = aspect < 0.6 ? 1.44 : 1.3;
    return {
      cameraPos: [
        pose.cameraPos[0] * pullback,
        pose.cameraPos[1] * 1.15 + 0.35,
        pose.cameraPos[2] * pullback,
      ],
      // Shift target Y downward so the vault projects into the upper viewport half
      cameraTarget: [0.0, pose.cameraTarget[1] - 0.62, pose.cameraTarget[2]],
      fov: clamp(pose.fov + 8, 34, 46),
    };
  }

  if (mode === 'tablet') {
    const pullback = 1.16;
    return {
      cameraPos: [
        pose.cameraPos[0] * pullback,
        pose.cameraPos[1] * 1.08,
        pose.cameraPos[2] * pullback,
      ],
      cameraTarget: [pose.cameraTarget[0] * 0.65, pose.cameraTarget[1] - 0.1, pose.cameraTarget[2]],
      fov: clamp(pose.fov + 3, 30, 42),
    };
  }

  const wideScale = viewport.width > 1680 ? 0.96 : 1.0;
  return {
    cameraPos: [
      pose.cameraPos[0] * wideScale,
      pose.cameraPos[1] * wideScale,
      pose.cameraPos[2] * wideScale,
    ],
    cameraTarget: [...pose.cameraTarget] as Vec3,
    fov: pose.fov,
  };
}

export function dampFactor(lambda: number, dtSeconds: number): number {
  if (dtSeconds <= 0) return 0;
  return 1 - Math.exp(-lambda * Math.min(dtSeconds, 0.1));
}

/**
 * Maps full-page normalized scroll progress across (chapterCount + 1) steps
 * — where the final step is the Awwwards Finale Footer — into the [0..1]
 * vault disassembly progress across the 6 chapters.
 */
export function stepProgressToVaultProgress(
  scrollProgress: number,
  chapterCount: number,
  totalSteps: number,
): number {
  if (chapterCount <= 1 || totalSteps <= 1) return 0;
  const lastChapterProgress = (chapterCount - 1) / (totalSteps - 1);
  if (lastChapterProgress <= 0) return 0;
  return clamp(scrollProgress / lastChapterProgress, 0, 1);
}

/**
 * Returns true once the 3D scene has reached its target transition state within
 * sub-pixel tolerances, allowing the WebGL loop to stop completely at rest.
 */
export function hasPoseSettled(
  currentProgress: number,
  targetProgress: number,
  camPosDistSq: number,
  lookTargetDistSq: number,
  fovDelta: number,
): boolean {
  return (
    Math.abs(targetProgress - currentProgress) < 0.0006 &&
    camPosDistSq < 0.00001 &&
    lookTargetDistSq < 0.00001 &&
    Math.abs(fovDelta) < 0.008
  );
}

