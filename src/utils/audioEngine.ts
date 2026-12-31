import { clamp, smoothstep } from './math'

/**
 * Procedural Web Audio spatial soundscape engine.
 * Generates deep cosmic ambience, atmospheric entry wind, subtle urban hum,
 * and crystalline interaction chimes without external audio files.
 */
class AudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private spaceGain: GainNode | null = null
  private windGain: GainNode | null = null
  private cityGain: GainNode | null = null
  private initialized = false
  private muted = true

  private init(): void {
    if (this.initialized) return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    this.ctx = ctx

    const master = ctx.createGain()
    master.gain.value = 0.0001
    master.connect(ctx.destination)
    this.masterGain = master

    // Space cosmic sub-harmonic drone
    const spaceBus = ctx.createGain()
    spaceBus.gain.value = 0.55
    const spaceFilter = ctx.createBiquadFilter()
    spaceFilter.type = 'lowpass'
    spaceFilter.frequency.value = 180
    spaceFilter.Q.value = 1.4
    spaceBus.connect(spaceFilter)
    spaceFilter.connect(master)
    this.spaceGain = spaceBus

    const freqs = [41.2, 61.74, 82.41, 123.47]
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator()
      osc.type = i % 2 === 0 ? 'sine' : 'triangle'
      osc.frequency.value = f
      const g = ctx.createGain()
      g.gain.value = i === 0 ? 0.22 : 0.08 / (i + 0.5)
      osc.connect(g)
      g.connect(spaceBus)
      osc.start()
    })

    // Subtle LFO modulating space filter for living cosmos
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.07
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 65
    lfo.connect(lfoGain)
    lfoGain.connect(spaceFilter.frequency)
    lfo.start()

    // White noise buffer for atmospheric wind & city distant hum
    const bufferSize = ctx.sampleRate * 3
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    // Atmospheric entry wind
    const windNoise = ctx.createBufferSource()
    windNoise.buffer = noiseBuffer
    windNoise.loop = true
    const windFilter = ctx.createBiquadFilter()
    windFilter.type = 'bandpass'
    windFilter.frequency.value = 340
    windFilter.Q.value = 0.7
    const windBus = ctx.createGain()
    windBus.gain.value = 0.0001
    windNoise.connect(windFilter)
    windFilter.connect(windBus)
    windBus.connect(master)
    windNoise.start()
    this.windGain = windBus

    // Warm futuristic city distant bed
    const cityNoise = ctx.createBufferSource()
    cityNoise.buffer = noiseBuffer
    cityNoise.loop = true
    const cityFilter = ctx.createBiquadFilter()
    cityFilter.type = 'lowpass'
    cityFilter.frequency.value = 140
    const cityBus = ctx.createGain()
    cityBus.gain.value = 0.0001
    cityNoise.connect(cityFilter)
    cityFilter.connect(cityBus)
    cityBus.connect(master)
    cityNoise.start()
    this.cityGain = cityBus

    this.initialized = true
  }

  public setMuted(muted: boolean): void {
    this.muted = muted
    if (!muted) {
      this.init()
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume()
      }
    }
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.28, now, 0.25)
    }
  }

  public isMuted(): boolean {
    return this.muted
  }

  public updateProgress(p: number): void {
    if (!this.initialized || !this.ctx || !this.spaceGain || !this.windGain || !this.cityGain) return
    const now = this.ctx.currentTime
    const spaceLevel = clamp(1 - smoothstep(0.46, 0.65, p), 0.14, 1) * 0.55
    const windLevel = smoothstep(0.47, 0.56, p) * (1 - smoothstep(0.59, 0.69, p)) * 0.22
    const cityLevel = smoothstep(0.56, 0.72, p) * 0.26

    this.spaceGain.gain.setTargetAtTime(spaceLevel, now, 0.2)
    this.windGain.gain.setTargetAtTime(windLevel, now, 0.2)
    this.cityGain.gain.setTargetAtTime(cityLevel, now, 0.25)
  }

  public playChime(freq = 523.25): void {
    if (this.muted || !this.initialized || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const osc2 = this.ctx.createOscillator()
    const env = this.ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(freq * 1.5, now)

    env.gain.setValueAtTime(0.0001, now)
    env.gain.exponentialRampToValueAtTime(0.06, now + 0.03)
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.65)

    osc.connect(env)
    osc2.connect(env)
    env.connect(this.masterGain)

    osc.start(now)
    osc2.start(now)
    osc.stop(now + 0.7)
    osc2.stop(now + 0.7)
  }
}

export const audioEngine = new AudioEngine()
