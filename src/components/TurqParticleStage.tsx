import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildTurqDotBundle,
  type DotCloudData,
  type ParticleModelMode,
} from '../utils/particleGeometry';
import {
  computeStagePose,
  type ChapterId,
} from '../utils/scrollChoreography';

export interface LiveStageControlRef {
  sectionTops: number[];
  heroShapeOverride: ParticleModelMode | null;
  pinnedStepIndex: number;
  pinnedSectionProgress: number;
  pinnedBurst: number;
  checkTabMode: 'apps' | 'agent';
  scrollY: number;
  scrollVelocity: number;
}

interface TurqParticleStageProps {
  controlRef: React.MutableRefObject<LiveStageControlRef>;
  onStateChange?: (chapter: ChapterId, shape: ParticleModelMode) => void;
}

const DOT_VERTEX_SHADER = /* glsl */ `
attribute vec3 aNormal;
attribute float aPart;
attribute float aRand;
attribute vec2 aShade;

attribute vec3 aTargetPos;
attribute vec3 aTargetNormal;
attribute float aTargetPart;
attribute vec2 aTargetShade;

uniform float uTime;
uniform float uAssemble;
uniform float uMorph;
uniform float uExplode;
uniform float uScrollTwist;
uniform float uPointSize;
uniform vec3 uLight;
uniform vec3 uPointerWorld;
uniform vec2 uPointerVel;
uniform float uPointerImpulse;
uniform float uPresence;
uniform float uReducedMotion;

varying vec3 vNorm;
varying vec3 vWorld;
varying float vPart;
varying vec2 vShade;
varying float vRand;
varying float vFade;
varying float vRepel;

void main() {
  // Smooth morph between previous sculptural form and target form with per-dot radial stagger
  float mDelay = aRand * 0.30;
  float mLocal = clamp((uMorph - mDelay) / 0.70, 0.0, 1.0);
  float mEase = mLocal * mLocal * (3.0 - 2.0 * mLocal);

  vec3 basePos = mix(position, aTargetPos, mEase);
  vec3 baseNorm = normalize(mix(aNormal, aTargetNormal, mEase) + vec3(1e-5));
  float partVal = mix(aPart, aTargetPart, mEase);
  vec2 shadeVal = mix(aShade, aTargetShade, mEase);

  // Ring-to-sculpture arc entrance assembly (dot-portrait signature)
  float angle = aRand * 6.2831853 + basePos.y * 1.4;
  float rad = 1.15 + 0.18 * sin(aRand * 19.3);
  vec3 ringPos = vec3(cos(angle) * rad, (aRand - 0.5) * 0.10, sin(angle) * rad);

  float local = clamp((uAssemble - aRand * 0.36) / 0.64, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 3.0);

  vec3 pos = mix(ringPos, basePos, ease);
  float arcLift = sin(ease * 3.1415926) * 0.28 * (1.0 - uReducedMotion);
  pos += vec3(sin(aRand * 34.0), cos(aRand * 27.0), 0.65) * arcLift;

  float motionScale = (1.0 - uReducedMotion) * ease;

  // Organic breathing + curl-inspired micro-current (dot-portrait + axon)
  float breath = sin(uTime * 1.35 + aRand * 6.2831 + basePos.y * 2.5) * 0.011 * motionScale;
  vec3 curlDrift = vec3(
    sin(basePos.y * 2.4 + uTime * 0.7 + aRand * 6.28),
    cos(basePos.z * 2.4 - uTime * 0.55 + aRand * 6.28),
    sin(basePos.x * 2.4 + uTime * 0.6 + aRand * 6.28)
  ) * 0.014 * motionScale;
  pos += baseNorm * breath + curlDrift;

  // Expressive morph arc + section-transition blossom along vertex normals
  float morphArc = sin(mEase * 3.1415926) * 0.18 * motionScale;
  float burstSpread = uExplode * (0.48 + 1.05 * aRand) * motionScale;
  pos += baseNorm * (morphArc + burstSpread);

  // Helical vortex swirl driven by scroll velocity & section transitions
  float swirlAngle = (uScrollTwist * 0.48 + uExplode * 1.05) * (pos.y + (aRand - 0.5) * 0.7) * motionScale;
  float cs = cos(swirlAngle);
  float sn = sin(swirlAngle);
  pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
  baseNorm.xz = mat2(cs, -sn, sn, cs) * baseNorm.xz;

  vec4 wp = modelMatrix * vec4(pos, 1.0);

  // Interactive cursor-fluid repulsion + tangential swirl wake (axon + dot-portrait)
  vec3 toCursor = wp.xyz - uPointerWorld;
  float cDist = length(toCursor);
  float repelZone = exp(-cDist * cDist * 2.5) * uPointerImpulse * motionScale;
  if (cDist > 0.001) {
    vec3 radial = toCursor / cDist;
    vec3 tangent = vec3(-radial.y, radial.x, 0.25);
    wp.xyz += radial * repelZone * 0.28;
    wp.xyz += tangent * repelZone * 0.12;
    wp.xy += uPointerVel * repelZone * 0.24;
  }

  vec4 mv = viewMatrix * wp;
  gl_Position = projectionMatrix * mv;

  vWorld = wp.xyz;
  vNorm = normalize(mat3(modelMatrix) * baseNorm);
  vPart = partVal;
  vShade = shadeVal;
  vRand = aRand;
  vFade = smoothstep(0.0, 0.14, local) * uPresence;
  vRepel = repelZone;

  float dist = max(1.2, -mv.z);
  float lightDist = length(uLight - wp.xyz);
  float nearLight = exp(-lightDist * lightDist * 0.30);

  float sizeBoost = 0.90 + 0.30 * aRand + 0.34 * nearLight + 0.18 * step(1.5, partVal) + 0.42 * repelZone;
  gl_PointSize = clamp((uPointSize * sizeBoost) / dist, 1.2, 8.2);
}
`;

const DOT_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec3 uLight;
uniform float uTime;
uniform float uShine;
uniform float uGlint;
uniform float uHoverBoost;
uniform float uAlertMix;

varying vec3 vNorm;
varying vec3 vWorld;
varying float vPart;
varying vec2 vShade;
varying float vRand;
varying float vFade;
varying float vRepel;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float r = length(uv);
  if (r > 0.5) discard;

  // Crisp Gaussian circular dot falloff (dot-portrait signature)
  float dotMask = exp(-r * r * 15.0);

  vec3 N = normalize(vNorm);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 Lvec = uLight - vWorld;
  float Ldist = length(Lvec);
  vec3 L = Lvec / max(Ldist, 0.001);

  float atten = 1.0 / (1.0 + 0.32 * Ldist * Ldist);
  float ndl = max(dot(N, L), 0.0);
  float wrapDiff = max((dot(N, L) + 0.40) / 1.40, 0.0);

  float hemi = 0.5 + 0.5 * N.y;
  float keyLight = (0.34 + 0.66 * wrapDiff) * atten * (1.32 + 0.42 * uHoverBoost);
  float ambient = mix(0.18, 0.36, hemi);

  float ridge = vShade.x;
  float thin = vShade.y;
  float sculpt = clamp(0.86 + ridge * 0.38, 0.44, 1.44);

  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2) * (0.40 + 0.58 * atten);

  // Periodic diagonal sweeping shine band
  float diag = vWorld.x * 0.72 + vWorld.y * 0.58 + vWorld.z * 0.25;
  float band = exp(-pow((diag - uShine) * 4.0, 2.0)) * (0.36 + 0.60 * thin);

  // Specular glint + cursor-wake highlight
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 24.0) * atten * (0.48 + 0.68 * max(ridge, 0.0));
  float glintSpark = uGlint * smoothstep(0.64, 0.99, sin(vRand * 41.7 + uTime * 2.4) * 0.5 + 0.5) * (0.24 + 0.76 * thin);

  // Mineral pearl + Turq accent (shifts smoothly to warm amber-copper on HIGH audit risk)
  vec3 turqCore = vec3(0.76, 0.98, 0.94);
  vec3 alertCore = vec3(1.0, 0.84, 0.70);
  vec3 coreCol = mix(turqCore, alertCore, uAlertMix);

  vec3 shellCol = vec3(0.92, 0.96, 0.95);

  vec3 turqRing = vec3(0.18, 0.88, 0.78);
  vec3 alertRing = vec3(0.98, 0.60, 0.40);
  vec3 ringCol = mix(turqRing, alertRing, uAlertMix);

  vec3 baseCol = mix(coreCol, shellCol, smoothstep(0.15, 0.85, vPart));
  baseCol = mix(baseCol, ringCol, smoothstep(1.25, 1.85, vPart));

  vec3 accentGlow = mix(vec3(0.32, 0.95, 0.87), vec3(1.0, 0.60, 0.36), uAlertMix);
  vec3 warmPearl = mix(vec3(0.98, 1.0, 0.99), vec3(1.0, 0.88, 0.76), uAlertMix * 0.68);

  float energy = (ambient + keyLight * 1.18) * sculpt;
  vec3 color = baseCol * energy;
  color += mix(warmPearl, accentGlow, 0.55 + uAlertMix * 0.28) * (rim * 0.68 + spec * 0.88 + band * 0.58 + vRepel * 0.72);
  color += accentGlow * (glintSpark * 0.72 + ndl * atten * (0.28 + uAlertMix * 0.32));

  float alpha = dotMask * vFade * clamp(0.28 + energy * 0.74 + rim * 0.38 + band * 0.44 + vRepel * 0.38, 0.0, 0.98);
  gl_FragColor = vec4(color, alpha);
}
`;

const LIGHT_VERTEX_SHADER = /* glsl */ `
uniform float uSize;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize / max(1.0, -mv.z), 16.0, 86.0);
}
`;

const LIGHT_FRAGMENT_SHADER = /* glsl */ `
precision highp float;
uniform float uAlertMix;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float core = exp(-d * d * 10.5);
  float halo = exp(-d * d * 2.6) * 0.40;
  vec3 edge = mix(vec3(0.18, 0.88, 0.78), vec3(0.98, 0.60, 0.40), uAlertMix);
  vec3 col = mix(edge, vec3(0.96, 1.0, 0.99), core);
  gl_FragColor = vec4(col, (core + halo) * 0.85);
}
`;

const DUST_VERTEX_SHADER = /* glsl */ `
attribute float aRand;
uniform float uTime;
uniform float uScrollParallax;
uniform float uReducedMotion;
uniform float uPixelRatio;
varying float vAlpha;

void main() {
  vec3 p = position;
  float m = 1.0 - uReducedMotion;
  float yFlow = p.y + uTime * (0.048 + aRand * 0.042) * m + uScrollParallax * (0.65 + aRand * 0.75) * m;
  p.y = mod(yFlow + 2.3, 4.6) - 2.3;
  p.x += cos(uTime * 0.26 + aRand * 12.566) * 0.08 * m;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp((2.5 + aRand * 2.4) * uPixelRatio / max(1.0, -mv.z), 1.0, 4.0);
  vAlpha = (0.12 + 0.22 * aRand) * (0.65 + 0.35 * sin(uTime * 0.85 + aRand * 18.0));
}
`;

const DUST_FRAGMENT_SHADER = /* glsl */ `
precision highp float;
uniform float uAlertMix;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  float mask = exp(-r * r * 14.0);
  vec3 tint = mix(vec3(0.55, 0.92, 0.86), vec3(0.98, 0.72, 0.56), uAlertMix * 0.75);
  gl_FragColor = vec4(tint, mask * vAlpha);
}
`;

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

export function TurqParticleStage({ controlRef, onStateChange }: TurqParticleStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  const [phase, setPhase] = useState<'initializing' | 'ready' | 'fallback'>('initializing');

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setPhase('fallback');
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      setPhase('fallback');
      return;
    }

    const isSoftwareGl = detectSoftwareGl(gl);
    const getDpr = () => (isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    renderer.setPixelRatio(getDpr());
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0, 5.1);

    const updateSize = () => {
      if (!renderer) return;
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      renderer.setPixelRatio(getDpr());
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 6.0 : 5.05;
      camera.updateProjectionMatrix();
    };
    updateSize();

    // Identical scene geometry on GPU and software WebGL (14,000 crisp dots + 420 dust)
    const mainDotCount = 14000;
    const dustDotCount = 420;
    const basePointScale = 12.2;
    const bundle = buildTurqDotBundle(mainDotCount, dustDotCount);
    const clouds: Record<ParticleModelMode, DotCloudData> = {
      lattice: bundle.lattice,
      shield: bundle.shield,
      mesh: bundle.mesh,
      astrolabe: bundle.astrolabe,
    };

    // Pre-allocate immutable BufferAttributes ONCE for all 4 sculptural modes so
    // shape morphs swap GPU attribute pointers with ZERO CPU copy and ZERO VBO re-upload stall
    const shapeBuffers: Record<
      ParticleModelMode,
      {
        pos: THREE.BufferAttribute;
        norm: THREE.BufferAttribute;
        part: THREE.BufferAttribute;
        shade: THREE.BufferAttribute;
      }
    > = {
      lattice: {
        pos: new THREE.BufferAttribute(clouds.lattice.positions, 3),
        norm: new THREE.BufferAttribute(clouds.lattice.normals, 3),
        part: new THREE.BufferAttribute(clouds.lattice.parts, 1),
        shade: new THREE.BufferAttribute(clouds.lattice.shades, 2),
      },
      shield: {
        pos: new THREE.BufferAttribute(clouds.shield.positions, 3),
        norm: new THREE.BufferAttribute(clouds.shield.normals, 3),
        part: new THREE.BufferAttribute(clouds.shield.parts, 1),
        shade: new THREE.BufferAttribute(clouds.shield.shades, 2),
      },
      mesh: {
        pos: new THREE.BufferAttribute(clouds.mesh.positions, 3),
        norm: new THREE.BufferAttribute(clouds.mesh.normals, 3),
        part: new THREE.BufferAttribute(clouds.mesh.parts, 1),
        shade: new THREE.BufferAttribute(clouds.mesh.shades, 2),
      },
      astrolabe: {
        pos: new THREE.BufferAttribute(clouds.astrolabe.positions, 3),
        norm: new THREE.BufferAttribute(clouds.astrolabe.normals, 3),
        part: new THREE.BufferAttribute(clouds.astrolabe.parts, 1),
        shade: new THREE.BufferAttribute(clouds.astrolabe.shades, 2),
      },
    };

    const dotGeo = new THREE.BufferGeometry();
    const randAttr = new THREE.BufferAttribute(clouds.lattice.rands, 1);

    dotGeo.setAttribute('position', shapeBuffers.lattice.pos);
    dotGeo.setAttribute('aNormal', shapeBuffers.lattice.norm);
    dotGeo.setAttribute('aPart', shapeBuffers.lattice.part);
    dotGeo.setAttribute('aRand', randAttr);
    dotGeo.setAttribute('aShade', shapeBuffers.lattice.shade);

    dotGeo.setAttribute('aTargetPos', shapeBuffers.lattice.pos);
    dotGeo.setAttribute('aTargetNormal', shapeBuffers.lattice.norm);
    dotGeo.setAttribute('aTargetPart', shapeBuffers.lattice.part);
    dotGeo.setAttribute('aTargetShade', shapeBuffers.lattice.shade);

    const dotUniforms = {
      uTime: { value: 0 },
      uAssemble: { value: reducedMotion ? 1 : isSoftwareGl ? 0.92 : 0 },
      uMorph: { value: 1 },
      uExplode: { value: 0 },
      uScrollTwist: { value: 0 },
      uPointSize: { value: basePointScale * getDpr() },
      uLight: { value: new THREE.Vector3(1.5, 0.7, 2.0) },
      uPointerWorld: { value: new THREE.Vector3(99, 99, 99) },
      uPointerVel: { value: new THREE.Vector2(0, 0) },
      uPointerImpulse: { value: 0 },
      uPresence: { value: 1.0 },
      uShine: { value: -2.5 },
      uGlint: { value: 0 },
      uHoverBoost: { value: 0 },
      uAlertMix: { value: 0 },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
    };

    const dotMat = new THREE.ShaderMaterial({
      vertexShader: DOT_VERTEX_SHADER,
      fragmentShader: DOT_FRAGMENT_SHADER,
      uniforms: dotUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const dotPoints = new THREE.Points(dotGeo, dotMat);
    dotPoints.frustumCulled = false;
    const spinGroup = new THREE.Group();
    const placeGroup = new THREE.Group();
    spinGroup.add(dotPoints);
    placeGroup.add(spinGroup);
    scene.add(placeGroup);

    // Volumetric pointer-tracked light orb
    const lightGeo = new THREE.BufferGeometry();
    lightGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    const lightUniforms = {
      uSize: { value: 140 * getDpr() },
      uAlertMix: { value: 0 },
    };
    const lightMat = new THREE.ShaderMaterial({
      vertexShader: LIGHT_VERTEX_SHADER,
      fragmentShader: LIGHT_FRAGMENT_SHADER,
      uniforms: lightUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lightOrb = new THREE.Points(lightGeo, lightMat);
    lightOrb.frustumCulled = false;
    scene.add(lightOrb);

    // Ambient depth-layered dust field
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(bundle.dustPositions, 3));
    dustGeo.setAttribute('aRand', new THREE.BufferAttribute(bundle.dustRands, 1));
    const dustUniforms = {
      uTime: { value: 0 },
      uScrollParallax: { value: 0 },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
      uPixelRatio: { value: getDpr() },
      uAlertMix: { value: 0 },
    };
    const dustMat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      uniforms: dustUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    // Zero-copy pointer-swap shape morph controller with anti-thrash cooldown
    let activeShape: ParticleModelMode = 'lattice';
    let morphProgress = 1;
    let lastMorphAt = 0;

    const triggerMorph = (nextShape: ParticleModelMode, nowMs: number, force = false) => {
      if (nextShape === activeShape) return;
      if (!force && morphProgress < 0.45 && nowMs - lastMorphAt < 180) return;

      const prevBuf = shapeBuffers[activeShape];
      const nextBuf = shapeBuffers[nextShape];

      dotGeo.setAttribute('position', prevBuf.pos);
      dotGeo.setAttribute('aNormal', prevBuf.norm);
      dotGeo.setAttribute('aPart', prevBuf.part);
      dotGeo.setAttribute('aShade', prevBuf.shade);

      dotGeo.setAttribute('aTargetPos', nextBuf.pos);
      dotGeo.setAttribute('aTargetNormal', nextBuf.norm);
      dotGeo.setAttribute('aTargetPart', nextBuf.part);
      dotGeo.setAttribute('aTargetShade', nextBuf.shade);

      activeShape = nextShape;
      lastMorphAt = nowMs;
      morphProgress = reducedMotion ? 1 : 0;
      dotUniforms.uMorph.value = morphProgress;
    };

    // Global cursor raycasting, velocity fluid wake, & camera gaze tracking
    const pointerNdc = new THREE.Vector2(0.42, 0.16);
    const pointerSmooth = new THREE.Vector2(0.42, 0.16);
    const pointerVel = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const cursorPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const lightPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.35);
    const hitWorld = new THREE.Vector3();
    const hitLight = new THREE.Vector3();

    let pointerActive = false;
    let pointerImpulse = 0;
    let hoverSmooth = 0;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let hasPtr = false;

    const onPointerMove = (e: PointerEvent) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      const nx = (e.clientX / w) * 2 - 1;
      const ny = -(e.clientY / h) * 2 + 1;

      const dx = hasPtr ? e.clientX - lastPtrX : 0;
      const dy = hasPtr ? e.clientY - lastPtrY : 0;
      const speed = Math.hypot(dx, dy);
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      hasPtr = true;

      pointerNdc.set(Math.max(-1.1, Math.min(1.1, nx)), Math.max(-1.1, Math.min(1.1, ny)));
      pointerVel.set(
        Math.max(-1.2, Math.min(1.2, (dx / w) * 24)),
        Math.max(-1.2, Math.min(1.2, (-dy / h) * 24))
      );
      pointerActive = true;
      pointerImpulse = Math.min(1.6, pointerImpulse + Math.min(0.55, speed * 0.016));
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onResize = () => {
      updateSize();
      const dpr = getDpr();
      dotUniforms.uPointSize.value = basePointScale * dpr;
      lightUniforms.uSize.value = 140 * dpr;
      dustUniforms.uPixelRatio.value = dpr;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Software-GL-safe pacing helper (fenceSync + 80ms timeout on SwiftShader/llvmpipe)
    const gl2 =
      typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext
        ? gl
        : null;
    const scheduleNext = (cb: () => void): (() => void) => {
      if (!isSoftwareGl) {
        const rafId = requestAnimationFrame(cb);
        return () => cancelAnimationFrame(rafId);
      }
      let cancelled = false;
      let timerId: number | null = null;
      const sync = gl2 ? gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (gl2 && sync) gl2.flush();

      const poll = () => {
        if (cancelled) {
          if (gl2 && sync) gl2.deleteSync(sync);
          return;
        }
        if (gl2 && sync) {
          const status = gl2.clientWaitSync(sync, 0, 0);
          if (status === gl2.TIMEOUT_EXPIRED) {
            timerId = window.setTimeout(poll, 16);
            return;
          }
          gl2.deleteSync(sync);
        }
        timerId = window.setTimeout(cb, 80);
      };
      timerId = window.setTimeout(poll, 24);
      return () => {
        cancelled = true;
        if (timerId !== null) clearTimeout(timerId);
        if (gl2 && sync) {
          try {
            gl2.deleteSync(sync);
          } catch {
            // ignore lost-context cleanup
          }
        }
      };
    };

    const curPose = {
      x: window.innerWidth < 960 ? 0.5 : 0.72,
      y: window.innerWidth < 960 ? 0.64 : 0.48,
      scale: window.innerWidth < 960 ? 0.78 : 1.18,
      pitch: 7,
      roll: 4,
      yaw: 0.18,
      presence: 1.0,
      explode: 0,
      twist: 0,
      alertMix: 0,
      camX: 0,
      camY: 0,
    };

    let disposed = false;
    let cancelPending: (() => void) | null = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let assembleProgress = reducedMotion ? 1 : isSoftwareGl ? 0.92 : 0;
    let lastReportedChapter: ChapterId = 'hero';
    let lastReportedShape: ParticleModelMode = 'lattice';

    container.dataset.chapter = 'hero';
    container.dataset.shape = 'lattice';
    container.dataset.alert = 'none';
    setPhase('ready');

    let chasedScrollY = controlRef.current.scrollY;
    let lastHeroOverride = controlRef.current.heroShapeOverride;

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const rawDt = Math.max(0.004, (now - lastTime) / 1000);
      const dt = Math.min(rawDt, 0.05);
      const dtPose = isSoftwareGl ? Math.min(rawDt, 0.16) : dt;
      lastTime = now;

      if (!document.hidden && !contextLost && renderer) {
        elapsed += dt;
        dotUniforms.uTime.value = elapsed;
        dustUniforms.uTime.value = elapsed;

        if (!reducedMotion && assembleProgress < 1) {
          assembleProgress = Math.min(1, assembleProgress + dtPose * 0.85);
        }
        dotUniforms.uAssemble.value = assembleProgress;

        if (morphProgress < 1) {
          morphProgress = Math.min(1, morphProgress + dtPose * 1.55);
          dotUniforms.uMorph.value = morphProgress;
        }

        const ctrl = controlRef.current;
        const vh = Math.max(window.innerHeight, 1);

        // Rate-limit scroll chase speed inside 3D stage so aggressive scrollbar drags
        // glide smoothly without teleporting or frame-dropping
        const scrollDiff = ctrl.scrollY - chasedScrollY;
        if (reducedMotion || Math.abs(scrollDiff) > vh * 3.5) {
          chasedScrollY = ctrl.scrollY;
        } else {
          const maxStep = vh * 2.4 * dtPose;
          const desiredStep = scrollDiff * (1 - Math.exp(-dtPose * 10));
          chasedScrollY += Math.max(-maxStep, Math.min(maxStep, desiredStep));
        }

        const isCompact = window.innerWidth < 960;
        const target = computeStagePose({
          sectionTops: ctrl.sectionTops,
          scrollY: chasedScrollY,
          viewportHeight: vh,
          isCompact,
          heroShapeOverride: ctrl.heroShapeOverride,
          pinnedStepIndex: ctrl.pinnedStepIndex,
          pinnedSectionProgress: ctrl.pinnedSectionProgress,
          pinnedBurst: ctrl.pinnedBurst,
          checkTabMode: ctrl.checkTabMode,
        });

        const forcedHeroSwitch = ctrl.heroShapeOverride !== lastHeroOverride;
        lastHeroOverride = ctrl.heroShapeOverride;

        if (target.shape !== activeShape) {
          triggerMorph(target.shape, now, forcedHeroSwitch);
        }

        container.dataset.alert = 'none';

        if (target.chapter !== lastReportedChapter || target.shape !== lastReportedShape) {
          lastReportedChapter = target.chapter;
          lastReportedShape = target.shape;
          container.dataset.chapter = target.chapter;
          container.dataset.shape = target.shape;
          onStateChangeRef.current?.(target.chapter, target.shape);
        }

        // Frame-rate-independent exponential damping (cookie-tin silk glide)
        const damp = reducedMotion ? 1 : 1 - Math.exp(-dtPose * 7.8);
        curPose.x += (target.x - curPose.x) * damp;
        curPose.y += (target.y - curPose.y) * damp;
        curPose.scale += (target.scale - curPose.scale) * damp;
        curPose.pitch += (target.pitchDeg - curPose.pitch) * damp;
        curPose.roll += (target.rollDeg - curPose.roll) * damp;
        curPose.yaw += (target.yawRad - curPose.yaw) * damp;
        curPose.presence += (target.presence - curPose.presence) * damp;
        curPose.explode += (target.explode - curPose.explode) * (1 - Math.exp(-dtPose * 8.5));

        const targetTwist = Math.max(-1.8, Math.min(1.8, ctrl.scrollVelocity * 0.0018));
        curPose.twist += (targetTwist - curPose.twist) * (1 - Math.exp(-dtPose * 7.0));

        const targetAlert = 0;
        curPose.alertMix += (targetAlert - curPose.alertMix) * (1 - Math.exp(-dtPose * 7.5));

        dotUniforms.uExplode.value = curPose.explode;
        dotUniforms.uScrollTwist.value = curPose.twist;
        dotUniforms.uPresence.value = curPose.presence;
        dotUniforms.uAlertMix.value = curPose.alertMix;
        lightUniforms.uAlertMix.value = curPose.alertMix;
        dustUniforms.uAlertMix.value = curPose.alertMix;

        const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        dustUniforms.uScrollParallax.value = (ctrl.scrollY / docMax) * 4.0;

        // Subtle Axon-style GazeCamera parallax responding to cursor
        const targetCamX = pointerActive && !reducedMotion ? pointerSmooth.x * 0.14 : 0;
        const targetCamY = pointerActive && !reducedMotion ? pointerSmooth.y * 0.10 : 0;
        curPose.camX += (targetCamX - curPose.camX) * Math.min(1, dt * 3.5);
        curPose.camY += (targetCamY - curPose.camY) * Math.min(1, dt * 3.5);
        camera.position.x = curPose.camX;
        camera.position.y = curPose.camY;
        camera.lookAt(0, 0, 0);

        const vFovRad = THREE.MathUtils.degToRad(camera.fov);
        const frustumH = 2 * Math.tan(vFovRad * 0.5) * camera.position.z;
        const frustumW = frustumH * camera.aspect;

        const worldX = (curPose.x - 0.5) * frustumW;
        const worldY = -(curPose.y - 0.5) * frustumH;
        const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.05;

        placeGroup.position.set(worldX, worldY + floatY, 0);
        placeGroup.scale.setScalar(curPose.scale);
        placeGroup.rotation.set(
          THREE.MathUtils.degToRad(curPose.pitch),
          0,
          THREE.MathUtils.degToRad(curPose.roll)
        );

        // Smooth pointer / idle Lissajous volumetric light orbit
        if (!pointerActive) {
          pointerNdc.set(
            curPose.x * 2 - 1 + Math.cos(elapsed * 0.48) * 0.30,
            -(curPose.y * 2 - 1) + Math.sin(elapsed * 0.64) * 0.24 + 0.08
          );
        }
        pointerSmooth.lerp(pointerNdc, Math.min(1, dt * 5.8));
        pointerVel.multiplyScalar(Math.exp(-dt * 8.0));
        hoverSmooth += ((pointerActive ? 1 : 0) - hoverSmooth) * Math.min(1, dt * 4.5);
        pointerImpulse *= Math.exp(-dt * 3.8);

        dotUniforms.uHoverBoost.value = hoverSmooth;
        dotUniforms.uPointerVel.value.copy(pointerVel);
        dotUniforms.uPointerImpulse.value = pointerActive ? Math.max(0.38, pointerImpulse) : 0;

        raycaster.setFromCamera(pointerSmooth, camera);
        if (raycaster.ray.intersectPlane(lightPlane, hitLight)) {
          dotUniforms.uLight.value.copy(hitLight);
          lightOrb.position.copy(hitLight);
        }
        if (pointerActive && raycaster.ray.intersectPlane(cursorPlane, hitWorld)) {
          dotUniforms.uPointerWorld.value.copy(hitWorld);
        } else {
          dotUniforms.uPointerWorld.value.set(99, 99, 99);
        }

        // Cursor-gaze turntable rotation: graceful sculptural sway for the 3D Turq Emblem
        // in Hero/Finale so the interwoven logo silhouette + thick side walls stay unmistakably clear,
        // and full continuous orbital spin for Shield, Guardrails, Network, and scroll transitions
        const gazeX = pointerActive ? pointerSmooth.x * 0.34 : 0;
        const gazeY = pointerActive ? -pointerSmooth.y * 0.22 : 0;
        const isLogoShowcase =
          activeShape === 'lattice' &&
          (target.chapter === 'hero' || target.chapter === 'start');
        if (!reducedMotion) {
          if (isLogoShowcase) {
            spinGroup.rotation.y = curPose.yaw + Math.sin(elapsed * 0.58) * 0.38 + gazeX;
            spinGroup.rotation.x = gazeY + Math.cos(elapsed * 0.44) * 0.11;
          } else {
            spinGroup.rotation.y = curPose.yaw + elapsed * 0.20 + gazeX;
            spinGroup.rotation.x = gazeY + Math.sin(elapsed * 0.38) * 0.06;
          }
        } else {
          spinGroup.rotation.y = isLogoShowcase ? 0.22 : curPose.yaw + 0.35;
          spinGroup.rotation.x = 0.08;
        }

        // Periodic diagonal shine sweep across the moving sculpture
        const shineCycle = (elapsed % 5.6) / 5.6;
        dotUniforms.uShine.value = worldX * 0.72 + worldY * 0.58 - 2.2 + shineCycle * 4.4;
        dotUniforms.uGlint.value = Math.max(0, Math.sin(elapsed * 1.55)) * 0.92;

        renderer.render(scene, camera);
      }

      cancelPending = scheduleNext(tick);
    };

    renderer.render(scene, camera);
    cancelPending = scheduleNext(tick);

    return () => {
      disposed = true;
      if (cancelPending) cancelPending();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      if (renderer) {
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
      dotGeo.dispose();
      dotMat.dispose();
      lightGeo.dispose();
      lightMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
    };
  }, [controlRef]);

  return (
    <div
      ref={containerRef}
      data-testid="turq-particle-stage"
      data-phase={phase}
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {phase === 'fallback' && (
        <div className="absolute inset-0 flex items-center justify-end pr-16 opacity-35">
          <svg viewBox="0 0 320 320" className="w-80 h-80 text-[#2DD4BF]" fill="none">
            <polygon
              points="160,24 278,92 278,228 160,296 42,228 42,92"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeDasharray="3 5"
            />
            <circle cx="160" cy="160" r="128" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="2 6" />
          </svg>
        </div>
      )}
    </div>
  );
}
