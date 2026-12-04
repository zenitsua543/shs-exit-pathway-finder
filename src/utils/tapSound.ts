const SOUND_PREF_KEY = 'shs_exit_tap_sound_enabled';
const SOUND_EVENT_NAME = 'shs-exit-sound-pref';
const TAP_STYLE_KEY = 'shs_exit_tap_style';
const TAP_STYLE_EVENT_NAME = 'shs-exit-tap-style-pref';
const SWIPE_STYLE_KEY = 'shs_exit_swipe_style';
const SWIPE_STYLE_EVENT_NAME = 'shs-exit-swipe-style-pref';

export type TapStyleOption = 'none' | 'ring' | 'dot' | 'compass';
export type SwipeStyleOption = 'sparkles' | 'dust' | 'crystal' | 'off';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Autoplay policies may block resume outside user gesture
    });
  }
  return sharedAudioCtx;
}

export function isTapSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

export function setTapSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(SOUND_EVENT_NAME, { detail: enabled }));
}

export function subscribeTapSoundPref(cb: (enabled: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<boolean>;
    if (typeof custom.detail === 'boolean') {
      cb(custom.detail);
    } else {
      cb(isTapSoundEnabled());
    }
  };
  window.addEventListener(SOUND_EVENT_NAME, handler);
  return () => window.removeEventListener(SOUND_EVENT_NAME, handler);
}

export function getTapStyle(): TapStyleOption {
  if (typeof window === 'undefined') return 'compass'; // Default to Star
  try {
    const raw = window.localStorage.getItem(TAP_STYLE_KEY);
    if (raw === 'none' || raw === 'ring' || raw === 'dot' || raw === 'compass') {
      return raw;
    }
    return 'compass';
  } catch {
    return 'compass';
  }
}

export function setTapStyle(style: TapStyleOption): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TAP_STYLE_KEY, style);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(TAP_STYLE_EVENT_NAME, { detail: style }));
}

export function subscribeTapStylePref(cb: (style: TapStyleOption) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<TapStyleOption>;
    if (custom.detail) {
      cb(custom.detail);
    } else {
      cb(getTapStyle());
    }
  };
  window.addEventListener(TAP_STYLE_EVENT_NAME, handler);
  return () => window.removeEventListener(TAP_STYLE_EVENT_NAME, handler);
}

export function getSwipeStyle(): SwipeStyleOption {
  if (typeof window === 'undefined') return 'sparkles'; // Default to Spark
  try {
    const raw = window.localStorage.getItem(SWIPE_STYLE_KEY);
    if (raw === 'sparkles' || raw === 'dust' || raw === 'crystal' || raw === 'off') {
      return raw;
    }
    return 'sparkles';
  } catch {
    return 'sparkles';
  }
}

export function setSwipeStyle(style: SwipeStyleOption): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SWIPE_STYLE_KEY, style);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(SWIPE_STYLE_EVENT_NAME, { detail: style }));
}

export function subscribeSwipeStylePref(cb: (style: SwipeStyleOption) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<SwipeStyleOption>;
    if (custom.detail) {
      cb(custom.detail);
    } else {
      cb(getSwipeStyle());
    }
  };
  window.addEventListener(SWIPE_STYLE_EVENT_NAME, handler);
  return () => window.removeEventListener(SWIPE_STYLE_EVENT_NAME, handler);
}

/**
 * Synthesizes a consistent, ultra-snappy tactile click + warm gold chime via Web Audio API.
 */
export function playTapSound(
  variant: 'control' | 'surface' = 'control',
): void {
  if (!isTapSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  try {
    if (variant === 'control') {
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(760, now);
      clickOsc.frequency.exponentialRampToValueAtTime(210, now + 0.026);
      clickGain.gain.setValueAtTime(0.09, now);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.03);

      const pingOsc = ctx.createOscillator();
      const pingGain = ctx.createGain();
      pingOsc.type = 'sine';
      pingOsc.frequency.setValueAtTime(1318.51, now);
      pingOsc.frequency.exponentialRampToValueAtTime(1350, now + 0.07);
      pingGain.gain.setValueAtTime(0.048, now);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      pingOsc.connect(pingGain);
      pingGain.connect(ctx.destination);
      pingOsc.start(now);
      pingOsc.stop(now + 0.095);
    } else {
      const tapOsc = ctx.createOscillator();
      const tapGain = ctx.createGain();
      tapOsc.type = 'triangle';
      tapOsc.frequency.setValueAtTime(540, now);
      tapOsc.frequency.exponentialRampToValueAtTime(240, now + 0.02);
      tapGain.gain.setValueAtTime(0.045, now);
      tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
      tapOsc.connect(tapGain);
      tapGain.connect(ctx.destination);
      tapOsc.start(now);
      tapOsc.stop(now + 0.026);

      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(1567.98, now);
      chimeGain.gain.setValueAtTime(0.025, now);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(now);
      chimeOsc.stop(now + 0.065);
    }
  } catch {
    // Ignore transient Web Audio errors
  }
}
