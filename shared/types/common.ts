/**
 * A date range. `start` / `end` use ISO partial dates: "YYYY" or "YYYY-MM".
 * `end: null` means "Present".
 */
export interface Period {
  start: string
  end: string | null
}

export interface ImageAsset {
  src: string
  alt: string
  /** Lightweight still shown on cards instead of `src` (e.g. for a heavy animated GIF). */
  poster?: string
  /** Intrinsic size, so a lazy-loaded image reserves its space and the layout does not shift. */
  width?: number
  height?: number
}
