/**
 * Thin wrapper around the browser SpeechRecognition API (webkitSpeechRecognition
 * on iOS Safari / Chrome). Auto-restarts when the engine stops mid-session,
 * accumulates final transcript chunks, and exposes interim text for live display.
 */

type SR = any

export interface SpeechCapture {
  finalText: string
  interimText: string
}

export function speechSupported(): boolean {
  return !!(
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  )
}

export class SpeechEngine {
  private rec: SR = null
  private active = false
  finalText = ''
  interimText = ''
  onUpdate: ((c: SpeechCapture) => void) | null = null

  start() {
    const Ctor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!Ctor) return false
    this.finalText = ''
    this.interimText = ''
    this.active = true
    this.spawn(Ctor)
    return true
  }

  private spawn(Ctor: any) {
    const rec = new Ctor()
    this.rec = rec
    rec.lang = 'en-US'
    rec.continuous = true
    rec.interimResults = true
    rec.onresult = (e: any) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) {
          this.finalText += res[0].transcript + ' '
        } else {
          interim += res[0].transcript
        }
      }
      this.interimText = interim
      this.onUpdate?.({ finalText: this.finalText, interimText: this.interimText })
    }
    rec.onend = () => {
      // iOS Safari stops the recognizer every few sentences — restart while active
      if (this.active) {
        try {
          this.spawn(Ctor)
        } catch {
          /* ignore */
        }
      }
    }
    rec.onerror = (e: any) => {
      // 'no-speech' and 'aborted' are routine; onend fires after and restarts
      console.warn('speech error', e.error)
    }
    try {
      rec.start()
    } catch {
      /* start() throws if called while already running */
    }
  }

  stop(): string {
    this.active = false
    try {
      this.rec?.stop()
    } catch {
      /* ignore */
    }
    const text = (this.finalText + ' ' + this.interimText).trim()
    this.finalText = text
    this.interimText = ''
    return text
  }
}
