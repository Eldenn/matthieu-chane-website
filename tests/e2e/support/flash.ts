// Flash area on real pixels (WCAG 2.3.1, motion.md §8): decodes Playwright PNG screenshots with
// node:zlib (no dependency) and counts the pixels whose relative luminance changes enough to be
// part of a flash.
import { inflateSync } from 'node:zlib'

/** WCAG's general flash area for a 1024 × 768 screen: 341 × 256 px (motion.md §8). */
export const FLASH_AREA_PX = 87_296

interface Image {
  width: number
  height: number
  /** RGBA, 4 bytes per pixel. */
  data: Uint8Array
}

/** Decodes an 8-bit RGB or RGBA, non-interlaced PNG (what Chromium's screenshots are). */
export function decodePng(png: Buffer): Image {
  let offset = 8
  let width = 0
  let height = 0
  let colourType = 0
  const idat: Buffer[] = []
  while (offset < png.length) {
    const length = png.readUInt32BE(offset)
    const type = png.toString('ascii', offset + 4, offset + 8)
    const body = png.subarray(offset + 8, offset + 8 + length)
    if (type === 'IHDR') {
      width = body.readUInt32BE(0)
      height = body.readUInt32BE(4)
      const depth = body[8]
      colourType = body[9]!
      if (depth !== 8 || (colourType !== 2 && colourType !== 6) || body[12] !== 0) {
        throw new Error(`unsupported PNG: depth ${depth}, colour type ${colourType}`)
      }
    } else if (type === 'IDAT') idat.push(body)
    else if (type === 'IEND') break
    offset += 12 + length
  }
  const channels = colourType === 6 ? 4 : 3
  const stride = width * channels
  const raw = inflateSync(Buffer.concat(idat))
  const out = new Uint8Array(width * height * 4)
  let previous = new Uint8Array(stride)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    const current = new Uint8Array(stride)
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? current[x - channels]! : 0
      const b = previous[x]!
      const c = x >= channels ? previous[x - channels]! : 0
      let predictor = 0
      if (filter === 1) predictor = a
      else if (filter === 2) predictor = b
      else if (filter === 3) predictor = (a + b) >> 1
      else if (filter === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      current[x] = (line[x]! + predictor) & 0xff
    }
    for (let x = 0; x < width; x++) {
      out.set(current.subarray(x * channels, x * channels + 3), (y * width + x) * 4)
      out[(y * width + x) * 4 + 3] = channels === 4 ? current[x * 4 + 3]! : 255
    }
    previous = current
  }
  return { width, height, data: out }
}

/** sRGB channel (0–255) to linear light, tabulated: sequences decode millions of pixels. */
const LINEAR = Array.from({ length: 256 }, (_, v) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
})
const linear = (v: number) => LINEAR[v]!

/** WCAG relative luminance of an sRGB pixel. */
export function luminance(r: number, g: number, b: number) {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/**
 * Pixels whose change between two screenshots is half of a flash in WCAG's sense: a change in
 * relative luminance of 10% or more where the darker state is below 0.80.
 */
export function flashingPixels(before: Buffer, after: Buffer): number {
  const a = decodePng(before)
  const b = decodePng(after)
  if (a.width !== b.width || a.height !== b.height) throw new Error('screenshot sizes differ')
  let count = 0
  for (let i = 0; i < a.data.length; i += 4) {
    const la = luminance(a.data[i]!, a.data[i + 1]!, a.data[i + 2]!)
    const lb = luminance(b.data[i]!, b.data[i + 1]!, b.data[i + 2]!)
    if (Math.abs(la - lb) >= 0.1 && Math.min(la, lb) < 0.8) count++
  }
  return count
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface FlashSequence {
  /** Frames analysed (after the first painted one). */
  frames: number
  width: number
  height: number
  /** Opposing changes per pixel (the half flashes of WCAG), over the whole sequence. */
  transitions: Uint16Array
  /**
   * The largest number of pixels that each flashed once (two opposing changes) inside one and
   * the same 1 s window, and that window's start (ms, frame clock).
   */
  maxFlashPixels: number
  maxFlashWindowAt: number | null
}

/**
 * Flashes over a sequence of frames (a CDP screencast), pixel by pixel. Each pixel follows its
 * relative luminance with a hysteresis: an opposing change is a move of 0.1 or more from the last
 * extreme, the darker state below 0.80 (WCAG 2.2), however many frames it takes, so a fade is
 * counted like a cut. Two consecutive opposing changes of one pixel are one flash of that pixel;
 * the result is the largest set of pixels that flashed inside one 1 s window. Pixels inside an
 * `ignore` rectangle (frame pixels) are left out. The sequence starts at `frames[0]`, the first
 * frame the page painted: the navigation from a blank tab is not a flash of the page.
 */
export function flashSequence(
  frames: { at: number; png: Buffer }[],
  ignore: Rect[] = [],
  windowMs = 1000,
): FlashSequence {
  const first = decodePng(frames[0]!.png)
  const { width, height } = first
  const n = width * height
  const ref = new Float32Array(n)
  const dir = new Int8Array(n)
  const last = new Float64Array(n).fill(Number.NaN)
  const transitions = new Uint16Array(n)
  const skip = new Uint8Array(n)
  for (const r of ignore) {
    for (
      let y = Math.max(0, Math.floor(r.y));
      y < Math.min(height, Math.ceil(r.y + r.height));
      y++
    ) {
      for (
        let x = Math.max(0, Math.floor(r.x));
        x < Math.min(width, Math.ceil(r.x + r.width));
        x++
      ) {
        skip[y * width + x] = 1
      }
    }
  }
  /** One flash per pair of consecutive opposing changes: [start, end] in ms. */
  const flashes: number[] = []
  const lum = (img: Image, i: number) =>
    luminance(img.data[i * 4]!, img.data[i * 4 + 1]!, img.data[i * 4 + 2]!)
  for (let i = 0; i < n; i++) ref[i] = lum(first, i)
  let analysed = 0
  for (const frame of frames.slice(1)) {
    const img = decodePng(frame.png)
    if (img.width !== width || img.height !== height) continue
    analysed++
    for (let i = 0; i < n; i++) {
      if (skip[i]) continue
      const l = lum(img, i)
      const r = ref[i]!
      const d = dir[i]!
      if (d > 0 && l > r) ref[i] = l
      else if (d < 0 && l < r) ref[i] = l
      const up = l - ref[i]! >= 0.1 && d <= 0
      const down = ref[i]! - l >= 0.1 && d >= 0
      if ((up || down) && Math.min(l, ref[i]!) < 0.8) {
        if (!Number.isNaN(last[i]!)) flashes.push(i, last[i]!, frame.at)
        last[i] = frame.at
        dir[i] = up ? 1 : -1
        ref[i] = l
        transitions[i] = Math.min(65_535, transitions[i]! + 1)
      }
    }
  }
  let maxFlashPixels = 0
  let maxFlashWindowAt: number | null = null
  const starts = [...new Set(flashes.filter((_, k) => k % 3 === 1))].sort((a, b) => a - b)
  for (const start of starts) {
    const pixels = new Set<number>()
    for (let k = 0; k < flashes.length; k += 3) {
      if (flashes[k + 1]! >= start && flashes[k + 2]! <= start + windowMs) pixels.add(flashes[k]!)
    }
    if (pixels.size > maxFlashPixels) {
      maxFlashPixels = pixels.size
      maxFlashWindowAt = start
    }
  }
  return { frames: analysed, width, height, transitions, maxFlashPixels, maxFlashWindowAt }
}

/** Share of the pixels of `rect` (frame pixels) whose luminance is under `below`. */
export function darkShare(png: Buffer, rect: Rect, below = 0.05): number {
  const img = decodePng(png)
  let dark = 0
  let total = 0
  for (
    let y = Math.max(0, Math.floor(rect.y));
    y < Math.min(img.height, Math.ceil(rect.y + rect.height));
    y++
  ) {
    for (
      let x = Math.max(0, Math.floor(rect.x));
      x < Math.min(img.width, Math.ceil(rect.x + rect.width));
      x++
    ) {
      const i = (y * img.width + x) * 4
      total++
      if (luminance(img.data[i]!, img.data[i + 1]!, img.data[i + 2]!) < below) dark++
    }
  }
  return total === 0 ? 0 : dark / total
}

/** Share of the pixels of the frame close to the hero's yellow (--signal, BRAND §3). */
export function signalShare(png: Buffer): number {
  const img = decodePng(png)
  let yellow = 0
  for (let i = 0; i < img.data.length; i += 4) {
    if (
      Math.abs(img.data[i]! - 247) < 12 &&
      Math.abs(img.data[i + 1]! - 230) < 12 &&
      img.data[i + 2]! < 24
    ) {
      yellow++
    }
  }
  return yellow / (img.width * img.height)
}
