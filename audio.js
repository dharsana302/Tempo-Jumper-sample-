// Procedural Web Audio API Rhythm Synthesizer for Tempo Jumper
class RhythmAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterGain = null;
    this.bpm = 110;
    this.stepIndex = 0;
    this.trackIndex = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  reset(trackIndex, bpm) {
    this.trackIndex = trackIndex;
    this.bpm = bpm;
    this.stepIndex = 0;
  }

  // Called once per beat (quarter note) by the game's beat clock
  playBeat(beatNumber) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const beatDur = 60 / this.bpm;
    const barStep = beatNumber % 8;

    // Kick on every beat (stronger on 0, 2, 4, 6)
    this.playKick(now, barStep % 2 === 0 ? 0.95 : 0.72);

    // Snare/clap on beats 1, 3, 5, 7
    if (beatNumber % 2 === 1) {
      this.playSnare(now, 0.38);
    }

    // Off-beat hi-hat
    this.playHat(now, 0.16);
    this.playHat(now + beatDur * 0.5, 0.24);

    // Colourful bass & synth melody patterns per track
    const patterns = [
      // Neon Sunrise (C major / warm synth)
      {
        bass: [130.81, 130.81, 164.81, 164.81, 174.61, 174.61, 196.00, 146.83],
        lead: [523.25, 659.25, 783.99, 659.25, 698.46, 587.33, 523.25, 783.99]
      },
      // Electric Jungle (A minor / groovy)
      {
        bass: [110.00, 110.00, 130.81, 146.83, 164.81, 146.83, 130.81, 98.00],
        lead: [440.00, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25]
      },
      // Hyper Pulse (F minor / energetic)
      {
        bass: [87.31, 87.31, 103.83, 116.54, 130.81, 116.54, 103.83, 130.81],
        lead: [698.46, 830.61, 1046.5, 932.33, 830.61, 698.46, 783.99, 1046.5]
      }
    ];

    const pat = patterns[this.trackIndex % patterns.length];
    const bassFreq = pat.bass[barStep];
    const leadFreq = pat.lead[barStep];

    this.playBass(now, bassFreq, beatDur * 0.72);
    this.playLead(now, leadFreq, beatDur * 0.36);

    // Extra sparkle note on off-beat for Hyper Pulse & Electric Jungle
    if (this.trackIndex >= 1) {
      const offFreq = leadFreq * (barStep % 2 === 0 ? 1.25 : 1.5);
      this.playLead(now + beatDur * 0.5, offFreq, beatDur * 0.22, 0.08);
    }
  }

  playKick(time, gainVal = 0.85) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  playSnare(time, gainVal = 0.35) {
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.12);
  }

  playHat(time, gainVal = 0.18) {
    const bufferSize = this.ctx.sampleRate * 0.04;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.045);
  }

  playBass(time, freq, dur) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, time);
    filter.frequency.exponentialRampToValueAtTime(180, time + dur);

    gain.gain.setValueAtTime(0.24, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  playLead(time, freq, dur, vol = 0.14) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  playJump(isDouble = false) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const startFreq = isDouble ? 420 : 280;
    const endFreq = isDouble ? 860 : 560;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.12);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playOrb(combo = 1) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const pitchBoost = Math.min(combo, 16) * 28;
    osc.frequency.setValueAtTime(740 + pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime(1180 + pitchBoost, now + 0.09);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playBounce() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.18);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playPerfect() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 1046.5].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.025);
      gain.gain.setValueAtTime(0.11, now + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.025 + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.025);
      osc.stop(now + idx * 0.025 + 0.2);
    });
  }

  playGameOver() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [392, 330, 261.63, 196];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + idx * 0.09);
      gain.gain.setValueAtTime(0.18, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.24);
    });
  }
}

window.RhythmAudio = RhythmAudio;
