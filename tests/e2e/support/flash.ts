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

const linear = (v: number) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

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
