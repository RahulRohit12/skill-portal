import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import femaleAvatarUrl from '@interviewflowai/talking-avatar/avatars/female.glb?url';
import maleAvatarUrl from '@interviewflowai/talking-avatar/avatars/male.glb?url';
import { getSharedAudioContext } from '../../utils/audioUnlock';

export interface LiveInterviewerHandle {
  startTextLipSync: (text: string) => void;
  syncCharIndex: (charIndex: number) => void;
  stopLipSync: () => void;
  speakAudio: (audioBytes: ArrayBuffer, spokenTextHint?: string) => Promise<void>;
  stopAudio: () => void;
}

interface LiveInterviewerViewportProps {
  personaId: 'maya' | 'aarav';
  imageUrl: string;
  speaking: boolean;
  listening: boolean;
  thinking?: boolean;
  wordPulseCount: number;
  nodTrigger: number;
}

type VisemeKey =
  | 'sil'
  | 'PP'
  | 'FF'
  | 'TH'
  | 'DD'
  | 'kk'
  | 'CH'
  | 'SS'
  | 'RR'
  | 'aa'
  | 'E'
  | 'I'
  | 'O'
  | 'U';

interface PhonemeFrame {
  charIdx: number;
  viseme: VisemeKey;
  durationMs: number;
}

const ALL_VISEMES: VisemeKey[] = [
  'aa',
  'E',
  'I',
  'O',
  'U',
  'PP',
  'SS',
  'TH',
  'DD',
  'FF',
  'kk',
  'RR',
  'CH',
  'sil',
];

const ROCKETBOX_MORPH_MAP: Record<string, string[]> = {
  viseme_sil: ['viseme_sil'],
  viseme_PP: ['viseme_PP', 'h_expressions.MPB_Up_h', 'h_expressions.MPB_Down_h'],
  viseme_FF: ['viseme_FF', 'h_expressions.FV_h'],
  viseme_TH: ['viseme_TH', 'h_expressions.TD_I_h'],
  viseme_DD: ['viseme_DD', 'h_expressions.TD_I_h'],
  viseme_kk: ['viseme_kk', 'h_expressions.KG_h'],
  viseme_CH: ['viseme_CH', 'h_expressions.SH_CH_h'],
  viseme_SS: ['viseme_SS', 'h_expressions.S_h'],
  viseme_nn: ['viseme_nn', 'h_expressions.TD_I_h'],
  viseme_RR: ['viseme_RR', 'h_expressions.UH_OO_h'],
  viseme_aa: ['viseme_aa', 'h_expressions.AE_AA_h'],
  viseme_E: ['viseme_E', 'h_expressions.Ax_E_h'],
  viseme_I: ['viseme_I', 'h_expressions.TD_I_h'],
  viseme_O: ['viseme_O', 'h_expressions.AO_a_h'],
  viseme_U: ['viseme_U', 'h_expressions.UW_U_h'],
  eyeBlinkLeft: ['eyeBlinkLeft', 'h_expressions.LeyeClose_h'],
  eyeBlinkRight: ['eyeBlinkRight', 'h_expressions.ReyeClose_h'],
  eyeSquintLeft: ['eyeSquintLeft'],
  eyeSquintRight: ['eyeSquintRight'],
  eyeLookDownLeft: ['eyeLookDownLeft'],
  eyeLookDownRight: ['eyeLookDownRight'],
  eyeLookUpLeft: ['eyeLookUpLeft'],
  eyeLookUpRight: ['eyeLookUpRight'],
  eyeLookInLeft: ['eyeLookInLeft'],
  eyeLookInRight: ['eyeLookInRight'],
  eyeLookOutLeft: ['eyeLookOutLeft'],
  eyeLookOutRight: ['eyeLookOutRight'],
  browInnerUp: ['browInnerUp', 'h_expressions.LbrowUp_h', 'h_expressions.RbrowUp_h'],
  browOuterUpLeft: ['browOuterUpLeft'],
  browOuterUpRight: ['browOuterUpRight'],
  cheekSquintLeft: ['cheekSquintLeft'],
  cheekSquintRight: ['cheekSquintRight'],
  jawOpen: ['jawOpen', 'h_expressions.MouthOpen_h'],
  mouthPucker: ['mouthPucker', 'h_expressions.Kiss_h'],
  mouthFunnel: ['mouthFunnel'],
  mouthRollLower: ['mouthRollLower'],
  mouthClose: ['mouthClose'],
  mouthPressLeft: ['mouthPressLeft'],
  mouthPressRight: ['mouthPressRight'],
  mouthSmileLeft: ['mouthSmileLeft'],
  mouthSmileRight: ['mouthSmileRight'],
  mouthLowerDownLeft: ['mouthLowerDownLeft'],
  mouthLowerDownRight: ['mouthLowerDownRight'],
};

const VISEME_GAIN: Partial<Record<VisemeKey, number>> = {
  aa: 0.24,
  E: 0.30,
  I: 0.28,
  O: 0.26,
  U: 0.28,
  PP: 0.36,
  FF: 0.34,
  TH: 0.26,
  DD: 0.24,
  kk: 0.24,
  RR: 0.26,
  SS: 0.28,
  CH: 0.28,
};

function buildPhonemeTimeline(text: string): PhonemeFrame[] {
  const frames: PhonemeFrame[] = [];
  const lower = text.toLowerCase();
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];
    const next = lower[i + 1] || '';

    if (ch === '.' || ch === '?' || ch === '!') {
      frames.push({ charIdx: i, viseme: 'sil', durationMs: 220 });
      i += 1;
      continue;
    }
    if (ch === ',' || ch === ';' || ch === ':') {
      frames.push({ charIdx: i, viseme: 'sil', durationMs: 130 });
      i += 1;
      continue;
    }
    if (/\s/.test(ch)) {
      frames.push({ charIdx: i, viseme: 'sil', durationMs: 42 });
      i += 1;
      continue;
    }

    const pair = ch + next;
    if (pair === 'th') {
      frames.push({ charIdx: i, viseme: 'TH', durationMs: 75 });
      i += 2;
    } else if (pair === 'sh' || pair === 'ch') {
      frames.push({ charIdx: i, viseme: 'CH', durationMs: 80 });
      i += 2;
    } else if (pair === 'oo' || pair === 'ou' || pair === 'ow') {
      frames.push({ charIdx: i, viseme: 'O', durationMs: 95 });
      i += 2;
    } else if (pair === 'ee' || pair === 'ea') {
      frames.push({ charIdx: i, viseme: 'I', durationMs: 90 });
      i += 2;
    } else if ('pbm'.includes(ch)) {
      frames.push({ charIdx: i, viseme: 'PP', durationMs: 72 });
      i += 1;
    } else if ('fv'.includes(ch)) {
      frames.push({ charIdx: i, viseme: 'FF', durationMs: 72 });
      i += 1;
    } else if ('sz'.includes(ch)) {
      frames.push({ charIdx: i, viseme: 'SS', durationMs: 72 });
      i += 1;
    } else if ('tdnl'.includes(ch)) {
      frames.push({ charIdx: i, viseme: 'DD', durationMs: 65 });
      i += 1;
    } else if ('kgc'.includes(ch)) {
      frames.push({ charIdx: i, viseme: 'kk', durationMs: 68 });
      i += 1;
    } else if ('rw'.includes(ch)) {
      frames.push({ charIdx: i, viseme: ch === 'w' ? 'U' : 'RR', durationMs: 75 });
      i += 1;
    } else if (ch === 'a') {
      frames.push({ charIdx: i, viseme: 'aa', durationMs: 95 });
      i += 1;
    } else if (ch === 'e') {
      frames.push({ charIdx: i, viseme: 'E', durationMs: 88 });
      i += 1;
    } else if ('iy'.includes(ch)) {
      frames.push({ charIdx: i, viseme: 'I', durationMs: 85 });
      i += 1;
    } else if (ch === 'o') {
      frames.push({ charIdx: i, viseme: 'O', durationMs: 92 });
      i += 1;
    } else if (ch === 'u') {
      frames.push({ charIdx: i, viseme: 'U', durationMs: 90 });
      i += 1;
    } else {
      frames.push({ charIdx: i, viseme: 'E', durationMs: 68 });
      i += 1;
    }
  }

  return frames;
}

function enhanceSkinMaterial(mesh: THREE.Mesh, material: THREE.Material): THREE.Material {
  if (!(material instanceof THREE.MeshStandardMaterial) || material.roughnessMap) return material;
  if (!/^[fm]\d+_(head|body)$/.test(material.name)) return material;

  const phys = new THREE.MeshPhysicalMaterial();
  THREE.MeshStandardMaterial.prototype.copy.call(phys, material);
  phys.metalness = 0;
  phys.roughness = 0.82;
  phys.specularIntensity = 0.45;

  if (material.name.endsWith('_head')) {
    const skinned = mesh as THREE.SkinnedMesh;
    const skinIndex = mesh.geometry.getAttribute('skinIndex');
    const skinWeight = mesh.geometry.getAttribute('skinWeight');
    const eyeBones = new Set(
      skinned.skeleton?.bones.flatMap((b, idx) => (/eye$/i.test(b.name) ? [idx] : [])) ?? []
    );
    let eyeVerts = 0;
    if (skinIndex && skinWeight) {
      for (let v = 0; v < skinIndex.count; v++) {
        for (let k = 0; k < 4; k++) {
          if (eyeBones.has(skinIndex.getComponent(v, k)) && skinWeight.getComponent(v, k) > 0.5) {
            eyeVerts++;
            break;
          }
        }
      }
    }
    const isEyeMesh = !!skinIndex && eyeVerts > skinIndex.count / 2;
    phys.roughness = isEyeMesh ? 0.2 : 0.62;
    phys.specularIntensity = isEyeMesh ? 0.65 : 0.35;
    phys.clearcoat = isEyeMesh ? 0.28 : 0;
    phys.clearcoatRoughness = 0.12;
  }

  return phys;
}

function disposeSceneObject(obj: THREE.Object3D) {
  const disposable = new Set<{ dispose: () => void }>();
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (m.isMesh) {
      disposable.add(m.geometry);
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        if (!mat) continue;
        disposable.add(mat);
        for (const val of Object.values(mat)) {
          if (val instanceof THREE.Texture) disposable.add(val);
        }
      }
    }
  });
  for (const d of disposable) d.dispose();
}

/**
 * Direct Three.js 3D Talking Head Renderer:
 * - Zero network stall: instant 0ms phoneme-to-viseme lip-sync synchronized to SpeechSynthesis `onboundary`
 * - Genuine 3D head nods, breathing posture, eye blinks, eyebrows & specular PBR skin shading
 * - Optional HD AudioBuffer FFT spectral lip-sync mode
 */
export const LiveInterviewerViewport = forwardRef<LiveInterviewerHandle, LiveInterviewerViewportProps>(
  ({ personaId, imageUrl, speaking, listening, thinking = false, nodTrigger }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const [ready, setReady] = useState(false);
    const [webglError, setWebglError] = useState<string | null>(null);

    // Mutable animation refs read directly inside the 60fps Three.js loop
    const stateRef = useRef({
      speaking: false,
      listening: false,
      thinking: false,
      nodImpulse: 0,
      timeline: [] as PhonemeFrame[],
      cursorIdx: 0,
      cursorElapsedMs: 0,
      textLipSyncActive: false,
      audioPlaying: false,
    });

    const audioControlRef = useRef<{
      ctx: AudioContext | null;
      source: AudioBufferSourceNode | null;
      analyser: AnalyserNode | null;
      freqData: Uint8Array<ArrayBuffer> | null;
      htmlAudio: HTMLAudioElement | null;
      htmlBlobUrl: string | null;
      token: number;
    }>({
      ctx: null,
      source: null,
      analyser: null,
      freqData: null,
      htmlAudio: null,
      htmlBlobUrl: null,
      token: 0,
    });

    useEffect(() => {
      stateRef.current.speaking = speaking;
      if (!speaking && !audioControlRef.current.source) {
        stateRef.current.textLipSyncActive = false;
      }
    }, [speaking]);

    useEffect(() => {
      stateRef.current.listening = listening;
    }, [listening]);

    useEffect(() => {
      stateRef.current.thinking = thinking;
    }, [thinking]);

    useEffect(() => {
      if (nodTrigger > 0) {
        stateRef.current.nodImpulse = 1;
      }
    }, [nodTrigger]);

    const stopAudioPlayback = () => {
      const ac = audioControlRef.current;
      ac.token += 1;
      if (ac.source) {
        try {
          ac.source.stop();
          ac.source.disconnect();
        } catch {}
        ac.source = null;
      }
      if (ac.htmlAudio) {
        try {
          ac.htmlAudio.pause();
          ac.htmlAudio.src = '';
        } catch {}
        ac.htmlAudio = null;
      }
      if (ac.htmlBlobUrl) {
        try {
          URL.revokeObjectURL(ac.htmlBlobUrl);
        } catch {}
        ac.htmlBlobUrl = null;
      }
      ac.analyser = null;
      stateRef.current.audioPlaying = false;
    };

    useImperativeHandle(
      ref,
      () => ({
        startTextLipSync: (text: string) => {
          stopAudioPlayback();
          const st = stateRef.current;
          st.timeline = buildPhonemeTimeline(text);
          st.cursorIdx = 0;
          st.cursorElapsedMs = 0;
          st.textLipSyncActive = st.timeline.length > 0;
        },
        syncCharIndex: (charIndex: number) => {
          const st = stateRef.current;
          if (!st.timeline.length) return;
          const found = st.timeline.findIndex((f) => f.charIdx >= charIndex);
          if (found >= 0) {
            st.cursorIdx = found;
            st.cursorElapsedMs = 0;
          }
        },
        stopLipSync: () => {
          const st = stateRef.current;
          st.textLipSyncActive = false;
          st.timeline = [];
          st.cursorIdx = 0;
          stopAudioPlayback();
        },
        speakAudio: async (audioBytes: ArrayBuffer, spokenTextHint?: string) => {
          stopAudioPlayback();
          const st = stateRef.current;
          st.textLipSyncActive = false;

          const ac = audioControlRef.current;
          const myToken = ++ac.token;
          const ctx = getSharedAudioContext();
          ac.ctx = ctx;

          if (ctx.state !== 'running') {
            try {
              await ctx.resume();
            } catch {}
          }

          // Play via Web Audio analyser when AudioContext is running (pre-unlocked on click)
          if (ctx.state === 'running') {
            const decoded = await ctx.decodeAudioData(audioBytes.slice(0));
            if (myToken !== ac.token) return;

            const src = ctx.createBufferSource();
            src.buffer = decoded;
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.55;
            src.connect(analyser);
            analyser.connect(ctx.destination);

            ac.source = src;
            ac.analyser = analyser;
            ac.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
            st.audioPlaying = true;

            await new Promise<void>((resolve) => {
              let done = false;
              const finish = () => {
                if (done) return;
                done = true;
                window.clearTimeout(safetyTimer);
                if (ac.source === src) {
                  ac.source = null;
                  ac.analyser = null;
                  st.audioPlaying = false;
                }
                resolve();
              };
              const safetyMs = Math.max(2500, Math.ceil((decoded.duration || 4) * 1000) + 1800);
              const safetyTimer = window.setTimeout(finish, safetyMs);
              src.onended = finish;
              try {
                src.start();
              } catch {
                finish();
              }
            });
            return;
          }

          // Backup HTML5 Audio playback + text phoneme lip-sync if AudioContext stayed suspended
          const view = new Uint8Array(audioBytes);
          const isWav = view[0] === 0x52 && view[1] === 0x49 && view[2] === 0x46 && view[3] === 0x46;
          const blob = new Blob([audioBytes], { type: isWav ? 'audio/wav' : 'audio/mpeg' });
          const url = URL.createObjectURL(blob);
          const el = new Audio(url);
          el.volume = 1;
          ac.htmlAudio = el;
          ac.htmlBlobUrl = url;

          if (spokenTextHint) {
            st.timeline = buildPhonemeTimeline(spokenTextHint);
            st.cursorIdx = 0;
            st.cursorElapsedMs = 0;
            st.textLipSyncActive = st.timeline.length > 0;
          }

          await new Promise<void>((resolve, reject) => {
            let done = false;
            const cleanup = (failed = false) => {
              if (done) return;
              done = true;
              window.clearTimeout(safetyTimer);
              st.textLipSyncActive = false;
              st.audioPlaying = false;
              if (ac.htmlAudio === el) ac.htmlAudio = null;
              if (ac.htmlBlobUrl === url) {
                URL.revokeObjectURL(url);
                ac.htmlBlobUrl = null;
              }
              if (failed) reject(new Error('HTMLAudio playback blocked'));
              else resolve();
            };
            const safetyTimer = window.setTimeout(() => cleanup(false), 45000);
            el.onloadedmetadata = () => {
              if (Number.isFinite(el.duration) && el.duration > 0) {
                st.audioPlaying = true;
              }
            };
            el.onended = () => cleanup(false);
            el.onerror = () => cleanup(true);
            el.play().catch(() => cleanup(true));
          });
        },
        stopAudio: () => {
          stateRef.current.textLipSyncActive = false;
          stopAudioPlayback();
        },
      }),
      []
    );

    // Three.js Scene + Dynamic Persona GLB Loader + 60fps Animation Loop
    const sceneRefs = useRef<{
      loadAvatar: (url: string) => void;
    } | null>(null);

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      let disposed = false;
      let rafId = 0;
      let renderer: THREE.WebGLRenderer;

      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch (err: any) {
        setWebglError(err?.message || 'WebGL unavailable');
        return undefined;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.98;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      Object.assign(renderer.domElement.style, {
        display: 'block',
        width: '100%',
        height: '100%',
      });
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 15);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.38;

      RectAreaLightUniformsLib.init();
      const keyLight = new THREE.RectAreaLight(0xfff1dc, 4.2, 0.85, 1.15);
      const fillLight = new THREE.RectAreaLight(0xe6f0ff, 1.25, 1.3, 1.5);
      scene.add(keyLight, fillLight);

      let modelRoot: THREE.Object3D | null = null;
      let baseModelY = 0;
      let faceMeshes: THREE.Mesh[] = [];
      let faceCenter = new THREE.Vector3(0, 1.62, 0);
      let headBone: THREE.Bone | null = null;
      let neckBone: THREE.Bone | null = null;
      let eyeBones: THREE.Bone[] = [];
      let restHeadQuat = new THREE.Quaternion();
      let restNeckQuat = new THREE.Quaternion();
      const eyeRestQuats = new Map<THREE.Bone, THREE.Quaternion>();
      let smileMorphTargets: Array<{ mesh: THREE.Mesh; idx: number }> = [];
      let loadToken = 0;
      let blinkAt = -1;
      let nextBlinkAt = 2.1;
      let browLevel = 0.05;
      let headPitch = 0;
      let headYaw = 0;
      let headRoll = 0;
      let eyePitch = 0;
      let eyeYaw = 0;
      let pointerLookX = 0;
      let pointerLookY = 0;
      let saccadeX = 0;
      let saccadeY = 0;
      let nextSaccadeAt = 1.8;

      const onPointerMove = (ev: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.42;
        const nx = THREE.MathUtils.clamp((ev.clientX - cx) / (window.innerWidth * 0.45), -1, 1);
        const ny = THREE.MathUtils.clamp((ev.clientY - cy) / (window.innerHeight * 0.45), -1, 1);
        pointerLookX = nx;
        pointerLookY = ny;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);

      const frameCamera = () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;

        const fovHalfTan = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        // Keep head & shoulders crisp and centered across both narrow mobile screens and wide desktop panels
        const span =
          camera.aspect < 1.15
            ? Math.max(0.37, 0.36 / Math.max(0.75, camera.aspect))
            : Math.max(0.41, 0.31 / Math.max(0.5, camera.aspect));
        const dist = span / fovHalfTan;
        camera.far = Math.max(10, dist + 2);
        camera.updateProjectionMatrix();
        const yOffset = camera.aspect < 1.15 ? 0.015 : 0.025;
        camera.position.set(faceCenter.x, faceCenter.y + yOffset, faceCenter.z + dist);
        camera.lookAt(faceCenter.x, faceCenter.y - 0.012, faceCenter.z);
      };

      const loadAvatar = (url: string) => {
        const myLoad = ++loadToken;
        setReady(false);
        loader.load(
          url,
          (gltf) => {
            if (disposed || myLoad !== loadToken) {
              disposeSceneObject(gltf.scene);
              return;
            }
            if (modelRoot) {
              scene.remove(modelRoot);
              disposeSceneObject(modelRoot);
            }
            const root = gltf.scene;
            modelRoot = root;
            baseModelY = root.position.y;
            faceMeshes = [];
            headBone = null;
            neckBone = null;
            eyeBones = [];
            eyeRestQuats.clear();
            smileMorphTargets = [];
            scene.add(root);

            const oldMats = new Set<THREE.Material>();
            const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            root.traverse((obj) => {
              if ((obj as THREE.Bone).isBone) {
                const b = obj as THREE.Bone;
                const bn = b.name.toLowerCase();
                if (!headBone && /(?:^|[_\s:.])head$/i.test(b.name)) {
                  headBone = b;
                  restHeadQuat = b.quaternion.clone();
                } else if (!neckBone && /(?:^|[_\s:.])neck$/i.test(b.name)) {
                  neckBone = b;
                  restNeckQuat = b.quaternion.clone();
                } else if (/eye$/i.test(b.name) || bn.includes('lefteye') || bn.includes('righteye')) {
                  if (!eyeBones.includes(b)) {
                    eyeBones.push(b);
                    eyeRestQuats.set(b, b.quaternion.clone());
                  }
                }
              }
              const m = obj as THREE.Mesh;
              if (!m.isMesh) return;
              if (m.morphTargetDictionary) {
                faceMeshes.push(m);
                for (const [mName, mIdx] of Object.entries(m.morphTargetDictionary)) {
                  if (/smile/i.test(mName)) {
                    smileMorphTargets.push({ mesh: m, idx: mIdx });
                  }
                }
              }
              const swap = (mat: THREE.Material) => {
                const enh = enhanceSkinMaterial(m, mat);
                if (enh !== mat) oldMats.add(mat);
                return enh;
              };
              m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material);
              for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
                if (mat instanceof THREE.MeshStandardMaterial) {
                  for (const tex of [mat.map, mat.normalMap, mat.roughnessMap]) {
                    if (tex) tex.anisotropy = maxAniso;
                  }
                }
              }
            });
            for (const old of oldMats) old.dispose();

            root.updateMatrixWorld(true);
            const faceBox = new THREE.Box3();
            const tmp = new THREE.Vector3();
            for (const fm of faceMeshes) {
              for (const stdName of ['eyeBlinkLeft', 'eyeBlinkRight', 'jawOpen']) {
                for (const tgt of ROCKETBOX_MORPH_MAP[stdName] || []) {
                  const idx = fm.morphTargetDictionary?.[tgt] ?? -1;
                  const attr = fm.geometry.morphAttributes.position?.[idx];
                  if (attr) {
                    for (let v = 0; v < attr.count; v++) {
                      if (Math.abs(attr.getX(v)) + Math.abs(attr.getY(v)) + Math.abs(attr.getZ(v)) > 1e-4) {
                        faceBox.expandByPoint(fm.localToWorld(fm.getVertexPosition(v, tmp)));
                      }
                    }
                  }
                }
              }
            }
            if (!faceBox.isEmpty()) {
              faceCenter = faceBox.getCenter(new THREE.Vector3());
            } else {
              const headBone = root.getObjectByName('Head');
              if (headBone) {
                faceCenter = headBone.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.05, 0));
              }
            }

            keyLight.position.copy(faceCenter).add(new THREE.Vector3(-0.75, 0.5, 1.2));
            keyLight.lookAt(faceCenter);
            fillLight.position.copy(faceCenter).add(new THREE.Vector3(0.9, 0.15, 1.0));
            fillLight.lookAt(faceCenter);
            frameCamera();
            setReady(true);
          },
          undefined,
          (err: any) => {
            if (!disposed) setWebglError(err?.message || 'Unable to load 3D model');
          }
        );
      };

      sceneRefs.current = { loadAvatar };
      loadAvatar(personaId === 'aarav' ? maleAvatarUrl : femaleAvatarUrl);

      const resizeObs = new ResizeObserver(frameCamera);
      resizeObs.observe(container);
      frameCamera();

      const setMorphSmooth = (stdName: string, targetVal: number, maxStep: number) => {
        for (const key of ROCKETBOX_MORPH_MAP[stdName] || [stdName]) {
          for (const fm of faceMeshes) {
            const idx = fm.morphTargetDictionary?.[key];
            const inf = fm.morphTargetInfluences;
            if (idx === undefined || !inf) continue;
            inf[idx] += THREE.MathUtils.clamp(targetVal - inf[idx], -maxStep, maxStep);
          }
        }
      };

      const setMorphLerp = (stdName: string, targetVal: number, alpha: number) => {
        for (const key of ROCKETBOX_MORPH_MAP[stdName] || [stdName]) {
          for (const fm of faceMeshes) {
            const idx = fm.morphTargetDictionary?.[key];
            const inf = fm.morphTargetInfluences;
            if (idx === undefined || !inf) continue;
            inf[idx] = THREE.MathUtils.lerp(inf[idx], targetVal, alpha);
          }
        }
      };

      const clock = new THREE.Clock();

      const tick = () => {
        if (disposed) return;
        const dtSec = Math.min(clock.getDelta(), 0.05);
        const dtMs = dtSec * 1000;
        const t = clock.elapsedTime;
        const st = stateRef.current;

        const targetVisemes: Partial<Record<VisemeKey, number>> = {};
        let isSpeakingNow = false;

        // 1. Zero-latency phoneme timeline (live browser SpeechSynthesis + onboundary lock)
        if (st.textLipSyncActive && st.timeline.length > 0) {
          isSpeakingNow = true;
          st.cursorElapsedMs += dtMs;
          const cur = st.timeline[st.cursorIdx];
          if (cur && st.cursorElapsedMs >= cur.durationMs) {
            st.cursorElapsedMs = 0;
            if (st.cursorIdx + 1 < st.timeline.length) {
              st.cursorIdx += 1;
            } else {
              // Loop subtle last syllables cleanly until onend stops speech
              st.cursorIdx = Math.max(0, st.timeline.length - 4);
            }
          }
          const active = st.timeline[st.cursorIdx];
          const next = st.timeline[Math.min(st.timeline.length - 1, st.cursorIdx + 1)];
          if (active && active.viseme !== 'sil') {
            const blend = Math.min(1, st.cursorElapsedMs / Math.max(40, active.durationMs));
            const pulse = Math.sin(blend * Math.PI) * 0.35 + 0.65;
            targetVisemes[active.viseme] = pulse;
            if (next && next.viseme !== 'sil' && next.viseme !== active.viseme) {
              targetVisemes[next.viseme] = blend * 0.35;
            }
          }
        }
        // 2. HD Audio Buffer Web Audio spectral formant driver (sample-rate calibrated Hz bands)
        else if (st.audioPlaying && audioControlRef.current.analyser && audioControlRef.current.freqData) {
          const analyser = audioControlRef.current.analyser;
          const freq = audioControlRef.current.freqData;
          analyser.getByteFrequencyData(freq);
          const sampleRate = audioControlRef.current.ctx?.sampleRate || 44100;
          const binHz = sampleRate / analyser.fftSize;
          const loStart = Math.max(1, Math.floor(110 / binHz));
          const loEnd = Math.max(loStart + 2, Math.ceil(650 / binHz));
          const midEnd = Math.max(loEnd + 3, Math.ceil(2400 / binHz));
          const hiEnd = Math.min(freq.length - 1, Math.max(midEnd + 4, Math.ceil(6500 / binHz)));

          let low = 0;
          let mid = 0;
          let high = 0;
          for (let i = loStart; i < loEnd; i++) low += freq[i];
          for (let i = loEnd; i < midEnd; i++) mid += freq[i];
          for (let i = midEnd; i < hiEnd; i++) high += freq[i];
          const lowN = Math.min(1, low / (Math.max(1, loEnd - loStart) * 135));
          const midN = Math.min(1, mid / (Math.max(1, midEnd - loEnd) * 110));
          const highN = Math.min(1, high / (Math.max(1, hiEnd - midEnd) * 75));
          const totalEnergy = lowN * 0.45 + midN * 0.4 + highN * 0.15;

          if (totalEnergy > 0.045) {
            isSpeakingNow = true;
            const syllabicMod = 0.76 + 0.16 * Math.sin(t * 13);
            targetVisemes.aa = Math.min(0.38, lowN * 0.42 * syllabicMod);
            targetVisemes.O = Math.min(0.30, lowN * 0.26);
            targetVisemes.E = Math.min(0.36, midN * 0.40);
            targetVisemes.I = Math.min(0.28, midN * 0.28);
            targetVisemes.SS = Math.min(0.30, highN * 0.42);
            if (totalEnergy < 0.14) targetVisemes.PP = 0.26;
          }
        }
        // 2.5 Safety lip cadence whenever speaking flag is true without explicit stream cursor
        else if (st.speaking && !st.audioPlaying && !st.textLipSyncActive) {
          isSpeakingNow = true;
          const syll = 0.5 - 0.5 * Math.cos(t * 9.0);
          const alt = 0.5 - 0.5 * Math.sin(t * 6.4);
          targetVisemes.aa = syll * 0.24;
          targetVisemes.E = alt * 0.20;
          targetVisemes.O = Math.max(0, Math.sin(t * 5.0)) * 0.16;
        }

        // Apply mouth & jaw morphs smoothly at 60fps (subtle natural conversational motion)
        for (const v of ALL_VISEMES) {
          const gain = VISEME_GAIN[v] ?? 0.3;
          const val = (targetVisemes[v] ?? 0) * gain;
          const speed = dtMs / (v === 'PP' || v === 'FF' ? 60 : 88);
          setMorphSmooth(`viseme_${v}`, val, speed);
        }

        const vowelOpen = Math.max(
          targetVisemes.aa ?? 0,
          targetVisemes.E ?? 0,
          targetVisemes.I ?? 0,
          targetVisemes.O ?? 0,
          targetVisemes.U ?? 0
        );
        const jawAmount = Math.min(0.068, 0.068 * vowelOpen * (1 - (targetVisemes.PP ?? 0)));
        setMorphSmooth('jawOpen', jawAmount, dtMs / 90);
        setMorphSmooth('mouthLowerDownLeft', 0, dtMs / 90);
        setMorphSmooth('mouthLowerDownRight', 0, dtMs / 90);
        setMorphSmooth('mouthPucker', (targetVisemes.U ?? 0) * 0.28 + (targetVisemes.O ?? 0) * 0.18, dtMs / 100);
        setMorphSmooth('mouthFunnel', (targetVisemes.O ?? 0) * 0.18 + (targetVisemes.CH ?? 0) * 0.14, dtMs / 100);

        // Warm empathetic Duchenne smile + eye/cheek squint while welcoming & listening
        const smileTarget = st.thinking ? 0.08 : st.listening ? 0.28 : isSpeakingNow ? 0.16 : 0.22;
        setMorphLerp('mouthSmileLeft', smileTarget, 1 - Math.exp(-dtSec * 4.5));
        setMorphLerp('mouthSmileRight', smileTarget, 1 - Math.exp(-dtSec * 4.5));
        setMorphLerp('cheekSquintLeft', smileTarget * 0.65, 1 - Math.exp(-dtSec * 4));
        setMorphLerp('cheekSquintRight', smileTarget * 0.65, 1 - Math.exp(-dtSec * 4));
        setMorphLerp('eyeSquintLeft', smileTarget * 0.4, 1 - Math.exp(-dtSec * 4));
        setMorphLerp('eyeSquintRight', smileTarget * 0.4, 1 - Math.exp(-dtSec * 4));
        for (const sm of smileMorphTargets) {
          const inf = sm.mesh.morphTargetInfluences;
          if (inf) inf[sm.idx] = THREE.MathUtils.lerp(inf[sm.idx], smileTarget, 1 - Math.exp(-dtSec * 4));
        }

        // Eye blinking + expressive eyebrows
        if (t >= nextBlinkAt) {
          blinkAt = t;
          const range = st.thinking ? [1.5, 3.4] : isSpeakingNow ? [1.9, 4.2] : [2.5, 5.2];
          nextBlinkAt = t + 0.17 + range[0] + Math.random() * (range[1] - range[0]);
        }
        const blinkElapsed = (t - blinkAt) / 0.17;
        const blinkWeight =
          blinkElapsed >= 1 ? 0 : blinkElapsed < 0.35 ? blinkElapsed / 0.35 : 1 - (blinkElapsed - 0.35) / 0.65;
        setMorphLerp('eyeBlinkLeft', blinkWeight, 1);
        setMorphLerp('eyeBlinkRight', blinkWeight, 1);

        const browTarget = st.thinking ? 0.24 : st.listening ? 0.14 : isSpeakingNow ? 0.12 + 0.08 * vowelOpen : 0.06;
        browLevel += (browTarget - browLevel) * (1 - Math.exp(-dtMs / 300));
        setMorphLerp('browInnerUp', browLevel, 1 - Math.exp(-dtMs / 70));
        setMorphLerp('browOuterUpLeft', browLevel * 0.6, 1 - Math.exp(-dtMs / 80));
        setMorphLerp('browOuterUpRight', browLevel * 0.6, 1 - Math.exp(-dtMs / 80));

        // Realistic human gaze micro-saccades + ARKit eyeLook blendshapes + bone eye-to-eye lock
        if (t >= nextSaccadeAt) {
          nextSaccadeAt = t + 1.8 + Math.random() * 2.4;
          saccadeX = (Math.random() - 0.5) * 0.025;
          saccadeY = (Math.random() - 0.5) * 0.018;
        }
        const desiredEyeYaw = st.thinking
          ? 0.12 + saccadeX
          : pointerLookX * 0.11 + saccadeX;
        const desiredEyePitch = st.thinking
          ? -0.08 + saccadeY
          : pointerLookY * 0.07 + saccadeY;
        const eyeSmooth = 1 - Math.exp(-dtSec * 13);
        eyeYaw += (desiredEyeYaw - eyeYaw) * eyeSmooth;
        eyePitch += (desiredEyePitch - eyePitch) * eyeSmooth;

        // Drive both Eye bones AND ARKit eyeLook* morph targets for crisp visible eye contact!
        const lookUp = Math.max(0, -eyePitch * 3.2);
        const lookDown = Math.max(0, eyePitch * 3.2);
        const lookLeft = Math.max(0, -eyeYaw * 3.2);
        const lookRight = Math.max(0, eyeYaw * 3.2);
        setMorphLerp('eyeLookUpLeft', lookUp, 0.35);
        setMorphLerp('eyeLookUpRight', lookUp, 0.35);
        setMorphLerp('eyeLookDownLeft', lookDown, 0.35);
        setMorphLerp('eyeLookDownRight', lookDown, 0.35);
        setMorphLerp('eyeLookOutLeft', lookLeft, 0.35);
        setMorphLerp('eyeLookInRight', lookLeft, 0.35);
        setMorphLerp('eyeLookInLeft', lookRight, 0.35);
        setMorphLerp('eyeLookOutRight', lookRight, 0.35);

        const eyeDelta = new THREE.Quaternion().setFromEuler(new THREE.Euler(eyePitch, eyeYaw, 0, 'YXZ'));
        for (const eb of eyeBones) {
          const rest = eyeRestQuats.get(eb);
          if (rest) eb.quaternion.copy(rest).multiply(eyeDelta);
        }

        // Organic 3D head/neck pivot, breathing & attentive nods (pivoting at neck/head, NOT feet!)
        if (st.nodImpulse > 0) {
          st.nodImpulse = Math.max(0, st.nodImpulse - dtSec * 2.1);
        }
        const nodWave = st.nodImpulse > 0 ? Math.sin(st.nodImpulse * Math.PI) * 0.075 : 0;
        const targetPitch =
          (st.thinking
            ? -0.035
            : isSpeakingNow
            ? Math.sin(t * 2.1) * 0.032 + vowelOpen * 0.025
            : st.listening
            ? Math.sin(t * 1.1) * 0.015 + 0.015
            : Math.sin(t * 0.8) * 0.01) +
          nodWave +
          pointerLookY * 0.04;
        const targetYaw = st.thinking
          ? 0.065
          : isSpeakingNow
          ? Math.sin(t * 1.05) * 0.048 + pointerLookX * 0.045
          : st.listening
          ? 0.032 * Math.sin(t * 0.55) + pointerLookX * 0.06
          : pointerLookX * 0.04;
        const targetRoll = st.thinking
          ? -0.045
          : isSpeakingNow
          ? Math.cos(t * 0.9) * 0.028
          : st.listening
          ? -0.042
          : 0.012 * Math.sin(t * 0.4);

        const rotSmooth = 1 - Math.exp(-dtSec * 6.2);
        headPitch += (targetPitch - headPitch) * rotSmooth;
        headYaw += (targetYaw - headYaw) * rotSmooth;
        headRoll += (targetRoll - headRoll) * rotSmooth;

        if (neckBone || headBone) {
          if (neckBone) {
            const neckDelta = new THREE.Quaternion().setFromEuler(
              new THREE.Euler(headPitch * 0.35, headYaw * 0.35, headRoll * 0.35, 'YXZ')
            );
            neckBone.quaternion.copy(restNeckQuat).multiply(neckDelta);
          }
          if (headBone) {
            const headDelta = new THREE.Quaternion().setFromEuler(
              new THREE.Euler(headPitch * 0.65, headYaw * 0.65, headRoll * 0.65, 'YXZ')
            );
            headBone.quaternion.copy(restHeadQuat).multiply(headDelta);
          }
          if (modelRoot) {
            modelRoot.position.y = baseModelY + Math.sin(t * 1.55) * 0.0024;
          }
        } else if (modelRoot) {
          modelRoot.rotation.set(headPitch * 0.35, headYaw * 0.7, headRoll * 0.45);
          modelRoot.position.y = baseModelY + Math.sin(t * 1.55) * 0.0024;
        }

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        window.removeEventListener('pointermove', onPointerMove);
        cancelAnimationFrame(rafId);
        resizeObs.disconnect();
        stopAudioPlayback();
        audioControlRef.current.ctx = null;
        if (modelRoot) disposeSceneObject(modelRoot);
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }, []);

    // Swap Male / Female 3D GLB model cleanly when persona changes
    const prevPersonaRef = useRef(personaId);
    useEffect(() => {
      if (prevPersonaRef.current === personaId) return;
      prevPersonaRef.current = personaId;
      sceneRefs.current?.loadAvatar(personaId === 'aarav' ? maleAvatarUrl : femaleAvatarUrl);
    }, [personaId]);

    return (
      <div className="relative w-full h-full overflow-hidden select-none bg-[#0b0b0d]">
        {/* Realistic modern Bengaluru glass-office depth studio backdrop (charcoal matte, zero neon glare) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 72% 66% at 50% 42%, rgba(44, 46, 52, 0.42) 0%, rgba(16, 16, 19, 0.94) 64%, #09090b 100%)',
          }}
        />
        {/* Subtle acoustic wall slat & frosted conference glass depth panels */}
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px), radial-gradient(circle at 76% 24%, rgba(245, 196, 130, 0.10), transparent 44%), radial-gradient(circle at 22% 38%, rgba(255, 255, 255, 0.05), transparent 48%)',
            backgroundSize: '44px 100%, 100% 100%, 100% 100%',
          }}
        />
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
            speaking ? 'opacity-90' : 'opacity-40'
          }`}
          style={{
            background:
              'radial-gradient(circle at 30% 34%, rgba(245, 196, 130, 0.10), transparent 52%), radial-gradient(circle at 74% 32%, rgba(212, 212, 216, 0.07), transparent 46%)',
          }}
        />

        {!webglError ? (
          <div ref={containerRef} className="relative w-full h-full" />
        ) : (
          <div className="relative w-full h-full flex flex-col items-center justify-center gap-3 p-6">
            <div
              className={`w-36 h-36 rounded-full p-1 transition-all duration-300 ${
                speaking
                  ? 'ring-4 ring-amber-400/70 shadow-2xl shadow-amber-500/15 scale-105'
                  : listening
                  ? 'ring-2 ring-emerald-500/60'
                  : 'ring-1 ring-white/15'
              }`}
            >
              <img
                src={imageUrl}
                alt="Interviewer"
                className="w-full h-full rounded-full object-cover object-top"
              />
            </div>
            <span className="text-[11px] text-zinc-400">Studio Audio Mode Active</span>
          </div>
        )}

        {!ready && !webglError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#0b0b0d]/90 backdrop-blur-sm text-zinc-300">
            <div className="w-9 h-9 rounded-full border-2 border-white/15 border-t-emerald-400 animate-spin" />
            <span className="text-xs font-medium tracking-wide text-zinc-300">
              Joining interviewer video stream...
            </span>
          </div>
        )}
      </div>
    );
  }
);

LiveInterviewerViewport.displayName = 'LiveInterviewerViewport';

export default LiveInterviewerViewport;
