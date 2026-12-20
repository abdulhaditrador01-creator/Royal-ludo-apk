/**
 * =========================================================================
 * ENHANCED ROYAL ARCADE WEB AUDIO SYNTHESIZER, AMBIENCE & LIVE MIC EQUALIZER
 * =========================================================================
 */
class SoundEngine {
  constructor() {
    let savedMuted = false;
    let savedHall = true;
    let savedHaptics = true;
    let savedTheme = 'palace';
    try {
      savedMuted = localStorage.getItem('ludo_sfx_muted') === '1';
      savedHall = localStorage.getItem('ludo_music_enabled') !== '0';
      savedHaptics = localStorage.getItem('ludo_haptics_enabled') !== '0';
      const t = localStorage.getItem('ludo_music_theme');
      if (t === 'palace' || t === 'arabian' || t === 'celestial') savedTheme = t;
    } catch (_e) {}

    this.muted = savedMuted;
    this.hallEnabled = savedHall;
    this.hapticsEnabled = savedHaptics;
    this.musicTheme = savedTheme;
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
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
    this._bgSuspended = false;
    this._wasHallPlayingBeforeBg = false;
  }

  saveAudioPrefs() {
    try {
      localStorage.setItem('ludo_sfx_muted', this.muted ? '1' : '0');
      localStorage.setItem('ludo_music_enabled', this.hallEnabled ? '1' : '0');
      localStorage.setItem('ludo_haptics_enabled', this.hapticsEnabled ? '1' : '0');
      localStorage.setItem('ludo_music_theme', this.musicTheme || 'palace');
    } catch (_e) {}
  }

  ensureCtx() {
    if (this._bgSuspended) return;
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

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.setValueAtTime(this.voiceDucking ? 0.34 : 0.9, this.ctx.currentTime);
      this.musicBus.connect(this.masterGain);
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
  playTone(freq, type = 'sine', dur = 0.14, gainVal = 0.14, delay = 0, endFreq = null, dest = null) {
    if (this.muted || this._bgSuspended) return;
    this.ensureCtx();
    if (!this.ctx || this.ctx.state !== 'running') return;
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
      gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.015, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(gain);
      gain.connect(dest || this.masterGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    } catch (e) {}
  }

  // Warm plucked harp / oud note routed through the musicBus with soft lowpass
  playMusicNote(freq, dur = 0.75, gainVal = 0.045, type = 'triangle', filterCutoff = 1800, delay = 0) {
    if (this.muted || !this.hallEnabled || this._bgSuspended) return;
    this.ensureCtx();
    if (!this.ctx || !this.musicBus || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterCutoff * 1.4, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(280, filterCutoff * 0.55), now + dur);
      filter.Q.setValueAtTime(1.1, now);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.24, now);

      gain.gain.setValueAtTime(0.0006, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + dur);

      osc.connect(filter);
      subOsc.connect(subGain);
      subGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);

      osc.start(now);
      subOsc.start(now);
      osc.stop(now + dur + 0.05);
      subOsc.stop(now + dur + 0.05);
    } catch (_e) {}
  }

  // Filtered noise burst for realistic wooden clicks, dice rattle & capture whooshes
  playNoiseBurst(dur = 0.06, filterFreq = 1200, filterType = 'bandpass', q = 2.5, gainVal = 0.15, delay = 0, dest = null) {
    if (this.muted || this._bgSuspended) return;
    this.ensureCtx();
    if (!this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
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
      gain.connect(dest || this.masterGain || this.ctx.destination);
      src.start(now, Math.random() * 0.4, dur + 0.02);
    } catch (e) {}
  }

  // Bell/chime note with shimmering harmonic overtone
  playRoyalBell(freq, dur = 0.28, gainVal = 0.13, delay = 0) {
    this.playTone(freq, 'sine', dur, gainVal, delay);
    this.playTone(freq * 2, 'sine', dur * 0.72, gainVal * 0.35, delay);
    this.playTone(freq * 3, 'triangle', dur * 0.45, gainVal * 0.14, delay);
  }

  setMusicTheme(themeId) {
    if (themeId !== 'palace' && themeId !== 'arabian' && themeId !== 'celestial') return;
    this.musicTheme = themeId;
    this.musicStep = 0;
    this.saveAudioPrefs();
    if (this.hallNodes && this.ctx) {
      const padSet = this.getThemePadFreqs(themeId);
      this.hallNodes.oscs.forEach((osc, idx) => {
        try {
          osc.frequency.setTargetAtTime(padSet[idx] || padSet[0], this.ctx.currentTime, 0.28);
        } catch (_e) {}
      });
    }
    this.syncHallAmbience();
  }

  getThemePadFreqs(themeId = this.musicTheme) {
    if (themeId === 'arabian') return [146.83, 220.00, 277.18, 349.23]; // D Hijaz warm drone (D3, A3, C#4, F4)
    if (themeId === 'celestial') return [155.56, 233.08, 293.66, 392.00]; // Ebmaj9 (Eb3, Bb3, D4, G4)
    return [130.81, 196.00, 246.94, 293.66]; // Palace Cmaj9 (C3, G3, B3, D4)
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

  suspendForBackground() {
    if (this._bgSuspended) return;
    this._bgSuspended = true;
    this._wasHallPlayingBeforeBg = Boolean(this.hallEnabled && !this.muted);
    this.stopRoyalMusicLoop();
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      } catch (_e) {}
    }
    if (this.hallNodes && this.ctx) {
      try {
        this.hallNodes.gain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.hallNodes.gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      } catch (_e) {}
    }
    if (this.ctx && typeof this.ctx.suspend === 'function' && this.ctx.state === 'running') {
      try { this.ctx.suspend().catch(() => {}); } catch (_e) {}
    }
  }

  resumeFromBackground() {
    if (!this._bgSuspended) return;
    this._bgSuspended = false;
    if (this.muted) return;
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        this.ctx.resume().then(() => {
          if (this._bgSuspended || this.muted) return;
          if (this.masterGain && this.ctx) {
            try { this.masterGain.gain.setValueAtTime(0.92, this.ctx.currentTime); } catch (_e) {}
          }
          if (this._wasHallPlayingBeforeBg && this.hallEnabled) {
            this.syncHallAmbience();
          }
          if (typeof window !== 'undefined' && typeof window.resumeRemoteVoiceAudio === 'function') {
            window.resumeRemoteVoiceAudio();
          }
        }).catch(() => {});
      } catch (_e) {}
    } else if (this.ctx && this.masterGain) {
      try { this.masterGain.gain.setValueAtTime(0.92, this.ctx.currentTime); } catch (_e) {}
      if (this._wasHallPlayingBeforeBg && this.hallEnabled) {
        this.syncHallAmbience();
      }
      if (typeof window !== 'undefined' && typeof window.resumeRemoteVoiceAudio === 'function') {
        window.resumeRemoteVoiceAudio();
      }
    }
  }

  startRoyalMusicLoop() {
    if (this.musicTimer || this._bgSuspended) return;
    // 32-step (4 bars x 8 eighth-notes) progressions per theme
    const themes = {
      palace: {
        // Cmaj9 -> Am9 -> Fmaj7 -> G6
        arp: [
          261.63, 392.00, 493.88, 587.33, 659.25, 587.33, 493.88, 392.00,
          220.00, 329.63, 493.88, 523.25, 659.25, 523.25, 493.88, 329.63,
          174.61, 261.63, 349.23, 440.00, 523.25, 440.00, 349.23, 261.63,
          196.00, 293.66, 392.00, 493.88, 587.33, 493.88, 392.00, 293.66
        ],
        lead: {
          0: 783.99, 3: 880.00, 6: 659.25,
          8: 783.99, 11: 659.25, 14: 587.33,
          16: 698.46, 19: 659.25, 22: 523.25,
          24: 587.33, 27: 659.25, 30: 783.99
        },
        bass: [130.81, 110.00, 87.31, 98.00],
        cutoff: 1950
      },
      arabian: {
        // D Hijaz -> Gm -> EbMaj7 -> D Hijaz
        arp: [
          293.66, 369.99, 440.00, 554.37, 587.33, 554.37, 440.00, 369.99,
          196.00, 293.66, 392.00, 466.16, 587.33, 466.16, 392.00, 293.66,
          311.13, 392.00, 466.16, 587.33, 622.25, 587.33, 466.16, 392.00,
          293.66, 369.99, 440.00, 554.37, 698.46, 554.37, 440.00, 369.99
        ],
        lead: {
          0: 587.33, 2: 698.46, 4: 739.99, 6: 587.33,
          8: 698.46, 10: 622.25, 12: 587.33, 14: 466.16,
          16: 622.25, 19: 587.33, 22: 466.16,
          24: 554.37, 26: 698.46, 28: 587.33, 30: 440.00
        },
        bass: [146.83, 98.00, 155.56, 146.83],
        cutoff: 2250
      },
      celestial: {
        // Ebmaj7 -> Cm9 -> Abmaj7 -> Bb6
        arp: [
          311.13, 466.16, 587.33, 783.99, 932.33, 783.99, 587.33, 466.16,
          261.63, 392.00, 466.16, 587.33, 783.99, 587.33, 466.16, 392.00,
          207.65, 311.13, 392.00, 466.16, 622.25, 466.16, 392.00, 311.13,
          233.08, 349.23, 466.16, 587.33, 698.46, 587.33, 466.16, 349.23
        ],
        lead: {
          0: 932.33, 4: 1174.66, 6: 1046.50,
          8: 783.99, 12: 932.33, 14: 783.99,
          16: 622.25, 20: 783.99, 22: 698.46,
          24: 783.99, 28: 932.33, 30: 1046.50
        },
        bass: [155.56, 130.81, 103.83, 116.54],
        cutoff: 2550
      }
    };

    const playStep = () => {
      if (!this.hallEnabled || this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const t = themes[this.musicTheme] || themes.palace;
      const step = this.musicStep % 32;
      const bar = Math.floor(step / 8);
      this.musicStep++;

      // Flowing harp / oud arpeggio on every 8th note
      const arpFreq = t.arp[step];
      const arpGain = step % 2 === 0 ? 0.038 : 0.025;
      this.playMusicNote(arpFreq, 0.85, arpGain, this.musicTheme === 'arabian' ? 'sawtooth' : 'triangle', t.cutoff);

      // Warm bass note on bar downbeats & soft syncopation
      if (step % 8 === 0 || step % 8 === 5) {
        const bFreq = t.bass[bar];
        this.playMusicNote(bFreq, step % 8 === 0 ? 1.65 : 0.9, step % 8 === 0 ? 0.055 : 0.032, 'sine', 420);
      }

      // Expressive shimmer lead melody
      if (t.lead[step]) {
        this.playMusicNote(t.lead[step], 1.15, 0.034, 'sine', 3400, 0.02);
      }

      // Subtle regal pulse tap during live/solo matches
      const inMatch = typeof state !== 'undefined' && state.inMatch;
      if (inMatch) {
        if (step % 4 === 0) {
          this.playTone(92, 'sine', 0.11, 0.048, 0, 44, this.musicBus);
        } else if (step % 4 === 2) {
          this.playNoiseBurst(0.03, 1900, 'bandpass', 2.4, 0.018, 0, this.musicBus);
        }
      }
    };

    playStep();
    this.musicTimer = setInterval(playStep, 355);
  }

  syncHallAmbience() {
    if (!this.hallEnabled || this.muted || this._bgSuspended) {
      this.stopRoyalMusicLoop();
      if (this.hallNodes && this.ctx) {
        try {
          this.hallNodes.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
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
        filter.frequency.setValueAtTime(380, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        filter.connect(gain);
        gain.connect(this.musicBus || this.masterGain || this.ctx.destination);

        const freqs = this.getThemePadFreqs();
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
      if (this.musicBus) {
        this.musicBus.gain.setTargetAtTime(this.voiceDucking ? 0.32 : 0.9, this.ctx.currentTime, 0.25);
      }
      this.hallNodes.gain.gain.setTargetAtTime(0.032, this.ctx.currentTime, 0.4);
      this.startRoyalMusicLoop();
    } catch (e) {}
  }

  setVoiceDucking(active) {
    this.voiceDucking = Boolean(active);
    if (this.musicBus && this.ctx && this.hallEnabled && !this.muted) {
      try {
        this.musicBus.gain.setTargetAtTime(this.voiceDucking ? 0.32 : 0.9, this.ctx.currentTime, 0.22);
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
      if (this.ctx && this.ctx.state === 'suspended') {
        try { this.ctx.resume().catch(() => {}); } catch (_e) {}
      }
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

  timerTick(secsLeft = 5) {
    this.haptic(10);
    const freq = secsLeft <= 2 ? 980 : 760;
    this.playTone(freq, 'triangle', 0.045, 0.09, 0, freq * 0.72);
    this.playNoiseBurst(0.015, 2600, 'bandpass', 4.0, 0.045, 0);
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

  // Grand royal victory fanfare (full triumphant brass + chimes when winning, respectful silver cadence otherwise)
  victoryFanfare(isWinner = true) {
    this.haptic(isWinner ? 130 : 50);
    if (!isWinner) {
      const outro = [
        { f: 440.0, t: 0.0, d: 0.25 },
        { f: 392.0, t: 0.2, d: 0.25 },
        { f: 349.23, t: 0.4, d: 0.35 },
        { f: 329.63, t: 0.65, d: 0.6 }
      ];
      outro.forEach(n => {
        this.playRoyalBell(n.f, n.d, 0.12, n.t);
        this.playTone(n.f * 0.5, 'triangle', n.d, 0.07, n.t);
      });
      return;
    }

    // Timpani bass drum intro hits
    this.playTone(110, 'sine', 0.28, 0.26, 0.00, 58);
    this.playTone(110, 'sine', 0.28, 0.28, 0.22, 62);
    this.playTone(130.81, 'sine', 0.55, 0.32, 0.44, 65);

    // Majestic Royal Fanfare Melody (brass + shimmering bells)
    const melody = [
      { f: 523.25, t: 0.00, d: 0.18 },
      { f: 523.25, t: 0.16, d: 0.18 },
      { f: 659.25, t: 0.32, d: 0.20 },
      { f: 783.99, t: 0.48, d: 0.22 },
      { f: 1046.50, t: 0.68, d: 0.38 },
      { f: 783.99, t: 0.96, d: 0.20 },
      { f: 1046.50, t: 1.14, d: 0.72 },
      { f: 1318.51, t: 1.32, d: 0.65 },
      { f: 1567.98, t: 1.48, d: 0.65 }
    ];
    melody.forEach(n => {
      this.playRoyalBell(n.f, n.d, 0.17, n.t);
      this.playTone(n.f * 0.5, 'triangle', n.d, 0.11, n.t);
    });
    // Sparkling gold arpeggio shimmer over victory climax
    [1046.5, 1318.5, 1567.98, 2093.0, 2637.02].forEach((sf, i) => {
      this.playTone(sf, 'sine', 0.36, 0.08, 1.18 + i * 0.06);
    });
  }

  // Distinct per-pawn-skin capture / kill sound synthesis
  playPawnKillSound(pawnStyle) {
    this.haptic(85);
    if (this.muted) return;
    this.ensureCtx();
    if (!this.ctx) {
      this.captureBlast();
      return;
    }

    if (pawnStyle === 'phoenix_pawn') {
      this.playTone(190, 'sawtooth', 0.38, 0.22, 0, 520);
      this.playTone(440, 'sine', 0.42, 0.16, 0.05, 880);
      this.playNoiseBurst(0.32, 1400, 'bandpass', 1.4, 0.22, 0);
    } else if (pawnStyle === 'zeus_pawn') {
      this.playTone(95, 'sawtooth', 0.45, 0.26, 0, 42);
      this.playTone(880, 'square', 0.18, 0.15, 0.02, 220);
      this.playNoiseBurst(0.34, 2400, 'highpass', 1.2, 0.24, 0);
    } else if (pawnStyle === 'samurai_pawn') {
      this.playTone(1240, 'triangle', 0.18, 0.22, 0, 320);
      this.playTone(1680, 'triangle', 0.18, 0.20, 0.07, 410);
      this.playNoiseBurst(0.16, 3600, 'bandpass', 2.4, 0.18, 0.02);
    } else if (pawnStyle === 'diamond_pawn') {
      [1174, 1568, 2093, 2637].forEach((f, idx) => {
        this.playRoyalBell(f, 0.28, 0.14, idx * 0.035);
      });
      this.playNoiseBurst(0.14, 4200, 'highpass', 3.0, 0.15, 0);
    } else if (pawnStyle === 'cobra_pawn') {
      this.playNoiseBurst(0.38, 4800, 'bandpass', 3.5, 0.2, 0);
      this.playTone(320, 'sawtooth', 0.25, 0.18, 0.04, 110);
    } else if (pawnStyle === 'nebula_pawn') {
      this.playTone(480, 'sine', 0.36, 0.22, 0, 58);
      this.playTone(720, 'sine', 0.32, 0.14, 0.08, 1280);
    } else if (pawnStyle === 'scarab_pawn') {
      this.playTone(196, 'triangle', 0.45, 0.24, 0, 146);
      this.playRoyalBell(587.33, 0.32, 0.15, 0.04);
    } else if (pawnStyle === 'kitsune_pawn') {
      [659, 880, 1108, 1318].forEach((f, idx) => {
        this.playTone(f, 'sine', 0.26, 0.14, idx * 0.04, f * 1.15);
      });
      this.playTone(180, 'sine', 0.24, 0.18, 0, 72);
    } else if (pawnStyle === 'artist_pawn') {
      [392, 523, 659, 987].forEach((f, idx) => {
        this.playTone(f, 'sine', 0.16, 0.16, idx * 0.045, f * 1.45);
      });
    } else if (pawnStyle === 'wolf_pawn') {
      this.playTone(260, 'sine', 0.4, 0.22, 0, 130);
      this.playNoiseBurst(0.24, 3400, 'highpass', 2.0, 0.2, 0.04);
    } else if (pawnStyle === 'lion_pawn') {
      this.playTone(92, 'sawtooth', 0.55, 0.26, 0, 48);
      this.playTone(138, 'triangle', 0.45, 0.22, 0.03, 68);
    } else if (pawnStyle === 'mecha_pawn') {
      this.playTone(680, 'sawtooth', 0.28, 0.18, 0, 140);
      this.playTone(1360, 'square', 0.22, 0.12, 0.05, 340);
    } else {
      this.captureBlast();
    }
  }

  // Signature Web Audio 6-roll synth for each Ultra-HD Legendary Dice theme
  playDiceThemeSix(themeId) {
    if (this.muted) return;
    this.ensureCtx();
    if (!this.ctx) {
      if (this.sixFanfare) this.sixFanfare();
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dest = this.masterGain || ctx.destination;
    const play = (freq, type, startOffset, dur, gainVal, curveFn) => {
      try {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        if (curveFn) curveFn(osc.frequency, freq, now + startOffset, dur);
        g.gain.setValueAtTime(gainVal, now + startOffset);
        g.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
        osc.connect(g);
        g.connect(dest);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur + 0.03);
      } catch (_e) {}
    };

    if (themeId === 'solar_phoenix') {
      this.haptic(85);
      [220, 330, 440, 660].forEach((f, idx) => {
        play(f, idx === 0 ? 'sawtooth' : 'sine', 0, 1.4, 0.14, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 1.55, t0 + 0.5);
          fp.exponentialRampToValueAtTime(base * 0.9, t0 + 1.35);
        });
      });
    } else if (themeId === 'thunder_zeus') {
      this.haptic(95);
      [85, 165, 330, 740].forEach((f, idx) => {
        play(f, idx < 2 ? 'sawtooth' : 'square', 0, 1.3, 0.13, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 0.45, t0 + 1.25);
        });
      });
      this.playNoiseBurst(0.28, 720, 'lowpass', 1.2, 0.2, 0);
    } else if (themeId === 'shadow_samurai') {
      this.haptic(80);
      [520, 780, 1140].forEach((f, idx) => {
        play(f, 'triangle', idx * 0.08, 0.5, 0.16, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 0.45, t0 + 0.45);
        });
      });
    } else if (themeId === 'royal_diamond') {
      this.haptic(70);
      [523, 659, 784, 1046, 1318].forEach((f, idx) => {
        play(f, 'sine', idx * 0.06, 0.65, 0.14);
      });
    } else if (themeId === 'emerald_cobra') {
      this.haptic(80);
      [140, 280, 560].forEach((f) => {
        play(f, 'sawtooth', 0, 1.3, 0.14, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 0.45, t0 + 1.25);
        });
      });
    } else if (themeId === 'cosmic_nebula') {
      this.haptic(75);
      [261, 392, 523, 784].forEach((f, idx) => {
        play(f, 'sine', idx * 0.05, 0.7, 0.13, (fp, base, t0) => {
          fp.linearRampToValueAtTime(base * 1.25, t0 + 0.65);
        });
      });
    } else if (themeId === 'pharaoh_scarab') {
      this.haptic(80);
      [196, 293, 392, 587].forEach((f, idx) => {
        play(f, 'triangle', idx * 0.06, 0.55, 0.14, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 1.3, t0 + 0.5);
        });
      });
    } else if (themeId === 'sakura_kitsune') {
      this.haptic(65);
      [440, 554, 659, 880, 1108].forEach((f, idx) => {
        play(f, 'sine', idx * 0.05, 0.55, 0.13);
      });
    } else if (themeId === 'artist_paint') {
      this.haptic(75);
      [330, 440, 554, 659, 880].forEach((f, idx) => {
        play(f, 'sine', idx * 0.05, 0.5, 0.14, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 1.45, t0 + 0.45);
        });
      });
    } else if (themeId === 'glacial_wolf') {
      this.haptic(80);
      [190, 310, 460].forEach((f) => {
        play(f, 'sine', 0, 1.4, 0.15, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 1.35, t0 + 0.45);
          fp.exponentialRampToValueAtTime(base * 0.9, t0 + 1.35);
        });
      });
    } else if (themeId === 'imperial_lion') {
      this.haptic(95);
      [62, 102, 154].forEach((f, idx) => {
        play(f, idx === 0 ? 'sawtooth' : 'triangle', 0, 1.4, 0.18, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 0.42, t0 + 1.35);
        });
      });
    } else if (themeId === 'cyber_mecha') {
      this.haptic(85);
      [110, 220, 440, 660].forEach((f, idx) => {
        play(f, idx % 2 === 0 ? 'sawtooth' : 'triangle', 0, 1.4, 0.11, (fp, base, t0) => {
          fp.exponentialRampToValueAtTime(base * 1.8, t0 + 0.35);
          fp.exponentialRampToValueAtTime(base * 0.7, t0 + 1.35);
        });
      });
    } else {
      if (this.sixFanfare) this.sixFanfare();
    }
  }

  uiPop() {
    if (this.muted) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.055);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.08);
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