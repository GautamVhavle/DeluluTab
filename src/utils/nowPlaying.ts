export interface NowPlayingProgressInput {
  playing: boolean
  progressMs: number
  durationMs: number
}

export interface PlaybackProgress {
  /** Where playback should be right now, clamped to the track length. */
  progressMs: number
  /** 0 to 1 for the progress bar. */
  fraction: number
}

/** Advances the fetched position while a track plays, so the bar does not freeze between refreshes. */
export function playbackProgress(nowPlaying: NowPlayingProgressInput, updatedAt: number, now: number): PlaybackProgress {
  const base = Math.max(0, Number.isFinite(nowPlaying.progressMs) ? nowPlaying.progressMs : 0)
  const duration = Math.max(0, Number.isFinite(nowPlaying.durationMs) ? nowPlaying.durationMs : 0)
  const elapsed = nowPlaying.playing && updatedAt > 0 ? Math.max(0, now - updatedAt) : 0
  const progressMs = duration > 0 ? Math.min(duration, base + elapsed) : base + elapsed
  return {
    progressMs,
    fraction: duration > 0 ? Math.min(1, progressMs / duration) : 0,
  }
}
