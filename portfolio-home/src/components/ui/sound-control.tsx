import {useRef, useState} from 'react'
import {Volume2, VolumeX} from 'lucide-react'

export function SoundControl() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  async function toggleSound() {
    const player = audio.current
    if (!player) return
    if (!player.paused) {
      player.pause()
      return
    }
    setFailed(false)
    try {
      await player.play()
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setFailed(true)
    }
  }

  return <div className="cinema-audio">
    <button type="button" className="cinema-sound" onClick={toggleSound}>
      {playing ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
      {playing ? 'Sound off' : 'Sound on'}
    </button>
    <audio ref={audio} src="assets/kt-opening-theme.wav" preload="none" loop
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => { setPlaying(false); setFailed(true) }} />
    {failed && <span className="cinema-sound-error" role="status">Sound unavailable. Tap to retry.</span>}
  </div>
}
