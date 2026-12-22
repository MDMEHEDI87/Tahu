/**
 * Expressive Web Audio API romantic music engine.
 * Synthesizes a warm felt-piano motif over soft cinematic string pads
 * through a procedural vintage room reverb — zero external MP3 dependency,
 * seamless looping across chapters, and autoplay-policy compliant.
 */
(function () {
  window.RomanticLetter = window.RomanticLetter || {};

  // Warm romantic progression in F major (frequencies in Hz)
  // Fmaj7 -> Dm7 -> Bbmaj7 -> C6 -> Am7 -> Dm7 -> Gm9 -> C7sus4
  const CHORDS = [
    {
      pad: [174.61, 220.0, 261.63, 329.63], // Fmaj7
      arp: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0],
      bass: 87.31
    },
    {
      pad: [146.83, 220.0, 261.63, 349.23], // Dm7
      arp: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0],
      bass: 73.42
    },
    {
      pad: [116.54, 233.08, 293.66, 349.23], // Bbmaj7
      arp: [233.08, 349.23, 440.0, 587.33, 440.0, 349.23],
      bass: 116.54
    },
    {
      pad: [130.81, 220.0, 261.63, 329.63], // C6 / Am7 flavor
      arp: [261.63, 329.63, 392.0, 523.25, 440.0, 392.0],
      bass: 130.81
    },
    {
      pad: [164.81, 220.0, 261.63, 392.0], // Am7
      arp: [329.63, 392.0, 440.0, 659.25, 523.25, 440.0],
      bass: 110.0
    },
    {
      pad: [146.83, 220.0, 261.63, 349.23], // Dm7
      arp: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0],
      bass: 73.42
    },
    {
      pad: [196.0, 233.08, 293.66, 349.23], // Gm7
      arp: [392.0, 466.16, 587.33, 698.46, 587.33, 466.16],
      bass: 98.0
    },
    {
      pad: [130.81, 233.08, 293.66, 392.0], // C9sus4
      arp: [261.63, 349.23, 392.0, 523.25, 466.16, 392.0],
      bass: 130.81
    }
  ];

  class RomanticAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.dryGain = null;
      this.wetGain = null;
      this.reverb = null;
      this.isPlaying = false;
      this.isMuted = false;
      this.chordIndex = 0;
      this.timerId = null;
      this.targetVolume = 0.42;
      this.onStateChange = null;
    }

    ensureContext() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      const softLimiter = this.ctx.createDynamicsCompressor();
      softLimiter.threshold.value = -16;
      softLimiter.knee.value = 18;
      softLimiter.ratio.value = 4;
      softLimiter.attack.value = 0.015;
      softLimiter.release.value = 0.25;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.72;

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.46;

      this.reverb = this.createWarmReverb(2.9, 2.6);

      this.dryGain.connect(softLimiter);
      this.wetGain.connect(this.reverb);
      this.reverb.connect(softLimiter);
      softLimiter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      return true;
    }

    createWarmReverb(seconds, decay) {
      const convolver = this.ctx.createConvolver();
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const impulse = this.ctx.createBuffer(2, length, rate);

      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          // Warm low-passed velvet noise tail
          const white = (Math.random() * 2 - 1) * env;
          last = last * 0.72 + white * 0.28;
          data[i] = last;
        }
      }
      convolver.buffer = impulse;
      return convolver;
    }

    playPianoNote(freq, startTime, duration, velocity = 0.16) {
      if (!this.ctx) return;

      const noteGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(freq * 4.2, 2400), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 340), startTime + duration);

      // Soft felt-piano harmonic blend
      const osc1 = this.ctx.createOscillator();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);

      const osc2 = this.ctx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.22;

      osc1.connect(filter);
      osc2.connect(subGain);
      subGain.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.dryGain);
      noteGain.connect(this.wetGain);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(velocity, startTime + 0.028);
      noteGain.gain.exponentialRampToValueAtTime(velocity * 0.36, startTime + 0.45);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.08);
      osc2.stop(startTime + duration + 0.08);
    }

    playStringPad(freqs, startTime, duration) {
      if (!this.ctx) return;

      const padGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(680, startTime);
      filter.frequency.linearRampToValueAtTime(920, startTime + duration * 0.45);
      filter.frequency.linearRampToValueAtTime(560, startTime + duration);

      padGain.gain.setValueAtTime(0.0001, startTime);
      padGain.gain.linearRampToValueAtTime(0.048, startTime + duration * 0.32);
      padGain.gain.setValueAtTime(0.044, startTime + duration * 0.68);
      padGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.6);

      filter.connect(padGain);
      padGain.connect(this.wetGain);
      padGain.connect(this.dryGain);

      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, startTime);
        osc.detune.setValueAtTime((idx - 1.5) * 6.5, startTime);
        osc.connect(filter);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.7);
      });
    }

    scheduleBar() {
      if (!this.isPlaying || !this.ctx) return;

      const barDuration = 4.8; // Unhurried nostalgic tempo (~75 BPM in 6/8 waltz feel)
      const now = this.ctx.currentTime + 0.06;
      const chord = CHORDS[this.chordIndex % CHORDS.length];
      this.chordIndex = (this.chordIndex + 1) % CHORDS.length;

      // Soft bass root anchor
      this.playPianoNote(chord.bass, now, barDuration * 0.92, 0.14);

      // Gentle cinematic string pad swell
      this.playStringPad(chord.pad, now, barDuration);

      // Felt-piano broken arpeggio melody
      const step = barDuration / chord.arp.length;
      chord.arp.forEach((freq, i) => {
        const noteTime = now + i * step + (i % 2 === 1 ? 0.018 : 0);
        const vel = i === 0 ? 0.13 : i === 3 ? 0.145 : 0.095;
        this.playPianoNote(freq, noteTime, 2.8, vel);
      });

      this.timerId = window.setTimeout(() => this.scheduleBar(), barDuration * 1000 - 120);
    }

    updateGain() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const goal = this.isPlaying && !this.isMuted ? this.targetVolume : 0.0001;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(goal, now, 0.25);
    }

    emit() {
      if (typeof this.onStateChange === "function") {
        this.onStateChange({ playing: this.isPlaying, muted: this.isMuted });
      }
    }

    async start() {
      if (!this.ensureContext()) return;
      if (this.ctx.state === "suspended") {
        try { await this.ctx.resume(); } catch (_) { /* ignore */ }
      }
      if (this.isPlaying) {
        this.updateGain();
        this.emit();
        return;
      }
      this.isPlaying = true;
      this.updateGain();
      this.scheduleBar();
      this.emit();
    }

    pause() {
      this.isPlaying = false;
      if (this.timerId) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      this.updateGain();
      this.emit();
    }

    togglePlay() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.start();
      }
    }

    toggleMute() {
      this.isMuted = !this.isMuted;
      this.updateGain();
      this.emit();
    }

    /** Delicate harp-and-piano celebratory chord arpeggio on YES */
    playCelebration() {
      if (!this.ensureContext() || this.isMuted) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      const notes = [349.23, 440.0, 523.25, 659.25, 698.46, 880.0, 1046.5];
      const base = this.ctx.currentTime + 0.05;
      notes.forEach((freq, i) => {
        this.playPianoNote(freq, base + i * 0.12, 3.4, 0.14);
      });
    }

    /** Whisper-soft synthesized paper-turn rustle */
    playPageRustle() {
      if (!this.ctx || this.isMuted || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const duration = 0.42;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        const env = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.55);
        const white = Math.random() * 2 - 1;
        prev = prev * 0.55 + white * 0.45;
        data[i] = prev * env * 0.65;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1150, now);
      bp.frequency.exponentialRampToValueAtTime(2100, now + duration * 0.45);
      bp.frequency.exponentialRampToValueAtTime(920, now + duration);
      bp.Q.value = 1.1;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.04);
    }
  }

  window.RomanticLetter.audio = new RomanticAudioEngine();
})();
