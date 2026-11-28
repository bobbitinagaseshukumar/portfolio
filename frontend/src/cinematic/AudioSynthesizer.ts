/**
 * AudioSynthesizer: Pure Web Audio API procedural sound engine
 * Generates cinema-grade sound effects without external audio files:
 * - High-altitude wind rush
 * - Sub-bass seismic smash thud
 * - Ground cracking snap
 * - Resonant shockwave explosion
 * - Energy gamma pulse
 */
export class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;

  constructor() {
    // Lazily initialized on first user interaction or trigger
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.8, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 0.8, this.ctx.currentTime);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Sound 1: Wind rush during descent
   */
  public playWindRush(duration: number = 3.5) {
    this.initContext();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    try {
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1400, this.ctx.currentTime + duration * 0.8);
      filter.Q.value = 3.0;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + duration * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      noise.start();
      noise.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio wind rush error', e);
    }
  }

  /**
   * Sound 2: Massive Ground Smash Impact (Sub-bass drop + high transient crack + resonant boom)
   */
  public playGroundSmash() {
    this.initContext();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const t = this.ctx.currentTime;

    try {
      // 1. Deep Sub-Bass Sine Wave Drop
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.8);

      oscGain.gain.setValueAtTime(1.0, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);

      osc.connect(oscGain);
      oscGain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.8);

      // 2. High-Impact Transient Shock (Filtered noise explosion)
      const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2.5, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBuffer.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.4));
      }

      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(800, t);
      lowpass.frequency.exponentialRampToValueAtTime(90, t + 1.5);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(1.0, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 2.2);

      noiseSource.connect(lowpass);
      lowpass.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      noiseSource.start(t);
      noiseSource.stop(t + 2.5);

      // 3. Crackling Earth Snap (High frequency bite)
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(450, t);
      snapOsc.frequency.exponentialRampToValueAtTime(40, t + 0.15);

      snapGain.gain.setValueAtTime(0.7, t);
      snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      snapOsc.connect(snapGain);
      snapGain.connect(this.masterGain);
      snapOsc.start(t);
      snapOsc.stop(t + 0.25);
    } catch (e) {
      console.warn('Audio smash play error', e);
    }
  }

  /**
   * Sound 3: Gamma energy rise / roar sound
   */
  public playTitanRoar() {
    this.initContext();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const t = this.ctx.currentTime;
    try {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const roarGain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(75, t);
      osc1.frequency.linearRampToValueAtTime(95, t + 1.2);
      osc1.frequency.linearRampToValueAtTime(50, t + 2.5);

      osc2.frequency.setValueAtTime(78, t);
      osc2.frequency.linearRampToValueAtTime(102, t + 1.2);
      osc2.frequency.linearRampToValueAtTime(52, t + 2.5);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, t);
      filter.frequency.linearRampToValueAtTime(750, t + 1.0);
      filter.frequency.linearRampToValueAtTime(200, t + 2.5);

      roarGain.gain.setValueAtTime(0.01, t);
      roarGain.gain.linearRampToValueAtTime(0.4, t + 0.8);
      roarGain.gain.exponentialRampToValueAtTime(0.001, t + 2.6);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(roarGain);
      roarGain.connect(this.masterGain);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 2.6);
      osc2.stop(t + 2.6);
    } catch (e) {
      console.warn('Audio roar error', e);
    }
  }
}
