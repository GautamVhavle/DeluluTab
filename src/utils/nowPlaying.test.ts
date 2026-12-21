import { describe, expect, it } from 'vitest'
import { playbackProgress } from './nowPlaying'

describe('playbackProgress', () => {
  const track = { playing: true, progressMs: 30_000, durationMs: 180_000 }

  it('advances with the clock while playing', () => {
    expect(playbackProgress(track, 1_000, 6_000)).toEqual({ progressMs: 35_000, fraction: 35_000 / 180_000 })
  })

  it('stays put while paused', () => {
    expect(playbackProgress({ ...track, playing: false }, 1_000, 60_000)).toEqual({
      progressMs: 30_000,
      fraction: 30_000 / 180_000,
    })
  })

  it('never passes the end of the track and handles unknown durations', () => {
    expect(playbackProgress(track, 1_000, 500_000).progressMs).toBe(180_000)
    expect(playbackProgress({ playing: true, progressMs: 5_000, durationMs: 0 }, 1_000, 4_000).fraction).toBe(0)
  })
})
