// Procedural WebAudio soundscape for the harbour bell-tower study: quiet rain loop on the casement,
// weighted wood/brass clicks, key jingle, drawer slide, dial notches, bell tolls, and lock bolts.

export function createHarbourAudio() {
  let ctx = null;
  let master = null;
  let rainGain = null;
  let muted = false;
  let started = false;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.72;
      master.connect(ctx.destination);
      startRainAmbienceLoop();
      started = true;
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function startRainAmbienceLoop() {
    if (!ctx || !master || rainGain) return;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.045 * white) / 1.045;
      data[i] = last * 1.9;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 920;
    bandpass.Q.value = 0.55;

    rainGain = ctx.createGain();
    rainGain.gain.value = 0.055;

    source.connect(bandpass);
    bandpass.connect(rainGain);
    rainGain.connect(master);
    source.start();
  }

  function setRainCalm(isDawn) {
    if (!ctx || !rainGain) return;
    const now = ctx.currentTime;
    rainGain.gain.setTargetAtTime(isDawn ? 0.012 : 0.055, now, 0.4);
  }

  function tone(freq, duration, type = 'sine', peak = 0.16, delay = 0, endFreq = null) {
    const audio = ensureContext();
    if (!audio || muted) return;
    const t0 = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peak, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function noiseBurst(duration, filterFreq, q = 1.4, peak = 0.14, delay = 0) {
    const audio = ensureContext();
    if (!audio || muted) return;
    const t0 = audio.currentTime + delay;
    const frames = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buf = audio.createBuffer(1, frames, audio.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frames * 0.45));
    }
    const src = audio.createBufferSource();
    src.buffer = buf;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.value = q;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(peak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    unlockOnGesture() {
      ensureContext();
    },

    isMuted() {
      return muted;
    },

    toggleMute() {
      muted = !muted;
      ensureContext();
      if (ctx && master) {
        master.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.03);
      }
      return muted;
    },

    playWoodClick() {
      tone(210, 0.055, 'triangle', 0.16, 0, 115);
      noiseBurst(0.04, 650, 2.0, 0.08);
    },

    playRugLift() {
      noiseBurst(0.18, 420, 0.9, 0.15);
      tone(145, 0.11, 'sine', 0.09, 0.02, 95);
    },

    playKeyJingle() {
      tone(2150, 0.11, 'sine', 0.11, 0);
      tone(2790, 0.14, 'triangle', 0.1, 0.045);
      tone(3320, 0.18, 'sine', 0.09, 0.09);
    },

    playDrawerSlide() {
      noiseBurst(0.24, 340, 1.1, 0.18);
      tone(132, 0.12, 'triangle', 0.14, 0.16, 86);
    },

    playLampChainSwitch(isLit) {
      tone(1680, 0.035, 'square', 0.08, 0, 1240);
      tone(isLit ? 2120 : 1320, 0.05, 'triangle', 0.1, 0.055);
    },

    playDialNotch() {
      tone(1540, 0.028, 'triangle', 0.11, 0, 920);
      noiseBurst(0.022, 2200, 3.2, 0.06);
    },

    playSafeResetThunk() {
      tone(98, 0.22, 'sawtooth', 0.18, 0, 52);
      tone(142, 0.16, 'triangle', 0.16, 0.03, 68);
      noiseBurst(0.12, 220, 1.2, 0.14);
    },

    playKeypadBeep(digitIndex = 0) {
      const base = 540 + (digitIndex % 10) * 38;
      tone(base, 0.075, 'triangle', 0.14);
      tone(base * 2, 0.05, 'sine', 0.05);
    },

    playWrongBuzz() {
      tone(138, 0.16, 'sawtooth', 0.16, 0, 124);
      tone(112, 0.2, 'sawtooth', 0.16, 0.14, 96);
    },

    playLockBoltClunk() {
      tone(125, 0.18, 'triangle', 0.24, 0, 66);
      noiseBurst(0.09, 520, 1.6, 0.16, 0.02);
      tone(440, 0.28, 'sine', 0.13, 0.12);
      tone(660, 0.36, 'triangle', 0.12, 0.2);
    },

    playTideDrainLock() {
      noiseBurst(0.55, 290, 0.8, 0.18);
      tone(118, 0.35, 'triangle', 0.2, 0.04, 72);
      tone(392, 0.32, 'sine', 0.13, 0.24);
      tone(587.3, 0.42, 'triangle', 0.12, 0.34);
    },

    playShipsBellToll() {
      // Layered harbour bronze bell partials with natural beat shimmer
      const partials = [
        [246.9, 2.6, 0.22],
        [493.9, 2.1, 0.15],
        [587.3, 1.85, 0.13],
        [830.6, 1.4, 0.09],
        [1244.5, 0.95, 0.06],
      ];
      noiseBurst(0.035, 1900, 2.4, 0.12);
      for (const [freq, dur, amp] of partials) {
        tone(freq, dur, 'sine', amp, 0.005);
      }
      tone(496.2, 1.9, 'sine', 0.06, 0.01);
    },

    playClockCompartmentClick() {
      tone(1180, 0.045, 'square', 0.1, 0.18);
      tone(780, 0.09, 'triangle', 0.14, 0.24, 520);
      tone(880, 0.26, 'sine', 0.12, 0.32);
    },

    playSuccessChord() {
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((freq, idx) => {
        tone(freq, 0.65, 'triangle', 0.13, idx * 0.075);
      });
    },

    playDawnDoorEscape() {
      setRainCalm(true);
      tone(165, 0.55, 'sawtooth', 0.09, 0, 235);
      noiseBurst(0.35, 380, 1.5, 0.11, 0.05);
      const chord = [293.66, 369.99, 440.0, 587.33, 739.99];
      chord.forEach((freq, idx) => {
        tone(freq, 1.4, 'sine', 0.13, 0.28 + idx * 0.09);
      });
    },

    setRainCalm,
    isStarted: () => started,
  };
}
