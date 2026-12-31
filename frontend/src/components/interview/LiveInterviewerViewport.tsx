import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { TalkingAvatar } from '@interviewflowai/talking-avatar';
import modelUrl from '@interviewflowai/talking-avatar/viseme-model.bin?url';
import femaleAvatarUrl from '@interviewflowai/talking-avatar/avatars/female.glb?url';
import maleAvatarUrl from '@interviewflowai/talking-avatar/avatars/male.glb?url';

export interface LiveInterviewerHandle {
  speakAudio: (audioBytes: ArrayBuffer) => Promise<void>;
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

/**
 * 3D WebGL Talking Interviewer Studio powered by rigged Microsoft Rocketbox .glb models
 * and local causal CNN audio-to-viseme inference (no static photo cutouts).
 */
export const LiveInterviewerViewport = forwardRef<LiveInterviewerHandle, LiveInterviewerViewportProps>(
  ({ personaId, imageUrl, speaking, listening, thinking = false, nodTrigger }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const avatarRef = useRef<TalkingAvatar | null>(null);
    const initialAvatarUrl = useRef<string>(personaId === 'aarav' ? maleAvatarUrl : femaleAvatarUrl);

    const [ready, setReady] = useState(false);
    const [webglError, setWebglError] = useState<string | null>(null);
    const [nodActive, setNodActive] = useState(false);

    useImperativeHandle(
      ref,
      () => ({
        speakAudio: async (audioBytes: ArrayBuffer) => {
          const av = avatarRef.current;
          if (!av) throw new Error('3D avatar not initialized');
          await av.ready;
          await av.speak(audioBytes);
        },
        stopAudio: () => {
          avatarRef.current?.stopSpeaking();
        },
      }),
      []
    );

    // Mount and dispose 3D TalkingAvatar renderer
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      let disposed = false;
      setReady(false);
      setWebglError(null);

      try {
        const avatar = new TalkingAvatar({
          container,
          avatarUrl: initialAvatarUrl.current,
          modelUrl,
          onError: (err) => {
            if (!disposed) {
              console.warn('3D Interviewer notice:', err.message);
            }
          },
        });

        avatarRef.current = avatar;
        avatar.ready
          .then(() => {
            if (!disposed) setReady(true);
          })
          .catch((err: Error) => {
            if (!disposed) setWebglError(err?.message || '3D studio unavailable');
          });

        return () => {
          disposed = true;
          avatarRef.current = null;
          avatar.dispose();
        };
      } catch (err: any) {
        setWebglError(err?.message || 'WebGL unavailable');
        return undefined;
      }
    }, []);

    // Hot-swap Male / Female 3D GLB model cleanly when persona changes
    useEffect(() => {
      const av = avatarRef.current;
      if (!av) return;
      const targetUrl = personaId === 'aarav' ? maleAvatarUrl : femaleAvatarUrl;
      if (initialAvatarUrl.current === targetUrl) return;
      initialAvatarUrl.current = targetUrl;
      setReady(false);
      av.setAvatar(targetUrl)
        .then(() => setReady(true))
        .catch((err: Error) => setWebglError(err?.message || 'Unable to load 3D model'));
    }, [personaId]);

    // Update eyebrow & blinking attentiveness state when listening / thinking
    useEffect(() => {
      avatarRef.current?.setStatus(thinking ? 'thinking' : 'listening');
    }, [thinking, listening]);

    // Subtle organic attentive head nod when candidate finishes a phrase
    useEffect(() => {
      if (nodTrigger <= 0) return;
      setNodActive(true);
      const t = window.setTimeout(() => setNodActive(false), 380);
      return () => window.clearTimeout(t);
    }, [nodTrigger]);

    return (
      <div className="relative w-full h-full overflow-hidden select-none bg-[#0b0d12]">
        {/* Architectural studio background with subtle warm key & depth lighting */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(56, 70, 98, 0.38) 0%, rgba(18, 21, 29, 0.92) 60%, #090a0f 100%)',
          }}
        />

        {/* Subtle warm ambient rim light matching studio webcam framing */}
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
            speaking ? 'opacity-90' : 'opacity-45'
          }`}
          style={{
            background:
              personaId === 'aarav'
                ? 'radial-gradient(circle at 28% 35%, rgba(59, 130, 246, 0.14), transparent 52%), radial-gradient(circle at 75% 30%, rgba(251, 191, 36, 0.08), transparent 45%)'
                : 'radial-gradient(circle at 28% 35%, rgba(244, 63, 94, 0.12), transparent 52%), radial-gradient(circle at 75% 30%, rgba(251, 191, 36, 0.09), transparent 45%)',
          }}
        />

        {/* Minimal architectural desk/wall horizontal depth lines */}
        <div
          className="absolute inset-x-0 bottom-0 h-1/3 pointer-events-none opacity-30"
          style={{
            background:
              'linear-gradient(to top, rgba(6, 7, 10, 0.95) 0%, rgba(15, 18, 24, 0.35) 55%, transparent 100%)',
          }}
        />

        {/* Real 3D Talking Head Canvas with organic breathing/listening posture */}
        {!webglError ? (
          <div
            className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
            style={{
              transform: nodActive
                ? 'translateY(3px) scale(1.018) rotateX(2deg)'
                : speaking
                ? 'translateY(-1px) scale(1.015)'
                : listening
                ? 'translateY(0px) scale(1.008)'
                : 'translateY(0px) scale(1)',
            }}
          >
            <div ref={containerRef} className="w-full h-full" />
          </div>
        ) : (
          /* Clean Studio Fallback if browser WebGL is disabled (never overlays 2D shapes) */
          <div className="relative w-full h-full flex flex-col items-center justify-center gap-3 p-6">
            <div
              className={`w-36 h-36 rounded-full p-1 transition-all duration-300 ${
                speaking
                  ? 'ring-4 ring-rose-500/70 shadow-2xl shadow-rose-500/20 scale-105'
                  : listening
                  ? 'ring-2 ring-emerald-500/50'
                  : 'ring-1 ring-white/15'
              }`}
            >
              <img
                src={imageUrl}
                alt="Interviewer"
                className="w-full h-full rounded-full object-cover object-top"
              />
            </div>
            <span className="text-[11px] text-zinc-400">
              Studio Audio Mode Active
            </span>
          </div>
        )}

        {/* Loading curtain until 3D GLB model finishes compiling */}
        {!ready && !webglError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#0b0d12]/85 backdrop-blur-sm text-zinc-300">
            <div className="w-9 h-9 rounded-full border-2 border-white/15 border-t-blue-400 animate-spin" />
            <span className="text-xs font-medium tracking-wide text-zinc-300">
              Connecting 3D interviewer video...
            </span>
          </div>
        )}
      </div>
    );
  }
);

LiveInterviewerViewport.displayName = 'LiveInterviewerViewport';

export default LiveInterviewerViewport;
