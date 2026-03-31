'use client'

import { Music, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../../../components/ui/primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../../../components/ui/primitives/dialog'
import { Slider } from '../../../../../components/ui/slider'
import useAudio from '../../../../../store/use-audio'
import { useI18n } from '../../../../../i18n'

const TRACKS = [
  { id: 'ballroom', name: 'Ballroom in Miniature', file: 'Ballroom in Miniature.mp3' },
  { id: 'blueprints', name: 'Blueprints in Springtime', file: 'Blueprints in Springtime.mp3' },
  { id: 'clockwork', name: 'Clockwork Tea Party', file: 'Clockwork Tea Party.mp3' },
  { id: 'clockwork-alt', name: 'Clockwork Tea Party (Alt)', file: 'Clockwork Tea Party (Alternate).mp3' },
  { id: 'teacups', name: 'Clockwork Teacups', file: 'Clockwork Teacups.mp3' },
  { id: 'parlor', name: 'Evening in the Parlor', file: 'Evening in the Parlor.mp3' },
  { id: 'atrium', name: 'Glass Atrium', file: 'Glass Atrium.mp3' },
  { id: 'moonlight', name: 'Moonlight On The Drafting Table', file: 'Moonlight On The Drafting Table.mp3' },
  { id: 'garden', name: 'Sunlit Garden Reverie', file: 'Sunlit Garden Reverie.mp3' },
  { id: 'waltz', name: 'Sunlit Waltz in Pastel Hues', file: 'Sunlit Waltz in Pastel Hues.mp3' },
] as const

type TrackId = (typeof TRACKS)[number]['id']

export function MusicPlayerDialog() {
  const { t } = useI18n()
  const {
    radioVolume,
    isRadioPlaying,
    setRadioVolume,
    setRadioPlaying,
  } = useAudio()

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  const currentTrack = TRACKS[currentTrackIndex]

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(`/audios/radios/classic/${currentTrack.file}`)
      audioRef.current.loop = true
      audioRef.current.addEventListener('canplaythrough', () => setIsLoaded(true))
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = radioVolume / 100
    }
  }, [radioVolume])

  useEffect(() => {
    if (audioRef.current) {
      if (isRadioPlaying) {
        audioRef.current.play().catch(console.error)
      } else {
        audioRef.current.pause()
      }
    }
  }, [isRadioPlaying])

  const handlePlayPause = () => {
    setRadioPlaying(!isRadioPlaying)
  }

  const handlePrevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length)
  }

  const handleNextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length)
  }

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = `/audios/radios/classic/${currentTrack.file}`
      if (isRadioPlaying) {
        audioRef.current.play().catch(console.error)
      }
    }
  }, [currentTrackIndex, currentTrack.file])

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full justify-start gap-2" variant="outline">
          <Music className="size-4" />
          {t.musicPlayer.title}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t.musicPlayer.title}</DialogTitle>
          <DialogDescription>{t.musicPlayer.description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="flex items-center justify-center gap-4 py-2">
            <Button size="icon" variant="ghost" onClick={handlePrevTrack}>
              <SkipBack className="size-4" />
            </Button>
            <Button
              size="lg"
              onClick={handlePlayPause}
              variant={isRadioPlaying ? 'default' : 'outline'}
            >
              {isRadioPlaying ? (
                <Pause className="size-6" />
              ) : (
                <Play className="size-6" />
              )}
            </Button>
            <Button size="icon" variant="ghost" onClick={handleNextTrack}>
              <SkipForward className="size-4" />
            </Button>
          </div>

          <div className="text-center">
            <div className="font-medium">{currentTrack.name}</div>
            <div className="text-xs text-muted-foreground">
              {currentTrackIndex + 1} / {TRACKS.length}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-medium text-sm">{t.audio.volume}</label>
              <span className="text-muted-foreground text-sm">{radioVolume}%</span>
            </div>
            <Slider
              max={100}
              onValueChange={(value) => value[0] !== undefined && setRadioVolume(value[0])}
              step={1}
              value={[radioVolume]}
            />
          </div>

          <div className="space-y-2">
            <label className="font-medium text-sm">{t.musicPlayer.selectStation}</label>
            <div className="max-h-48 space-y-1 overflow-y-auto">
              {TRACKS.map((track, index) => (
                <Button
                  key={track.id}
                  className="w-full justify-start gap-2 text-xs"
                  onClick={() => setCurrentTrackIndex(index)}
                  variant={currentTrackIndex === index ? 'secondary' : 'ghost'}
                >
                  <Music className="size-3" />
                  <span className="truncate">{track.name}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
