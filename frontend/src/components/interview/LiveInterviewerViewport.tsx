import React, { useEffect, useRef } from 'react';

interface FaceGeometry {
  leftEye: { x: number; y: number; rx: number; ry: number };
  rightEye: { x: number; y: number; rx: number; ry: number };
  mouth: { x: number; y: number; w: number; h: number };
  skinSampleOffsetY: number;
}

const PERSONA_FACE_GEOMETRY: Record<'maya' | 'aarav', FaceGeometry> = {
  maya: {
    leftEye: { x: 0.468, y: 0.308, rx: 0.015, ry: 0.008 },
    rightEye: { x: 0.535, y: 0.318, rx: 0.015, ry: 0.008 },
    mouth: { x: 0.501, y: 0.460, w: 0.056, h: 0.022 },
    skinSampleOffsetY: -0.017,
  },
  aarav: {
    leftEye: { x: 0.463, y: 0.334, rx: 0.015, ry: 0.008 },
    rightEye: { x: 0.540, y: 0.332, rx: 0.015, ry: 0.008 },
    mouth: { x: 0.503, y: 0.465, w: 0.068, h: 0.026 },
    skinSampleOffsetY: -0.018,
  },
};

interface LiveInterviewerViewportProps {
  personaId: 'maya' | 'aarav';
  imageUrl: string;
  speaking: boolean;
  listening: boolean;
  wordPulseCount: number;
  nodTrigger: number;
}

/**
 * Real-Time Canvas Interviewer Renderer:
 * Renders the photorealistic 16:9 interviewer portrait with live 60fps:
 *  - Jaw/lower-lip slice displacement & interior mouth cavity synced to speech syllables
 *  - Natural periodic eye blinks sampled directly from eyelid skin tones
 *  - Subtle human breathing, head sway, and attentive listening nods
 */
export const LiveInterviewerViewport: React.FC<LiveInterviewerViewportProps> = ({
  personaId,
  imageUrl,
  speaking,
  listening,
  wordPulseCount,
  nodTrigger,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    speaking: false,
    listening: false,
    lastPulseAt: 0,
    lastNodAt: 0,
    jawSmooth: 0,
    blinkState: 0,
    nextBlinkAt: performance.now() + 2600,
    blinkStartAt: 0,
    blinking: false,
  });

  useEffect(() => {
    stateRef.current.speaking = speaking;
    stateRef.current.listening = listening;
  }, [speaking, listening]);

  useEffect(() => {
    if (wordPulseCount > 0) {
      stateRef.current.lastPulseAt = performance.now();
    }
  }, [wordPulseCount]);

  useEffect(() => {
    if (nodTrigger > 0) {
      stateRef.current.lastNodAt = performance.now();
    }
  }, [nodTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;

    // Offscreen skin/eye sample cache
    let eyeLeftColor = '#cfa893';
    let eyeRightColor = '#cfa893';
    let imgReady = false;

    const samplePixelColor = (offCtx: CanvasRenderingContext2D, x: number, y: number) => {
      try {
        const d = offCtx.getImageData(Math.max(0, Math.round(x)), Math.max(0, Math.round(y)), 1, 1).data;
        return `rgb(${d[0]}, ${d[1]}, ${d[2]})`;
      } catch {
        return '#cfa893';
      }
    };

    const geom = PERSONA_FACE_GEOMETRY[personaId] || PERSONA_FACE_GEOMETRY.maya;

    img.onload = () => {
      const off = document.createElement('canvas');
      off.width = img.naturalWidth || 1280;
      off.height = img.naturalHeight || 720;
      const offCtx = off.getContext('2d');
      if (offCtx) {
        offCtx.drawImage(img, 0, 0);
        eyeLeftColor = samplePixelColor(
          offCtx,
          geom.leftEye.x * off.width,
          (geom.leftEye.y + geom.skinSampleOffsetY) * off.height
        );
        eyeRightColor = samplePixelColor(
          offCtx,
          geom.rightEye.x * off.width,
          (geom.rightEye.y + geom.skinSampleOffsetY) * off.height
        );
      }
      imgReady = true;
    };

    let rafId = 0;

    const renderFrame = (now: number) => {
      const parent = canvas.parentElement;
      if (parent) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(320, parent.clientWidth);
        const h = Math.max(200, parent.clientHeight);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (imgReady) {
          const st = stateRef.current;

          // 1. Compute natural cover transform
          const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
          const boxRatio = w / Math.max(1, h);
          let drawW = w;
          let drawH = h;
          let offsetX = 0;
          let offsetY = 0;

          if (boxRatio > imgRatio) {
            drawW = w;
            drawH = w / imgRatio;
            offsetY = (h - drawH) * 0.35; // Keep head framed cleanly
          } else {
            drawH = h;
            drawW = h * imgRatio;
            offsetX = (w - drawW) * 0.5;
          }

          // 2. Subtle natural breathing, head sway & listening nod
          const breathY = Math.sin(now * 0.0018) * 1.8;
          const swayX = Math.sin(now * 0.00095) * (st.speaking ? 2.6 : 1.4);
          const headTilt = Math.sin(now * 0.0011) * (st.speaking ? 0.0085 : 0.0035);

          const nodElapsed = now - st.lastNodAt;
          const nodY =
            nodElapsed >= 0 && nodElapsed < 650
              ? Math.sin((nodElapsed / 650) * Math.PI * 2) * 3.5
              : 0;

          ctx.clearRect(0, 0, w, h);
          ctx.save();
          ctx.translate(w * 0.5 + swayX, h * 0.5 + breathY + nodY);
          ctx.rotate(headTilt);
          ctx.scale(st.speaking ? 1.022 : 1.01, st.speaking ? 1.022 : 1.01);
          ctx.translate(-w * 0.5, -h * 0.5);

          // Draw base photorealistic portrait
          ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

          // 3. Natural Periodic Eye Blinking
          if (!st.blinking && now >= st.nextBlinkAt) {
            st.blinking = true;
            st.blinkStartAt = now;
            st.nextBlinkAt = now + 2900 + Math.random() * 2400;
          }
          let blinkAmt = 0;
          if (st.blinking) {
            const bt = (now - st.blinkStartAt) / 145;
            if (bt >= 1) {
              st.blinking = false;
              blinkAmt = 0;
            } else {
              blinkAmt = Math.sin(bt * Math.PI);
            }
          }

          if (blinkAmt > 0.04) {
            const drawEyelid = (
              eye: { x: number; y: number; rx: number; ry: number },
              skinColor: string
            ) => {
              const ex = offsetX + eye.x * drawW;
              const ey = offsetY + eye.y * drawH;
              const erx = eye.rx * drawW;
              const ery = eye.ry * drawH;
              const lidDrop = ery * 2.15 * blinkAmt;

              ctx.save();
              ctx.beginPath();
              ctx.ellipse(ex, ey, erx * 1.15, ery * 1.35, 0, 0, Math.PI * 2);
              ctx.clip();

              ctx.fillStyle = skinColor;
              ctx.beginPath();
              ctx.rect(ex - erx * 1.3, ey - ery * 1.6, erx * 2.6, lidDrop + ery * 0.35);
              ctx.fill();

              // Subtle upper lash crease line
              ctx.strokeStyle = 'rgba(28, 18, 15, 0.55)';
              ctx.lineWidth = Math.max(1, drawW * 0.0014);
              ctx.beginPath();
              ctx.moveTo(ex - erx * 1.05, ey - ery * 1.1 + lidDrop);
              ctx.quadraticCurveTo(
                ex,
                ey - ery * 0.75 + lidDrop,
                ex + erx * 1.05,
                ey - ery * 1.1 + lidDrop
              );
              ctx.stroke();
              ctx.restore();
            };

            drawEyelid(geom.leftEye, eyeLeftColor);
            drawEyelid(geom.rightEye, eyeRightColor);
          }

          // 4. Real-Time Lip & Jaw Sync when Speaking
          let jawTarget = 0;
          if (st.speaking) {
            const sinceWord = now - st.lastPulseAt;
            const pulseBoost = sinceWord < 220 ? Math.sin((sinceWord / 220) * Math.PI) * 0.38 : 0;
            const syllableWave =
              0.42 +
              0.32 * Math.sin(now * 0.022) +
              0.18 * Math.sin(now * 0.037 + 1.1);
            jawTarget = Math.min(1, Math.max(0.08, syllableWave + pulseBoost));
          }
          st.jawSmooth += (jawTarget - st.jawSmooth) * (st.speaking ? 0.42 : 0.25);

          if (st.jawSmooth > 0.03) {
            const mx = offsetX + geom.mouth.x * drawW;
            const my = offsetY + geom.mouth.y * drawH;
            const mw = geom.mouth.w * drawW;
            const mh = geom.mouth.h * drawH;
            const openPx = mh * (0.85 * st.jawSmooth);
            const widthMod = 0.88 + 0.14 * Math.sin(now * 0.017);
            const activeHalfW = (mw * 0.46) * widthMod;

            // Source coordinates in original image for the real lower-lip & chin slice
            const srcX = (geom.mouth.x - geom.mouth.w * 0.72) * img.naturalWidth;
            const srcY = (geom.mouth.y + 0.002) * img.naturalHeight;
            const srcW = geom.mouth.w * 1.44 * img.naturalWidth;
            const srcH = 0.082 * img.naturalHeight;

            const dstX = offsetX + (geom.mouth.x - geom.mouth.w * 0.72) * drawW;
            const dstY = offsetY + (geom.mouth.y + 0.002) * drawH;
            const dstW = geom.mouth.w * 1.44 * drawW;
            const dstH = 0.082 * drawH;

            // A) Shaded inner mouth cavity
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(mx - activeHalfW, my);
            ctx.quadraticCurveTo(mx, my - mh * 0.18, mx + activeHalfW, my);
            ctx.quadraticCurveTo(mx, my + openPx * 1.35, mx - activeHalfW, my);
            ctx.closePath();

            const cavGrad = ctx.createRadialGradient(mx, my + openPx * 0.35, 1, mx, my + openPx * 0.4, activeHalfW);
            cavGrad.addColorStop(0, '#2a1012');
            cavGrad.addColorStop(0.7, '#1b090b');
            cavGrad.addColorStop(1, '#120506');
            ctx.fillStyle = cavGrad;
            ctx.fill();

            // Subtle upper teeth & tongue inside cavity
            ctx.clip();
            if (openPx > 2.5) {
              ctx.fillStyle = 'rgba(244, 240, 236, 0.86)';
              ctx.beginPath();
              ctx.ellipse(mx, my + mh * 0.05, activeHalfW * 0.72, Math.max(1.5, openPx * 0.28), 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = 'rgba(155, 76, 80, 0.75)';
              ctx.beginPath();
              ctx.ellipse(mx, my + openPx * 0.85, activeHalfW * 0.56, Math.max(2, openPx * 0.34), 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // B) Displace the real photo's lower-lip & chin slice smoothly downward
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(
              mx,
              dstY + dstH * 0.5 + openPx * 0.55,
              dstW * 0.5,
              dstH * 0.52,
              0,
              0,
              Math.PI * 2
            );
            ctx.clip();
            ctx.drawImage(img, srcX, srcY, srcW, srcH, dstX, dstY + openPx * 0.68, dstW, dstH);
            ctx.restore();
          }

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [imageUrl, personaId]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block select-none"
      aria-label="Live AI Interviewer Video"
    />
  );
};
