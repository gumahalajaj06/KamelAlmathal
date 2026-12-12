class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private sfxVolume = 0.7;
  private musicEnabled = false;
  private musicVolume = 0.35;
  private musicInterval: number | null = null;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(opts: {
    sfxEnabled: boolean;
    sfxVolume: number;
    musicEnabled: boolean;
    musicVolume: number;
  }): void {
    this.sfxEnabled = opts.sfxEnabled;
    this.sfxVolume = opts.sfxVolume;
    const shouldToggleMusic = this.musicEnabled !== opts.musicEnabled;
    this.musicEnabled = opts.musicEnabled;
    this.musicVolume = opts.musicVolume;

    if (shouldToggleMusic) {
      if (this.musicEnabled) {
        this.startAmbientMusic();
      } else {
        this.stopAmbientMusic();
      }
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.16,
    delaySec = 0,
  ): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const vol = Math.max(0.001, gainLevel * this.sfxVolume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playTap(): void {
    this.playTone(520, 0.055, 'triangle', 0.1);
  }

  public playCorrect(combo = 1): void {
    const pitchBoost = Math.min(combo - 1, 5) * 28;
    this.playTone(523.25 + pitchBoost, 0.14, 'triangle', 0.18, 0);
    this.playTone(659.25 + pitchBoost, 0.16, 'triangle', 0.18, 0.07);
    this.playTone(783.99 + pitchBoost, 0.24, 'sine', 0.2, 0.14);
  }

  public playWrong(): void {
    this.playTone(210, 0.16, 'sawtooth', 0.09, 0);
    this.playTone(165, 0.22, 'triangle', 0.12, 0.08);
  }

  public playCoin(): void {
    this.playTone(987.77, 0.09, 'sine', 0.14, 0);
    this.playTone(1318.51, 0.18, 'sine', 0.15, 0.06);
  }

  public playHint(): void {
    this.playTone(698.46, 0.12, 'sine', 0.12, 0);
    this.playTone(880, 0.18, 'sine', 0.13, 0.08);
  }

  public playTick(): void {
    this.playTone(860, 0.035, 'square', 0.04, 0);
  }

  public playLevelComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'triangle', 0.18, idx * 0.09);
    });
  }

  public startAmbientMusic(): void {
    if (this.musicInterval !== null || !this.musicEnabled) return;
    // Hijaz-inspired soothing Arabian pentatonic motif
    const scale = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 554.37, 587.33];
    const pattern = [0, 2, 4, 3, 2, 1, 0, 4, 5, 4, 2, 1];

    const playNextNote = () => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const freq = scale[pattern[this.noteIndex % pattern.length]];
      this.noteIndex += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const vol = Math.max(0.001, 0.045 * this.musicVolume);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    };

    playNextNote();
    this.musicInterval = window.setInterval(playNextNote, 1100);
  }

  public stopAmbientMusic(): void {
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
