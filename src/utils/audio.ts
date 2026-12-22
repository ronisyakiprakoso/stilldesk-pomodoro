import { AmbienceMode, ChimeVoice } from '../types';

let sharedCtx: AudioContext | null = null;

interface ActiveAmbience {
  mode: AmbienceMode;
  masterGain: GainNode;
  cleanup: () => void;
}

let activeAmbience: ActiveAmbience | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine',
  detuneCents = 0
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (detuneCents !== 0) {
    osc.detune.setValueAtTime(detuneCents, now);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain), now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

export function playChime(
  voice: ChimeVoice,
  kind: 'focusEnd' | 'breakEnd' | 'start' = 'focusEnd',
  volume = 0.6
) {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0.01) return;

  const v = Math.min(1, Math.max(0, volume));

  if (kind === 'start') {
    playTone(ctx, 392, 0, 0.28, 0.1 * v, 'sine');
    playTone(ctx, 587.33, 0.02, 0.22, 0.04 * v, 'triangle');
    return;
  }

  const isFocusEnd = kind === 'focusEnd';

  switch (voice) {
    case 'bowl': {
      const base = isFocusEnd ? 293.66 : 246.94;
      playTone(ctx, base, 0, 3.6, 0.25 * v, 'sine');
      playTone(ctx, base * 1.003, 0, 3.4, 0.12 * v, 'sine');
      playTone(ctx, base * 2.01, 0.01, 2.2, 0.065 * v, 'sine');
      playTone(ctx, base * 2.98, 0.02, 1.4, 0.025 * v, 'sine');
      if (isFocusEnd) {
        const fifth = 440;
        playTone(ctx, fifth, 0.65, 3.2, 0.18 * v, 'sine');
        playTone(ctx, fifth * 2.005, 0.66, 1.9, 0.045 * v, 'sine');
      }
      break;
    }

    case 'bell': {
      const notes = isFocusEnd ? [523.25, 659.25, 783.99] : [587.33, 440];
      notes.forEach((freq, idx) => {
        const delay = idx * 0.22;
        playTone(ctx, freq, delay, 1.9, 0.17 * v, 'sine');
        playTone(ctx, freq * 2, delay, 0.9, 0.04 * v, 'triangle');
      });
      break;
    }

    case 'marimba': {
      const pattern = isFocusEnd ? [392, 493.88, 587.33] : [493.88, 392];
      pattern.forEach((freq, idx) => {
        const delay = idx * 0.18;
        playTone(ctx, freq, delay, 0.72, 0.2 * v, 'triangle');
        playTone(ctx, freq * 4, delay, 0.12, 0.03 * v, 'sine');
      });
      break;
    }

    case 'chord': {
      const freqs = isFocusEnd ? [261.63, 329.63, 392.0, 493.88] : [220, 261.63, 329.63];
      freqs.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.09;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.11 * v, now + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.9);
      });
      break;
    }
  }
}

function createNoiseBuffer(
  ctx: AudioContext,
  kind: 'pink' | 'brown' | 'white',
  seconds = 4
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    if (kind === 'white') {
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }
    } else if (kind === 'brown') {
      let lastOut = 0.0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
        data[i] *= 3.4;
      }
    } else {
      // Balanced pink noise normalized for cozy, clear playback on laptop/mobile speakers
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.12;
        b6 = white * 0.115926;
      }
    }
  }

  return buffer;
}

export function stopAmbience() {
  if (!activeAmbience) return;
  const current = activeAmbience;
  activeAmbience = null;

  const ctx = sharedCtx;
  if (ctx) {
    try {
      const now = ctx.currentTime;
      current.masterGain.gain.cancelScheduledValues(now);
      current.masterGain.gain.setValueAtTime(Math.max(0.0001, current.masterGain.gain.value), now);
      current.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    } catch {
      // ignore fade error
    }
  }

  window.setTimeout(() => {
    try {
      current.cleanup();
      current.masterGain.disconnect();
    } catch {
      // already disposed
    }
  }, 300);
}

function getTargetMasterGain(mode: AmbienceMode, volume: number): number {
  const v = Math.min(1, Math.max(0, volume));
  switch (mode) {
    case 'rain':
      return v * 0.52;
    case 'waves':
      return v * 0.58;
    case 'forest':
      return v * 0.45;
    case 'brown':
      return v * 0.65;
    default:
      return 0;
  }
}

export function setAmbience(mode: AmbienceMode, volume: number) {
  if (mode === 'off' || volume <= 0.01) {
    stopAmbience();
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const targetGain = getTargetMasterGain(mode, volume);

  // Smooth volume update if same ambience is already active
  if (activeAmbience && activeAmbience.mode === mode) {
    const now = ctx.currentTime;
    activeAmbience.masterGain.gain.cancelScheduledValues(now);
    activeAmbience.masterGain.gain.setTargetAtTime(targetGain, now, 0.1);
    return;
  }

  stopAmbience();

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, targetGain), ctx.currentTime + 0.45);
  masterGain.connect(ctx.destination);

  const disposers: (() => void)[] = [];
  const registerStoppable = (node: AudioScheduledSourceNode) => {
    disposers.push(() => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // ignore
      }
    });
  };
  const registerDisconnect = (node: AudioNode) => {
    disposers.push(() => {
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    });
  };

  if (mode === 'rain') {
    // Layer 1: Warm steady rainfall bed (pink noise)
    const bedSource = ctx.createBufferSource();
    bedSource.buffer = createNoiseBuffer(ctx, 'pink', 5);
    bedSource.loop = true;

    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = 'lowpass';
    bedFilter.frequency.value = 1800;

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.72;

    bedSource.connect(bedFilter);
    bedFilter.connect(bedGain);
    bedGain.connect(masterGain);
    bedSource.start();
    registerStoppable(bedSource);
    registerDisconnect(bedFilter);
    registerDisconnect(bedGain);

    // Layer 2: Soft drizzle shimmer with gentle breeze modulation
    const shimmerSource = ctx.createBufferSource();
    shimmerSource.buffer = createNoiseBuffer(ctx, 'white', 4);
    shimmerSource.loop = true;

    const shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = 'bandpass';
    shimmerFilter.frequency.value = 2600;
    shimmerFilter.Q.value = 0.6;

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.14;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain);
    lfoGain.connect(shimmerGain.gain);
    lfo.start();

    shimmerSource.connect(shimmerFilter);
    shimmerFilter.connect(shimmerGain);
    shimmerGain.connect(masterGain);
    shimmerSource.start();
    registerStoppable(shimmerSource);
    registerStoppable(lfo);
    registerDisconnect(shimmerFilter);
    registerDisconnect(shimmerGain);
    registerDisconnect(lfoGain);

    // Layer 3: Subtle warm muffled room bass for coziness
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = createNoiseBuffer(ctx, 'brown', 5);
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 420;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.35;

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(masterGain);
    rumbleSource.start();
    registerStoppable(rumbleSource);
    registerDisconnect(rumbleFilter);
    registerDisconnect(rumbleGain);
  } else if (mode === 'waves') {
    // Slow breathing ocean surf on a ~7-second tide cycle
    const surfSource = ctx.createBufferSource();
    surfSource.buffer = createNoiseBuffer(ctx, 'pink', 6);
    surfSource.loop = true;

    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = 650;

    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.52;

    const tideLfo = ctx.createOscillator();
    tideLfo.type = 'sine';
    tideLfo.frequency.value = 0.13; // ~7.7s wave cycle

    const tideAmpGain = ctx.createGain();
    tideAmpGain.gain.value = 0.34;
    tideLfo.connect(tideAmpGain);
    tideAmpGain.connect(surfGain.gain);

    const tideFilterGain = ctx.createGain();
    tideFilterGain.gain.value = 480;
    tideLfo.connect(tideFilterGain);
    tideFilterGain.connect(surfFilter.frequency);

    tideLfo.start();
    surfSource.connect(surfFilter);
    surfFilter.connect(surfGain);
    surfGain.connect(masterGain);
    surfSource.start();

    registerStoppable(surfSource);
    registerStoppable(tideLfo);
    registerDisconnect(surfFilter);
    registerDisconnect(surfGain);
    registerDisconnect(tideAmpGain);
    registerDisconnect(tideFilterGain);

    // Subtle deep undertone for warmth
    const deepSource = ctx.createBufferSource();
    deepSource.buffer = createNoiseBuffer(ctx, 'brown', 5);
    deepSource.loop = true;
    const deepFilter = ctx.createBiquadFilter();
    deepFilter.type = 'lowpass';
    deepFilter.frequency.value = 280;
    const deepGain = ctx.createGain();
    deepGain.gain.value = 0.35;
    deepSource.connect(deepFilter);
    deepFilter.connect(deepGain);
    deepGain.connect(masterGain);
    deepSource.start();
    registerStoppable(deepSource);
    registerDisconnect(deepFilter);
    registerDisconnect(deepGain);
  } else if (mode === 'forest') {
    // Soft airy breeze + sparse warm pentatonic chime pad swells
    const breezeSource = ctx.createBufferSource();
    breezeSource.buffer = createNoiseBuffer(ctx, 'pink', 5);
    breezeSource.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = 780;
    breezeFilter.Q.value = 0.55;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.38;

    const windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.09;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.16;
    windLfo.connect(windGain);
    windGain.connect(breezeGain.gain);
    windLfo.start();

    breezeSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);
    breezeSource.start();

    registerStoppable(breezeSource);
    registerStoppable(windLfo);
    registerDisconnect(breezeFilter);
    registerDisconnect(breezeGain);
    registerDisconnect(windGain);

    // Soft ambient harmonic drone chord (C major 9 very low & gentle)
    const padNotes = [261.63, 329.63, 392.0];
    padNotes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * 0.5; // Warm low octave
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.045 : 0.032;
      osc.connect(g);
      g.connect(masterGain);
      osc.start();
      registerStoppable(osc);
      registerDisconnect(g);
    });

    // Occasional gentle pentatonic glass-chime note for serene focus
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
    const triggerSoftNote = () => {
      if (!activeAmbience || activeAmbience.mode !== 'forest' || !sharedCtx) return;
      const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      const now = sharedCtx.currentTime;
      const osc = sharedCtx.createOscillator();
      const noteGain = sharedCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.055, now + 0.5);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 4.3);
    };

    // Play first soft note right away so the user hears the calming tone immediately
    triggerSoftNote();
    const timer = window.setInterval(triggerSoftNote, 4600);
    disposers.push(() => window.clearInterval(timer));
  } else if (mode === 'brown') {
    // Cozy warm room tone tuned so both headphones AND laptop speakers sound full & smooth
    const brownSource = ctx.createBufferSource();
    brownSource.buffer = createNoiseBuffer(ctx, 'brown', 5);
    brownSource.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 620;

    const warmth = ctx.createBiquadFilter();
    warmth.type = 'peaking';
    warmth.frequency.value = 280;
    warmth.Q.value = 0.8;
    warmth.gain.value = 4;

    const gain = ctx.createGain();
    gain.gain.value = 0.85;

    brownSource.connect(lowpass);
    lowpass.connect(warmth);
    warmth.connect(gain);
    gain.connect(masterGain);
    brownSource.start();

    registerStoppable(brownSource);
    registerDisconnect(lowpass);
    registerDisconnect(warmth);
    registerDisconnect(gain);
  }

  activeAmbience = {
    mode,
    masterGain,
    cleanup: () => {
      disposers.forEach((fn) => fn());
    },
  };
}

export const CHIME_VOICES: { id: ChimeVoice; label: string; description: string }[] = [
  { id: 'bowl', label: 'Singing bowl', description: 'Warm harmonic resonance with slow fade' },
  { id: 'bell', label: 'Soft desk bell', description: 'Clear three-note acoustic interval' },
  { id: 'marimba', label: 'Wood marimba', description: 'Quiet earthy wooden cadence' },
  { id: 'chord', label: 'Air chord', description: 'Filtered gentle major seventh swell' },
];

export const AMBIENCE_VOICES: { id: AmbienceMode; label: string; description: string }[] = [
  { id: 'off', label: 'Off', description: 'Complete silence between chimes' },
  { id: 'rain', label: 'Soft rain', description: 'Warm steady rainfall with soft drizzle' },
  { id: 'waves', label: 'Ocean waves', description: 'Slow breathing surf tide cycle' },
  { id: 'forest', label: 'Calm breeze', description: 'Soft air with gentle harmonic chimes' },
  { id: 'brown', label: 'Warm noise', description: 'Cozy low room hush for deep focus' },
];
