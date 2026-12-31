let sharedCtx: AudioContext | null = null;
let speechUnlocked = false;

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
 * so Chrome, Edge, and Safari allow both Web Audio and SpeechSynthesis after async awaits.
 */
export function unlockSharedAudioContext(): AudioContext | null {
  try {
    if (!speechUnlocked && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      speechUnlocked = true;
      const silent = new SpeechSynthesisUtterance('');
      silent.volume = 0;
      window.speechSynthesis.speak(silent);
    }
  } catch {}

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

/**
 * Plays WAV/MP3 bytes directly using the shared unlocked AudioContext (usable in Lobby speaker test too).
 */
export async function playAudioViaSharedContext(audioBytes: ArrayBuffer): Promise<void> {
  const ctx = getSharedAudioContext();
  if (ctx.state !== 'running') {
    await ctx.resume();
  }
  if (ctx.state !== 'running') {
    throw new Error('AudioContext suspended');
  }
  const decoded = await ctx.decodeAudioData(audioBytes.slice(0));
  const src = ctx.createBufferSource();
  src.buffer = decoded;
  src.connect(ctx.destination);
  await new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, Math.max(2000, Math.ceil((decoded.duration || 3) * 1000) + 1500));
    src.onended = finish;
    src.start();
  });
}
