/**
 * =========================================================================
 * ENHANCED ROYAL ARCADE WEB AUDIO SYNTHESIZER, AMBIENCE & LIVE MIC EQUALIZER
 * =========================================================================
 */
class SoundEngine {
  constructor() {
    let savedMuted = false;
    let savedHall = false;
    let savedHaptics = true;
    try {
      savedMuted = localStorage.getItem('ludo_sfx_muted') === '1';
      savedHall = localStorage.getItem('ludo_music_enabled') === '1';
      savedHaptics = localStorage.getItem('ludo_haptics_enabled') !== '0';
    } catch (_e) {}

    this.muted = savedMuted;
    this.hallEnabled = savedHall;
    this.hapticsEnabled = savedHaptics;
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.hallNodes = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.micActive = false;
    this.micLevel = 0;
    this.micAnalyser = null;
    this.micStream = null;
    this.peerLevels = [0, 0, 0, 0];
    this.voiceDucking = false;
  }

  saveAudioPrefs() {
    try {
      localStorage.setItem('ludo_sfx_muted', this.muted ? '1' : '0');
      localStorage.setItem('ludo_music_enabled', this.hallEnabled ? '1' : '0');
      localStorage.setItem('ludo_haptics_enabled', this.hapticsEnabled ? '1' : '0');
    } catch (_e) {}
  }

  ensureCtx() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.masterGain) {
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.92, this.ctx.currentTime);
      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }

    if (!this.noiseBuffer) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.0);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
  }

  haptic(ms = 20) {
    if (!this.hapticsEnabled) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (e) {}
    }
  }

  // Rich tone with pitch sweep & soft attack/release envelope
  playTone(freq, type = 'sine', dur = 0.14, gainVal = 0.14, delay = 0, endFreq = null) {
    if (this.muted) return;
    this.ensureCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      }

      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.012, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    } catch (e) {}
  }

  // Filtered noise burst for realistic wooden clicks, dice rattle & capture whooshes
  playNoiseBurst(dur = 0.06, filterFreq = 1200, filterType = 'bandpass', q = 2.5, gainVal = 0.15, delay = 0) {
    if (this.muted) return;
    this.ensureCtx();
    if (!this.ctx || !this.noiseBuffer) return;
    try {
      const now = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(q, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      src.start(now, Math.random() * 0.4, dur + 0.02);
    } catch (e) {}
  }

  // Bell/chime note with shimmering harmonic overtone
  playRoyalBell(freq, dur = 0.28, gainVal = 0.13, delay = 0) {
    this.playTone(freq, 'sine', dur, gainVal, delay);
    this.playTone(freq * 2, 'sine', dur * 0.72, gainVal * 0.35, delay);
    this.playTone(freq * 3, 'triangle', dur * 0.45, gainVal * 0.14, delay);
  }

  toggleHallAmbience() {
    this.hallEnabled = !this.hallEnabled;
    this.saveAudioPrefs();
    this.syncHallAmbience();
  }

  stopRoyalMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startRoyalMusicLoop() {
    if (this.musicTimer) return;
    // Soft C-major / A-minor palace lute & harp arpeggio
    const motif = [
      392.00, 493.88, 587.33, 783.99,
      659.25, 587.33, 493.88, 523.25,
      440.00, 523.25, 659.25, 783.99,
      659.25, 523.25, 493.88, 392.00
    ];
    const playStep = () => {
      if (!this.hallEnabled || this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const freq = motif[this.musicStep % motif.length];
      this.musicStep++;
      this.playTone(freq, 'sine', 0.95, 0.024, 0, freq * 0.996);
      if (this.musicStep % 4 === 1) {
        this.playTone(freq * 0.5, 'triangle', 1.4, 0.016, 0.04);
      }
    };
    this.musicTimer = setInterval(playStep, 1150);
  }

  syncHallAmbience() {
    if (!this.hallEnabled || this.muted) {
      this.stopRoyalMusicLoop();
      if (this.hallNodes && this.ctx) {
        try {
          this.hallNodes.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
        } catch (e) {}
      }
      return;
    }
    this.ensureCtx();
    if (!this.ctx) return;
    try {
      if (!this.hallNodes) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        filter.connect(gain);
        gain.connect(this.masterGain || this.ctx.destination);

        // Warm C-major 9th royal palace pad (C3, G3, B3, D4)
        const freqs = [130.81, 196.00, 246.94, 293.66];
        const oscs = freqs.map((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, this.ctx.currentTime);
          osc.detune.setValueAtTime((idx - 1.5) * 4, this.ctx.currentTime);
          osc.connect(filter);
          osc.start();
          return osc;
        });

        this.hallNodes = { filter, gain, oscs };
      }
      this.hallNodes.gain.gain.setTargetAtTime(this.voiceDucking ? 0.008 : 0.026, this.ctx.currentTime, 0.35);
      this.startRoyalMusicLoop();
    } catch (e) {}
  }

  setVoiceDucking(active) {
    this.voiceDucking = Boolean(active);
    if (this.hallNodes && this.ctx && this.hallEnabled && !this.muted) {
      try {
        this.hallNodes.gain.gain.setTargetAtTime(this.voiceDucking ? 0.008 : 0.026, this.ctx.currentTime, 0.25);
      } catch (_e) {}
    }
  }

  stopMic() {
    this.micActive = false;
    if (this.micStream) {
      this.micStream.getTracks().forEach(t => t.stop());
      this.micStream = null;
    }
    this.micAnalyser = null;
    this.micLevel = 0;
    this.setVoiceDucking(false);
  }

  async toggleMic(forceState = null) {
    const nextState = forceState === null ? !this.micActive : Boolean(forceState);
    if (nextState) {
      this.ensureCtx();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.micActive = false;
        return false;
      }
      try {
        if (!this.micStream) {
          this.micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
        }
        this.micStream.getAudioTracks().forEach(t => { t.enabled = true; });
        if (this.ctx && !this.micAnalyser) {
          const src = this.ctx.createMediaStreamSource(this.micStream);
          this.micAnalyser = this.ctx.createAnalyser();
          this.micAnalyser.fftSize = 64;
          src.connect(this.micAnalyser);
        }
        this.micActive = true;
        this.setVoiceDucking(true);
      } catch (_e) {
        this.stopMic();
        return false;
      }
    } else {
      if (this.micStream) {
        this.micStream.getAudioTracks().forEach(t => { t.enabled = false; });
      }
      this.micActive = false;
      this.micLevel = 0;
      this.setVoiceDucking(false);
    }
    return this.micActive;
  }

  sampleMicLevel(_pulseTick) {
    if (!this.micActive) {
      this.micLevel = 0;
      return 0;
    }
    if (this.micAnalyser) {
      const arr = new Uint8Array(this.micAnalyser.frequencyBinCount);
      this.micAnalyser.getByteFrequencyData(arr);
      let sum = 0;
      for (let i = 0; i < arr.length; i++) sum += arr[i];
      const avg = sum / (arr.length * 120);
      this.micLevel = Math.min(1, avg > 0.04 ? avg : 0);
    } else {
      this.micLevel = 0;
    }
    return this.micLevel;
  }

  playMessageChime() {
    this.haptic(16);
    this.playRoyalBell(783.99, 0.18, 0.09, 0);
    this.playRoyalBell(1046.50, 0.24, 0.10, 0.07);
  }

  // Tactile UI click
  buttonClick() {
    this.haptic(12);
    this.playTone(620, 'sine', 0.045, 0.11, 0, 340);
    this.playNoiseBurst(0.025, 2200, 'bandpass', 3.0, 0.07, 0);
  }

  // Realistic wooden dice shake & board thud
  diceRattle() {
    this.haptic(26);
    const bounces = [
      { t: 0.00, f: 340, nf: 1600, g: 0.18 },
      { t: 0.055, f: 420, nf: 1950, g: 0.16 },
      { t: 0.115, f: 290, nf: 1450, g: 0.15 },
      { t: 0.19, f: 380, nf: 1800, g: 0.13 },
      { t: 0.28, f: 240, nf: 1200, g: 0.11 },
      { t: 0.38, f: 165, nf: 850,  g: 0.16 } // Final settle thud
    ];
    bounces.forEach(b => {
      const jitter = (Math.random() - 0.5) * 45;
      this.playNoiseBurst(0.042, b.nf + jitter * 4, 'bandpass', 3.2, b.g, b.t);
      this.playTone(b.f + jitter, 'triangle', 0.05, b.g * 0.85, b.t, (b.f + jitter) * 0.65);
    });
  }

  // Bouncy marimba-style pawn hop
  stepPop(stepIdx = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 987.77, 1046.50, 1174.66];
    const freq = scale[stepIdx % scale.length];
    this.playTone(freq * 0.72, 'sine', 0.11, 0.16, 0, freq * 1.04);
    this.playTone(freq * 2, 'sine', 0.06, 0.05, 0);
  }

  // Excitement fanfare on rolling a 6
  sixFanfare() {
    this.haptic(48);
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((f, idx) => {
      this.playRoyalBell(f, 0.26, 0.14, idx * 0.052);
    });
  }

  // Magical power-up card activation
  powerCardChime() {
    this.haptic(35);
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      this.playRoyalBell(f, 0.22, 0.12, i * 0.04);
    });
  }

  // Sparkling shield chime when landing on a star tile
  safeChime() {
    this.haptic(22);
    this.playRoyalBell(880, 0.24, 0.13, 0);
    this.playRoyalBell(1318.51, 0.34, 0.14, 0.075);
  }

  // Heavy impact smash when capturing an opponent's pawn
  captureBlast() {
    this.haptic(75);
    // Sub-bass punch
    this.playTone(175, 'sine', 0.32, 0.28, 0, 42);
    // Metallic crunch & dramatic drop
    this.playTone(260, 'sawtooth', 0.22, 0.15, 0, 68);
    this.playNoiseBurst(0.24, 950, 'lowpass', 1.4, 0.24, 0);
    // Sharp sword clash accent
    this.playRoyalBell(587.33, 0.22, 0.11, 0.09);
  }

  // Celebratory arpeggio when a pawn reaches home
  goalHome() {
    this.haptic(60);
    const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    chord.forEach((f, idx) => {
      this.playRoyalBell(f, 0.32, 0.15, idx * 0.055);
    });
  }

  // Crisp fortune wheel peg click
  wheelTick() {
    this.playTone(980, 'triangle', 0.028, 0.11, 0, 480);
    this.playNoiseBurst(0.018, 2800, 'bandpass', 4.0, 0.06, 0);
  }

  // Metallic gold coin clink
  coinClink(idx = 0) {
    const base = 1480 + idx * 135;
    this.playTone(base, 'sine', 0.16, 0.12, idx * 0.055);
    this.playTone(base * 2.42, 'sine', 0.12, 0.07, idx * 0.055);
  }

  // Grand royal victory fanfare
  victoryFanfare() {
    this.haptic(100);
    const melody = [
      { f: 523.25, t: 0.00, d: 0.22 },
      { f: 659.25, t: 0.11, d: 0.22 },
      { f: 783.99, t: 0.22, d: 0.22 },
      { f: 1046.50, t: 0.34, d: 0.34 },
      { f: 783.99, t: 0.50, d: 0.18 },
      { f: 1046.50, t: 0.64, d: 0.55 }
    ];
    melody.forEach(n => {
      this.playRoyalBell(n.f, n.d, 0.16, n.t);
      this.playTone(n.f * 0.5, 'triangle', n.d, 0.09, n.t);
    });
  }
}

const sfx = new SoundEngine();

window.ludoSettings = {
  autoMove: true
};
try {
  window.ludoSettings.autoMove = localStorage.getItem('ludo_auto_move') !== '0';
} catch (_e) {}

window.saveLudoSettings = function saveLudoSettings() {
  try {
    localStorage.setItem('ludo_auto_move', window.ludoSettings.autoMove ? '1' : '0');
  } catch (_e) {}
};

// Unlock persisted royal ambience smoothly on first user interaction
window.addEventListener('pointerdown', () => {
  if (sfx.hallEnabled && !sfx.muted) {
    sfx.syncHallAmbience();
  }
}, { once: true });