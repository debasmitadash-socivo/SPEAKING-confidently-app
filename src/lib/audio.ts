import { AudioFrame } from './types'

/**
 * Captures mic audio and samples loudness (RMS) + pitch (autocorrelation)
 * ~20 times per second. Used for pause detection, monotone detection and
 * volume dynamics. Degrades gracefully: if the mic stream can't be opened
 * (e.g. iOS gives the mic exclusively to speech recognition), callers get
 * an empty frame list and metrics fall back to transcript-only analysis.
 */
export class AudioSampler {
  private ctx: AudioContext | null = null
  private stream: MediaStream | null = null
  private analyser: AnalyserNode | null = null
  private timer: number | null = null
  private startedAt = 0
  frames: AudioFrame[] = []

  async start(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      })
      const AC = window.AudioContext || (window as any).webkitAudioContext
      this.ctx = new AC()
      if (this.ctx.state === 'suspended') await this.ctx.resume()
      const src = this.ctx.createMediaStreamSource(this.stream)
      this.analyser = this.ctx.createAnalyser()
      this.analyser.fftSize = 2048
      src.connect(this.analyser)
      this.frames = []
      this.startedAt = performance.now()
      const buf = new Float32Array(this.analyser.fftSize)
      this.timer = window.setInterval(() => {
        if (!this.analyser || !this.ctx) return
        this.analyser.getFloatTimeDomainData(buf)
        const rms = computeRms(buf)
        const pitch = rms > 0.015 ? autoCorrelate(buf, this.ctx.sampleRate) : 0
        this.frames.push({ t: performance.now() - this.startedAt, rms, pitch })
      }, 50)
      return true
    } catch (e) {
      console.warn('AudioSampler unavailable:', e)
      return false
    }
  }

  /** current loudness 0..1 for the live visualizer */
  currentLevel(): number {
    const last = this.frames[this.frames.length - 1]
    return last ? Math.min(1, last.rms * 8) : 0
  }

  stop(): AudioFrame[] {
    if (this.timer !== null) clearInterval(this.timer)
    this.timer = null
    this.stream?.getTracks().forEach((t) => t.stop())
    this.ctx?.close().catch(() => {})
    this.ctx = null
    this.stream = null
    this.analyser = null
    return this.frames
  }
}

function computeRms(buf: Float32Array): number {
  let sum = 0
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
  return Math.sqrt(sum / buf.length)
}

/**
 * Basic autocorrelation pitch detector. Returns fundamental frequency in Hz,
 * or 0 when no clear pitch is found. Good enough for "is the speaker varying
 * their intonation" — not for music.
 */
function autoCorrelate(buf: Float32Array, sampleRate: number): number {
  const SIZE = buf.length
  const MAX_LAG = Math.floor(sampleRate / 70) // 70 Hz floor
  const MIN_LAG = Math.floor(sampleRate / 350) // 350 Hz ceiling
  let bestLag = -1
  let bestCorr = 0
  let rmsEnergy = 0
  for (let i = 0; i < SIZE; i++) rmsEnergy += buf[i] * buf[i]
  if (rmsEnergy / SIZE < 0.0002) return 0

  for (let lag = MIN_LAG; lag <= MAX_LAG && lag < SIZE / 2; lag++) {
    let corr = 0
    for (let i = 0; i < SIZE - lag; i += 2) corr += buf[i] * buf[i + lag]
    if (corr > bestCorr) {
      bestCorr = corr
      bestLag = lag
    }
  }
  if (bestLag <= 0 || bestCorr / rmsEnergy < 0.3) return 0
  return sampleRate / bestLag
}
