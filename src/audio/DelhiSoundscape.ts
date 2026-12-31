import type { VehicleType } from "../physics/BikeController";

/**
 * Spatial Procedural Web Audio Soundscape for Bike Delhi NCR:
 *  - Speed-scaled wind rush
 *  - Authentic bicycle freehub pawl clicking
 *  - Playable brass cycle bell (trring-trring!) & scooter/e-rickshaw horn
 *  - Subtle ambient Delhi traffic / distant Metro rumble
 */
export class DelhiSoundscape {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private muted = false;
  private freehubTimer = 0;

  public unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.42;
    this.master.connect(this.ctx.destination);

    // Pink-ish noise buffer for wind & distant city hum
    const bufLen = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const out = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      out[i] = (b0 + b1 + b2 + white * 0.1) * 0.65;
    }

    // Wind rush loop
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = "bandpass";
    this.windFilter.frequency.value = 420;
    this.windFilter.Q.value = 0.7;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.0;
    windSrc.connect(this.windFilter).connect(this.windGain).connect(this.master);
    windSrc.start();

    // Subtle distant Delhi city rumble
    const ambSrc = this.ctx.createBufferSource();
    ambSrc.buffer = noiseBuf;
    ambSrc.loop = true;
    const ambFilter = this.ctx.createBiquadFilter();
    ambFilter.type = "lowpass";
    ambFilter.frequency.value = 185;
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.16;
    ambSrc.connect(ambFilter).connect(this.ambientGain).connect(this.master);
    ambSrc.start();
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.42, this.ctx.currentTime, 0.08);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public ringBellOrHorn(vehicle: VehicleType) {
    this.unlock();
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;

    if (vehicle === "bicycle") {
      // Classic brass cycle bell "trring-trring!"
      for (const offset of [0, 0.14]) {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(2480, now + offset);
        osc2.frequency.setValueAtTime(5120, now + offset);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.exponentialRampToValueAtTime(0.32, now + offset + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.55);
        osc1.connect(g);
        osc2.connect(g);
        g.connect(this.master);
        osc1.start(now + offset);
        osc2.start(now + offset);
        osc1.stop(now + offset + 0.6);
        osc2.stop(now + offset + 0.6);
      }
    } else {
      // Crisp Delhi scooter / auto dual-tone horn
      for (const freq of [390, 495]) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1400;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.14, now + 0.02);
        g.gain.setValueAtTime(0.14, now + 0.22);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(filter).connect(g).connect(this.master);
        osc.start(now);
        osc.stop(now + 0.36);
      }
    }
  }

  public update(dt: number, speedMs: number, vehicle: VehicleType, isRiding: boolean) {
    if (!this.ctx || !this.master || !this.windGain || !this.windFilter || this.muted) return;
    const now = this.ctx.currentTime;
    const normSpeed = Math.min(1, Math.abs(speedMs) / 20);

    // Wind rush scaled dynamically by speed
    const targetWind = isRiding ? normSpeed * 0.42 : 0.05;
    this.windGain.gain.setTargetAtTime(targetWind, now, 0.12);
    this.windFilter.frequency.setTargetAtTime(320 + normSpeed * 1200, now, 0.12);

    // Freehub pawl click ticks while riding bicycle
    if (isRiding && vehicle === "bicycle" && speedMs > 1.2) {
      const clickRate = Math.min(28, speedMs * 2.1);
      this.freehubTimer += dt * clickRate;
      if (this.freehubTimer >= 1) {
        this.freehubTimer = 0;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.value = 1900 + Math.random() * 250;
        g.gain.setValueAtTime(0.018, now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.014);
        osc.connect(g).connect(this.master);
        osc.start(now);
        osc.stop(now + 0.016);
      }
    }
  }

  public dispose() {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
