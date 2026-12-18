import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import {
  CHAPTER_POSES,
  dampFactor,
  hasPoseSettled,
  resolveResponsiveCamera,
  sampleChapterPose,
  VAULT_LAYER_NAMES,
  type VaultLayerName,
} from '../lib/choreography';
import { GLTFMeshGpuInstancingPlugin } from '../lib/gpuInstancingPlugin';
import { SITE } from '../data/site';

interface VaultCanvasProps {
  targetProgress: number;
  dimmed?: boolean;
  onModelReady?: () => void;
  onModelError?: () => void;
}

declare global {
  interface Window {
    __turqVault?: {
      ready: boolean;
      progress: number;
      isSoftwareGl: boolean;
      layersBound: number;
      isAnimating: boolean;
    };
  }
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      if (/SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(renderer)) {
        return true;
      }
    }
    const basicRenderer = String(gl.getParameter(gl.RENDERER) || '');
    return /SwiftShader|llvmpipe|Software/i.test(basicRenderer);
  } catch {
    return false;
  }
}

function createStudioFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      8,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.20)');
    grad.addColorStop(0.32, 'rgba(18, 28, 44, 0.24)');
    grad.addColorStop(0.7, 'rgba(7, 9, 13, 0.06)');
    grad.addColorStop(1, 'rgba(7, 9, 13, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function VaultCanvas({
  targetProgress,
  dimmed = false,
  onModelReady,
  onModelError,
}: VaultCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(targetProgress);
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const onModelReadyRef = useRef(onModelReady);
  const onModelErrorRef = useRef(onModelError);

  onModelReadyRef.current = onModelReady;
  onModelErrorRef.current = onModelError;

  // Wake the on-demand render loop ONLY when scroll progress actually changes
  useEffect(() => {
    const prev = targetProgressRef.current;
    targetProgressRef.current = targetProgress;
    if (Math.abs(targetProgress - prev) > 1e-6) {
      wakeLoopRef.current?.();
    }
  }, [targetProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let modelLoaded = false;
    let animating = false;

    // Probe software WebGL once via a tiny temporary canvas before creating renderer
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    const isSoftwareGl = probeGl ? detectSoftwareGl(probeGl) : false;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const getSize = () => ({
      width: Math.max(container.clientWidth || window.innerWidth, 1),
      height: Math.max(container.clientHeight || window.innerHeight, 1),
    });

    const initialSize = getSize();
    renderer.setSize(initialSize.width, initialSize.height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio PBR environment reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(
      34,
      initialSize.width / initialSize.height,
      0.08,
      60,
    );

    // Three-point cleanroom studio lighting + steady core accent light
    const hemiLight = new THREE.HemisphereLight(0xcbe2f8, 0x0b101b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.35);
    keyLight.position.set(4.8, 6.2, 4.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      const d = 3.6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.1);
    rimLight.position.set(-4.5, 3.2, -3.6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xb8c7dd, 1.05);
    fillLight.position.set(-3.4, -1.2, 3.8);
    scene.add(fillLight);

    const coreLight = new THREE.PointLight(0x38bdf8, 1.2, 5.5, 2);
    coreLight.position.set(0, 0.25, 0);
    scene.add(coreLight);

    // Subtle grounded studio halo disc beneath monolith
    const floorTex = createStudioFloorTexture();
    const floorGeo = new THREE.CircleGeometry(2.6, 48);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const floorHalo = new THREE.Mesh(floorGeo, floorMat);
    floorHalo.rotation.x = -Math.PI / 2;
    floorHalo.position.y = -0.92;
    scene.add(floorHalo);

    // Root container for loaded GLB model
    const vaultPivot = new THREE.Group();
    vaultPivot.name = 'TurqVaultPivot';
    scene.add(vaultPivot);

    // Layer references & original local coordinates
    const layerNodes = new Map<VaultLayerName, { node: THREE.Object3D; baseY: number }>();
    const boltNodes: Array<{ node: THREE.Object3D; baseY: number; baseRotY: number }> = [];

    // Scratch vectors outside render loop (zero per-frame allocations)
    const camPosCurrent = new THREE.Vector3(...CHAPTER_POSES[0].cameraPos);
    const camPosTarget = new THREE.Vector3(...CHAPTER_POSES[0].cameraPos);
    const lookCurrent = new THREE.Vector3(...CHAPTER_POSES[0].cameraTarget);
    const lookTarget = new THREE.Vector3(...CHAPTER_POSES[0].cameraTarget);

    let currentProgress = targetProgressRef.current;
    let lastTimestamp = performance.now();

    const applyExactPose = (progress: number, size: { width: number; height: number }) => {
      const pose = sampleChapterPose(progress);
      const framed = resolveResponsiveCamera(pose, size);

      vaultPivot.position.set(0, 0, 0);
      vaultPivot.rotation.set(
        pose.vaultRotation[0],
        pose.vaultRotation[1],
        pose.vaultRotation[2],
      );

      for (const name of VAULT_LAYER_NAMES) {
        const entry = layerNodes.get(name);
        if (entry) {
          entry.node.position.y = entry.baseY + pose.layerY[name];
        }
      }

      for (let i = 0; i < boltNodes.length; i++) {
        const bolt = boltNodes[i];
        bolt.node.position.y = bolt.baseY + pose.boltLift;
        bolt.node.rotation.y = bolt.baseRotY + pose.boltSpin;
      }

      coreLight.intensity = pose.accentGlow;
      coreLight.position.y = 0.16 + pose.layerY.Layer3A_MLDSA65_SiliconCore;

      camPosTarget.set(...framed.cameraPos);
      lookTarget.set(...framed.cameraTarget);
      camPosCurrent.copy(camPosTarget);
      lookCurrent.copy(lookTarget);

      camera.fov = framed.fov;
      camera.aspect = size.width / size.height;
      camera.position.copy(camPosCurrent);
      camera.lookAt(lookCurrent);
      camera.updateProjectionMatrix();
    };

    applyExactPose(currentProgress, initialSize);

    /**
     * Advances the 3D scene toward targetProgress during transitions.
     * Returns true as soon as the pose has settled within sub-pixel tolerance
     * so the on-demand render loop can stop completely at rest.
     */
    const stepScene = (dt: number, immediate = false): boolean => {
      const size = getSize();

      if (immediate) {
        currentProgress = targetProgressRef.current;
        applyExactPose(currentProgress, size);
        if (window.__turqVault) {
          window.__turqVault.progress = currentProgress;
        }
        return true;
      }

      const smooth = dampFactor(isSoftwareGl ? 15.0 : 12.5, dt);
      currentProgress += (targetProgressRef.current - currentProgress) * smooth;

      const pose = sampleChapterPose(currentProgress);
      const framed = resolveResponsiveCamera(pose, size);

      vaultPivot.position.set(0, 0, 0);
      vaultPivot.rotation.set(
        pose.vaultRotation[0],
        pose.vaultRotation[1],
        pose.vaultRotation[2],
      );

      for (const name of VAULT_LAYER_NAMES) {
        const entry = layerNodes.get(name);
        if (entry) {
          entry.node.position.y = entry.baseY + pose.layerY[name];
        }
      }

      for (let i = 0; i < boltNodes.length; i++) {
        const bolt = boltNodes[i];
        bolt.node.position.y = bolt.baseY + pose.boltLift;
        bolt.node.rotation.y = bolt.baseRotY + pose.boltSpin;
      }

      coreLight.intensity = pose.accentGlow;
      coreLight.position.y = 0.16 + pose.layerY.Layer3A_MLDSA65_SiliconCore;

      camPosTarget.set(...framed.cameraPos);
      lookTarget.set(...framed.cameraTarget);

      camPosCurrent.lerp(camPosTarget, smooth);
      lookCurrent.lerp(lookTarget, smooth);

      if (Math.abs(camera.fov - framed.fov) > 0.002) {
        camera.fov += (framed.fov - camera.fov) * smooth;
        camera.updateProjectionMatrix();
      }

      camera.position.copy(camPosCurrent);
      camera.lookAt(lookCurrent);

      const settled = hasPoseSettled(
        currentProgress,
        targetProgressRef.current,
        camPosCurrent.distanceToSquared(camPosTarget),
        lookCurrent.distanceToSquared(lookTarget),
        camera.fov - framed.fov,
      );

      if (settled) {
        currentProgress = targetProgressRef.current;
        applyExactPose(currentProgress, size);
      }

      if (window.__turqVault) {
        window.__turqVault.progress = currentProgress;
      }

      return settled;
    };

    // On-demand render loop management: 0 frames rendered when vault is at rest
    let softwareTimer: number | null = null;
    let rafId: number | null = null;

    const setAnimatingFlag = (next: boolean) => {
      animating = next;
      if (window.__turqVault) {
        window.__turqVault.isAnimating = next;
      }
    };

    const stopLoop = () => {
      if (!animating) return;
      setAnimatingFlag(false);
      if (isSoftwareGl) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (softwareTimer !== null) {
          window.clearTimeout(softwareTimer);
          softwareTimer = null;
        }
      } else {
        gsap.ticker.remove(onGsapTick);
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext();
      if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed || !animating) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
              gl.deleteSync(sync);
              softwareTimer = window.setTimeout(cb, 24);
            } else {
              softwareTimer = window.setTimeout(poll, 16);
            }
          };
          softwareTimer = window.setTimeout(poll, 16);
          return;
        }
      }
      softwareTimer = window.setTimeout(cb, 36);
    };

    const runSoftwareLoop = () => {
      if (disposed || !animating) return;
      const now = performance.now();
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      if (!document.hidden) {
        const settled = stepScene(dt, false);
        renderer.render(scene, camera);
        if (settled) {
          stopLoop();
          return;
        }
      }

      afterDraw(() => {
        if (!disposed && animating) {
          rafId = window.requestAnimationFrame(runSoftwareLoop);
        }
      });
    };

    const onGsapTick = (_time: number, deltaMs: number) => {
      if (disposed || !animating || document.hidden) return;
      const dt = Math.min(deltaMs / 1000, 0.1);
      const settled = stepScene(dt, false);
      renderer.render(scene, camera);
      if (settled) {
        stopLoop();
      }
    };

    const wakeLoop = () => {
      if (disposed || !modelLoaded) return;
      if (animating) return;
      setAnimatingFlag(true);
      lastTimestamp = performance.now();
      if (isSoftwareGl) {
        rafId = window.requestAnimationFrame(runSoftwareLoop);
      } else {
        gsap.ticker.add(onGsapTick);
      }
    };

    wakeLoopRef.current = wakeLoop;

    // Load GLB model with EXT_mesh_gpu_instancing support
    const loader = new GLTFLoader();
    loader.register((parser) => new GLTFMeshGpuInstancingPlugin(parser));

    loader.load(
      SITE.modelPath,
      (gltf) => {
        if (disposed) return;

        const model = gltf.scene;

        // Center horizontally and align vertical origin to the assembled monolith center (Y = 0.52)
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.set(-center.x, -0.52, -center.z);

        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.castShadow = !isSoftwareGl;
            mesh.receiveShadow = !isSoftwareGl;

            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const mat of materials) {
              if (mat && 'envMapIntensity' in mat) {
                const std = mat as THREE.MeshStandardMaterial;
                std.envMapIntensity = 1.35;
                if (std.metalness > 0.65 && std.roughness > 0.35) {
                  std.roughness = Math.max(0.28, std.roughness - 0.06);
                }
              }
            }
          }

          if (VAULT_LAYER_NAMES.includes(obj.name as VaultLayerName)) {
            layerNodes.set(obj.name as VaultLayerName, {
              node: obj,
              baseY: obj.position.y,
            });
          } else if (obj.name === 'TorxBolt') {
            boltNodes.push({
              node: obj,
              baseY: obj.position.y,
              baseRotY: obj.rotation.y,
            });
          }
        });

        vaultPivot.add(model);
        modelLoaded = true;

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        window.__turqVault = {
          ready: true,
          progress: targetProgressRef.current,
          isSoftwareGl,
          layersBound: layerNodes.size,
          isAnimating: false,
        };

        // Render one exact static frame at rest; do not start any idle loop
        stepScene(0, true);
        renderer.render(scene, camera);
        onModelReadyRef.current?.();
      },
      undefined,
      () => {
        if (!disposed) {
          onModelErrorRef.current?.();
        }
      },
    );

    const onResize = () => {
      if (disposed) return;
      const size = getSize();
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size.width, size.height, false);
      if (modelLoaded) {
        stepScene(0, !animating);
        renderer.render(scene, camera);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
    };

    const onContextRestored = () => {
      onResize();
    };

    window.addEventListener('resize', onResize, { passive: true });
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      disposed = true;
      wakeLoopRef.current = null;
      stopLoop();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if (!m) return;
            for (const key of Object.keys(m)) {
              const val = (m as unknown as Record<string, unknown>)[key];
              if (val && typeof val === 'object' && 'isTexture' in val) {
                (val as THREE.Texture).dispose();
              }
            }
            m.dispose();
          });
        }
      });

      floorTex.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-700 ease-out ${
        dimmed ? 'opacity-[0.14]' : 'opacity-100'
      }`}
    />
  );
}
