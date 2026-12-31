let sharedCtx: AudioContext | null = null;

/**
 * Returns a single shared AudioContext for the interview studio so Web Audio
 * playback unlocked during any user click remains active across async API turns.
 */
export function getSharedAudioContext(): AudioContext {
  const Ctor = window.AudioContext || (window as any).webkitAudioContext;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new Ctor({ latencyHint: 'interactive' });
  }
  return sharedCtx;
}

/**
 * Must be invoked synchronously inside a user gesture (click / tap / keydown)
 * so Chrome, Edge, and Safari never suspend interviewer voice audio after async awaits.
 */
export function unlockSharedAudioContext(): AudioContext | null {
  try {
    const ctx = getSharedAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
    return ctx;
  } catch {
    return null;
  }
}
