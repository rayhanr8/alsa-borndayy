/**
 * ============================================================================
 * PEMUTAR MUSIK ROMANTIS (Dual Mode)
 * ============================================================================
 * 1. Mode File Audio: Memutar file MP3/OGG/WAV dari config (`assets/music/...`)
 *    atau file yang dipilih langsung dari tombol "Pilih File MP3".
 * 2. Mode Melodi Bawaan (Fallback): Jika file MP3 belum ditambahkan, otomatis
 *    memainkan alunan piano romantis lembut menggunakan Web Audio API.
 */

class RomanticMusicPlayer {
  constructor() {
    this.audio = new Audio();
    this.audio.loop = true;
    this.audio.preload = "metadata";

    this.mode = "checking"; // 'audio' | 'synth'
    this.isPlaying = false;
    this.isMuted = false;

    // Web Audio API synth state
    this.audioCtx = null;
    this.masterGain = null;
    this.synthTimer = null;
    this.synthStep = 0;
    this.synthProgress = 0;

    // Elemen UI
    this.vinylDisc = document.getElementById("vinyl-disc");
    this.vinylWrapper = this.vinylDisc ? this.vinylDisc.closest(".vinyl-wrapper") : null;
    this.playPauseBtn = document.getElementById("play-pause-btn");
    this.playIcon = document.getElementById("play-icon");
    this.miniPlayBtn = document.getElementById("mini-play-btn");
    this.muteBtn = document.getElementById("mute-btn");
    this.muteIcon = document.getElementById("mute-icon");
    this.statusPill = document.getElementById("music-status-pill");
    this.modeHint = document.getElementById("music-mode-hint");
    this.progressBg = document.getElementById("progress-bar-bg");
    this.progressFill = document.getElementById("progress-bar-fill");
    this.currentTimeEl = document.getElementById("current-time");
    this.totalTimeEl = document.getElementById("total-time");
    this.floatingPill = document.getElementById("floating-music-pill");
    this.miniSongState = document.getElementById("mini-song-state");

    this.bindEvents();
  }

  init(musicConfig) {
    this.updateMetadata(musicConfig);

    if (musicConfig && musicConfig.src) {
      this.tryLoadAudioSource(musicConfig.src);
    } else {
      this.switchToSynthMode();
    }
  }

  updateMetadata(musicConfig) {
    const titleEl = document.getElementById("song-title");
    const artistEl = document.getElementById("song-artist");
    const miniTitleEl = document.getElementById("mini-song-title");

    const title = (musicConfig && musicConfig.title) || "Lagu Favoritmu";
    const artist = (musicConfig && musicConfig.artist) || "Soundtrack Kisah Kita";

    if (titleEl) titleEl.textContent = title;
    if (artistEl) artistEl.textContent = artist;
    if (miniTitleEl) miniTitleEl.textContent = title;
  }

  tryLoadAudioSource(src) {
    this.mode = "checking";
    this.audio.src = src;

    const onCanPlay = () => {
      cleanup();
      this.mode = "audio";
      if (this.modeHint) {
        this.modeHint.textContent = "Memutar lagu favorit dari file audio.";
      }
      this.updateTimeDisplay();
      if (this.isPlaying && this.synthTimer) {
        this.stopSynth();
        this.audio.play().catch(() => {});
      }
    };

    const onError = () => {
      cleanup();
      this.switchToSynthMode();
    };

    const cleanup = () => {
      this.audio.removeEventListener("canplay", onCanPlay);
      this.audio.removeEventListener("error", onError);
    };

    this.audio.addEventListener("canplay", onCanPlay, { once: true });
    this.audio.addEventListener("error", onError, { once: true });
    this.audio.load();
  }

  switchToSynthMode() {
    this.mode = "synth";
    if (this.modeHint) {
      this.modeHint.textContent = "Memainkan melodi piano romantis bawaan.";
    }
    if (this.totalTimeEl) this.totalTimeEl.textContent = "∞";
  }

  bindEvents() {
    if (this.playPauseBtn) {
      this.playPauseBtn.addEventListener("click", () => this.toggle());
    }
    if (this.miniPlayBtn) {
      this.miniPlayBtn.addEventListener("click", () => this.toggle());
    }
    if (this.muteBtn) {
      this.muteBtn.addEventListener("click", () => this.toggleMute());
    }

    this.audio.addEventListener("timeupdate", () => this.updateTimeDisplay());
    this.audio.addEventListener("loadedmetadata", () => this.updateTimeDisplay());

    if (this.progressBg) {
      this.progressBg.addEventListener("click", (e) => {
        if (this.mode !== "audio" || !this.audio.duration) return;
        const rect = this.progressBg.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        this.audio.currentTime = ratio * this.audio.duration;
      });
    }
  }

  async play() {
    if (this.mode === "audio" || this.mode === "checking") {
      try {
        await this.audio.play();
        this.mode = "audio";
        this.setPlayingState(true);
      } catch (err) {
        // Jika file audio belum ada atau gagal diputar, fallback ke melodi romantis
        this.switchToSynthMode();
        this.startSynth();
        this.setPlayingState(true);
      }
    } else {
      this.startSynth();
      this.setPlayingState(true);
    }

    if (this.floatingPill) {
      this.floatingPill.hidden = false;
    }
  }

  pause() {
    if (this.mode === "audio") {
      this.audio.pause();
    } else {
      this.stopSynth();
    }
    this.setPlayingState(false);
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.audio.muted = this.isMuted;

    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : 0.16,
        this.audioCtx.currentTime,
        0.04
      );
    }

    if (this.muteIcon) {
      this.muteIcon.textContent = this.isMuted ? "🔇" : "🔊";
    }
  }

  setPlayingState(playing) {
    this.isPlaying = playing;
    if (this.vinylDisc) {
      this.vinylDisc.classList.toggle("is-playing", playing);
    }
    if (this.vinylWrapper) {
      this.vinylWrapper.classList.toggle("is-playing", playing);
    }
    if (this.playIcon) {
      this.playIcon.textContent = playing ? "❚❚" : "▶";
    }
    if (this.miniPlayBtn) {
      this.miniPlayBtn.textContent = playing ? "❚❚" : "▶";
    }
    if (this.statusPill) {
      this.statusPill.textContent = playing ? "Sedang Diputar" : "Dijeda";
    }
    if (this.miniSongState) {
      this.miniSongState.textContent = playing ? "Sedang diputar" : "Dijeda";
    }
  }

  updateTimeDisplay() {
    if (this.mode !== "audio") return;
    const current = this.audio.currentTime || 0;
    const duration = this.audio.duration || 0;

    if (this.currentTimeEl) this.currentTimeEl.textContent = this.formatTime(current);
    if (this.totalTimeEl) {
      this.totalTimeEl.textContent = duration ? this.formatTime(duration) : "0:00";
    }
    if (this.progressFill && duration > 0) {
      const pct = (current / duration) * 100;
      this.progressFill.style.width = `${pct}%`;
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  /* ==========================================================================
     WEB AUDIO API: MELODI PIANO ROMANTIS LEMBUT (C Maj7 - Am7 - F Maj7 - G6)
     ========================================================================== */
  startSynth() {
    if (this.synthTimer) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!this.audioCtx) {
      this.audioCtx = new AudioContextClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.16;

      // Filter hangat agar nada terdengar lembut seperti piano ruangan
      this.warmFilter = this.audioCtx.createBiquadFilter();
      this.warmFilter.type = "lowpass";
      this.warmFilter.frequency.value = 1850;
      this.warmFilter.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    // Progresi akor romantis (Cmaj7 - Am7 - Fmaj7 - G6) + melodi lembut di atasnya
    const progression = [
      { chord: [261.63, 329.63, 392.0, 493.88], melody: [659.25, 587.33, 523.25, 493.88] }, // Cmaj7
      { chord: [220.0, 261.63, 329.63, 392.0], melody: [523.25, 587.33, 659.25, 523.25] },  // Am7
      { chord: [174.61, 220.0, 261.63, 329.63], melody: [659.25, 698.46, 659.25, 523.25] }, // Fmaj7
      { chord: [196.0, 246.94, 293.66, 329.63], melody: [587.33, 493.88, 440.0, 392.0] },   // G6
    ];

    const playStep = () => {
      if (!this.audioCtx || !this.isPlaying) return;

      const chordIndex = Math.floor(this.synthStep / 4) % progression.length;
      const noteIndex = this.synthStep % 4;
      const bar = progression[chordIndex];
      const freq = bar.chord[noteIndex];

      this.playSoftNote(freq, 2.2, 0.5);
      if (noteIndex === 0) {
        // Bass hangat & pad lembut di awal ketukan akor
        this.playSoftNote(freq / 2, 3.1, 0.34);
      }
      if (noteIndex === 0 || noteIndex === 2) {
        // Sentuhan melodi tinggi seperti kotak musik / piano lembut
        this.playSoftNote(bar.melody[noteIndex], 2.1, 0.24);
      }

      this.synthStep += 1;
      this.synthProgress = (this.synthStep % 16) / 16;

      if (this.progressFill) {
        this.progressFill.style.width = `${Math.max(8, this.synthProgress * 100)}%`;
      }
      if (this.currentTimeEl) {
        this.currentTimeEl.textContent = this.formatTime(Math.floor(this.synthStep * 0.72));
      }
    };

    this.isPlaying = true;
    playStep();
    this.synthTimer = setInterval(playStep, 720);
  }

  playSoftNote(freq, duration = 1.8, volumeScale = 0.55) {
    if (!this.audioCtx || !this.masterGain) return;

    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const oscHarmonic = this.audioCtx.createOscillator();
    const noteGain = this.audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = "triangle";
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(0.06, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.38 * volumeScale, now + 0.06);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(this.warmFilter || this.masterGain);

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(now + duration + 0.05);
    oscHarmonic.stop(now + duration + 0.05);
  }

  stopSynth() {
    if (this.synthTimer) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  playCelebrationChime() {
    if (this.isMuted) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!this.audioCtx) {
      this.audioCtx = new AudioContextClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0.16;
      this.warmFilter = this.audioCtx.createBiquadFilter();
      this.warmFilter.type = "lowpass";
      this.warmFilter.frequency.value = 2400;
      this.warmFilter.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    // Arpeggio harp selebrasi (Cmaj9 naik hingga puncak berkilau)
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playSoftNote(freq, 2.4, 0.34);
      }, idx * 85);
    });
  }
}

window.RomanticMusicPlayer = RomanticMusicPlayer;
