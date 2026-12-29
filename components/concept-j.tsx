'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AWARDS,
  EMAIL,
  FACTS,
  HIGHLIGHTS,
  HOME_BIO,
  HOME_INTRO,
  MUSIC_INTRO,
  MUSIC_RELEASES,
  NOTES,
  PROJECTS,
  PUBLICATIONS,
  SWIM_MEDAL_TOTAL,
  VOLUNTEERING,
} from '@/app/data'
import { PORTFOLIO_WORKS } from '@/app/music-technology/works'

/**
 * Preview-only concept J: a dithered nebula. Soft clouds of gas in four colours,
 * drawn at low resolution with an ordered dither, sit behind the page.
 * Scrolling flies into the cloud so it opens up, each section has its own
 * small space piece, and every picture dissolves in through the same dither.
 */

const BG = '#0A0807'
const FG = '#EDE3D6'
const DIM = '#8C7F72'
const HOT = '#F08A3C'
const LINE = '#ffffff14'
const mono = 'font-[family-name:var(--font-geist)]'

/* ---------------- ordered dither ---------------- */

function bayer(n: number): number[] {
  let m = [0]
  let size = 1
  while (size < n) {
    const next = new Array(size * size * 4)
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const v = m[y * size + x] * 4
        next[y * size * 2 + x] = v
        next[y * size * 2 + x + size] = v + 2
        next[(y + size) * size * 2 + x] = v + 3
        next[(y + size) * size * 2 + x + size] = v + 1
      }
    m = next
    size *= 2
  }
  return m.map((v) => (v + 0.5) / (n * n))
}
const B4 = bayer(4)
const B8 = bayer(8)

// colour ramps from dark to light, stored little-endian (ABGR) for ImageData
const ramp = (...hex: string[]) => hex.map((h) => (0xff000000 | (parseInt(h.slice(4, 6), 16) << 16) | (parseInt(h.slice(2, 4), 16) << 8) | parseInt(h.slice(0, 2), 16)) >>> 0)
const TEAL = ramp('0A0807', '062B36', '0E6E78', '34C3B8', 'C8FFF2')
const VIOLET = ramp('0A0807', '1B1140', '4B2A9E', '8E5BE8', 'DCC8FF')
const MAGENTA = ramp('0A0807', '3A0E33', '9A1F6E', 'E8509A', 'FFC8DE')
const GOLD = ramp('0A0807', '3D1C06', 'A8501A', 'F0A03C', 'FFE9B0')
const RAMPS = [TEAL, VIOLET, MAGENTA, GOLD]
const PALETTE = GOLD

/** A tiling cloud texture, sampled at several scales to build the nebula. */
const TEX = 256
let cloud: Float32Array | null = null
function cloudTex() {
  if (cloud) return cloud
  const out = new Float32Array(TEX * TEX)
  let amp = 1
  let total = 0
  for (const n of [4, 8, 16, 32, 64]) {
    const g = new Float32Array(n * n)
    for (let i = 0; i < g.length; i++) g[i] = Math.random()
    const cell = TEX / n
    for (let y = 0; y < TEX; y++) {
      const gy = y / cell
      const y0 = gy | 0
      const y1 = (y0 + 1) % n
      let fy = gy - y0
      fy = fy * fy * (3 - 2 * fy)
      for (let x = 0; x < TEX; x++) {
        const gx = x / cell
        const x0 = gx | 0
        const x1 = (x0 + 1) % n
        let fx = gx - x0
        fx = fx * fx * (3 - 2 * fx)
        const top = g[y0 * n + x0] + (g[y0 * n + x1] - g[y0 * n + x0]) * fx
        const bot = g[y1 * n + x0] + (g[y1 * n + x1] - g[y1 * n + x0]) * fx
        out[y * TEX + x] += (top + (bot - top) * fy) * amp
      }
    }
    total += amp
    amp *= 0.5
  }
  for (let i = 0; i < out.length; i++) out[i] /= total
  cloud = out
  return out
}

/* ---------------- the field ---------------- */

function Field() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0
    let H = 0
    let img: ImageData
    let buf: Uint32Array
    let stars = new Float32Array(0)
    const size = () => {
      const scale = Math.max(3, window.innerWidth / 480)
      W = Math.ceil(window.innerWidth / scale)
      H = Math.ceil(window.innerHeight / scale)
      canvas.width = W
      canvas.height = H
      img = ctx.createImageData(W, H)
      buf = new Uint32Array(img.data.buffer)
      stars = new Float32Array(W * H)
      for (let i = 0; i < stars.length; i++) if (Math.random() > 0.9972) stars[i] = 0.2 + Math.random() * 0.8
    }
    size()
    const tex = cloudTex()
    const samp = (x: number, y: number) => {
      const x0 = Math.floor(x)
      const y0 = Math.floor(y)
      const fx = x - x0
      const fy = y - y0
      const xa = x0 & 255
      const xb = (x0 + 1) & 255
      const ya = (y0 & 255) << 8
      const yb = ((y0 + 1) & 255) << 8
      const top = tex[ya + xa] + (tex[ya + xb] - tex[ya + xa]) * fx
      const bot = tex[yb + xa] + (tex[yb + xb] - tex[yb + xa]) * fx
      return top + (bot - top) * fy
    }
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let raf = 0
    let h = 0
    let lastT = 0
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (now - lastT < 30 && lastT) return
      lastT = now
      const t = reduce ? 0 : now / 1000
      const target = Math.min(1, window.scrollY / (window.innerHeight * 1.1))
      h += (target - h) * 0.1
      ptr.x += (ptr.tx - ptr.x) * 0.04
      ptr.y += (ptr.ty - ptr.y) * 0.04
      const max = document.documentElement.scrollHeight - window.innerHeight
      const left = max > 0 ? (max - window.scrollY) / window.innerHeight : 1
      // at the very end of the page the clouds gather again
      const fT = Math.max(0, Math.min(1, 1 - left / 0.9))
      const f = fT * fT * (3 - 2 * fT)
      const e = h * h * (3 - 2 * h) * (1 - f)
      const aspect = W / H
      const wide = aspect > 1
      const cx = (wide ? 0.62 : 0.5) + (ptr.x - 0.5) * 0.04
      const cy = (wide ? 0.46 : 0.38) + (ptr.y - 0.5) * 0.04
      // scrolling flies into the cloud: it grows, thins and opens up
      const zoom = 1 / (1 + e * 1.3)
      const envR = 0.72 + e * 1.6
      const gain = 2.1 * (1 - e * 0.72)
      const core = 0.55 * (1 - e)
      const d1 = t * 1.6
      const d2 = t * 2.4
      // a shooting star every few seconds
      const sT = (t % 6.5) / 0.9
      const seed = Math.floor(t / 6.5)
      const shx = ((seed * 0.618) % 1) * 0.8 + 0.1 + sT * 0.28
      const shy = ((seed * 0.377) % 1) * 0.5 + sT * 0.16
      const shoot = !reduce && sT < 1
      for (let y = 0; y < H; y++) {
        const v0 = (y / H - cy) / (wide ? 1 : aspect)
        const v = v0 * zoom
        for (let x = 0; x < W; x++) {
          const u0 = (x / W - cx) * (wide ? aspect : 1)
          const u = u0 * zoom
          const wx = samp(u * 60 + d1 + 11, v * 60 + 40) - 0.5
          const wy = samp(u * 60 + 90, v * 60 - d1 + 7) - 0.5
          let d = samp(u * 105 + wx * 80 + d1, v * 105 + wy * 80) * 0.68 + samp(u * 270 + wy * 110 - d2 + 50, v * 270 + wx * 110 + 120) * 0.32
          d = (d - 0.3) / 0.36
          if (d < 0) d = 0
          const rr = (u0 * u0 * 0.75 + v0 * v0 * 1.25) / (envR * envR)
          const r2 = u0 * u0 + v0 * v0
          let a = d * Math.exp(-rr * 2.4) * gain + Math.exp(-r2 / 0.02) * core
          if (shoot) {
            const px = x / W - shx
            const py = (y / H - shy) / aspect
            const along = -(px * 0.868 + py * 0.496)
            const off = px * 0.496 - py * 0.868
            if (along > 0 && along < 0.16 && off > -0.004 && off < 0.004) a += (1 - along / 0.16) * (1 - sT) * 0.9
          }
          const st = stars[y * W + x]
          if (st) {
            const tw = st * (0.55 + 0.45 * Math.sin(t * 1.5 + st * 40))
            if (tw > a) a = tw
          }
          if (a > 1) a = 1
          const th = B4[(x & 3) + ((y & 3) << 2)]
          // which colour the gas is here, dithered between neighbouring ramps
          let hv = ((samp(u * 70 + wx * 40 + 200 + t * 0.7, v * 70 + wy * 40 + 300) - 0.36) / 0.26) * 3
          if (hv < 0) hv = 0
          else if (hv > 3) hv = 3
          let ri = hv | 0
          if (ri < 3 && hv - ri > B4[((x + 2) & 3) + (((y + 1) & 3) << 2)]) ri++
          const lv = a * 4
          let i = lv | 0
          if (i < 4 && lv - i > th) i++
          buf[y * W + x] = RAMPS[ri][i]
        }
      }
      ctx.putImageData(img, 0, 0)
    }
    raf = requestAnimationFrame(draw)
    const move = (ev: PointerEvent) => {
      ptr.tx = ev.clientX / window.innerWidth
      ptr.ty = ev.clientY / window.innerHeight
    }
    const vis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(draw)
    }
    window.addEventListener('resize', size)
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', vis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" style={{ imageRendering: 'pixelated' }} />
}

/* ---------------- dither reveal ---------------- */

/** Covers its children with dither cells that clear as the block scrolls up the screen. */
function Dissolve({ children, className = '' }: { children: ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = wrap.current!
    const canvas = cv.current!
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.style.display = 'none'
      return
    }
    const ctx = canvas.getContext('2d')!
    const CELL = 7
    let last = -1
    let raf = 0
    const paint = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const prog = Math.max(0, Math.min(1, (vh * 0.98 - r.top) / (vh * 0.5)))
      if (Math.abs(prog - last) < 0.004) return
      last = prog
      if (prog >= 1) {
        canvas.style.display = 'none'
        return
      }
      canvas.style.display = 'block'
      const w = Math.ceil(r.width / CELL)
      const hh = Math.ceil(r.height / CELL)
      if (canvas.width !== w || canvas.height !== hh) {
        canvas.width = w
        canvas.height = hh
      }
      const img = ctx.createImageData(w, hh)
      const buf = new Uint32Array(img.data.buffer)
      for (let y = 0; y < hh; y++)
        for (let x = 0; x < w; x++) {
          // the pattern clears from the bottom edge first, like ink lifting
          const th = B8[(x & 7) + ((y & 7) << 3)] * 0.75 + (1 - y / hh) * 0.25
          const lead = prog * 1.12
          buf[y * w + x] = th > lead ? PALETTE[0] : th > lead - 0.07 ? PALETTE[3] : 0
        }
      ctx.putImageData(img, 0, 0)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`}>
      {children}
      <canvas ref={cv} aria-hidden className="pointer-events-none absolute inset-0 z-10 h-full w-full" style={{ imageRendering: 'pixelated' }} />
    </div>
  )
}

/* ---------------- small space pieces ---------------- */

type Kind = 'planet' | 'galaxy' | 'orbit' | 'pulsar' | 'comet' | 'constellation' | 'moon'

const STARS: [number, number][] = [[-0.72, 0.3], [-0.38, -0.12], [-0.05, 0.14], [0.22, -0.34], [0.5, -0.2], [0.74, 0.22], [0.36, 0.48]]
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6]]

function seg(u: number, v: number, a: [number, number], b: [number, number]) {
  const ex = b[0] - a[0]
  const ey = b[1] - a[1]
  const q = Math.max(0, Math.min(1, ((u - a[0]) * ex + (v - a[1]) * ey) / (ex * ex + ey * ey)))
  return Math.hypot(u - a[0] - ex * q, v - a[1] - ey * q)
}

/** Brightness at (u, v) in -1..1 for each piece. */
const SHAPES: Record<Kind, (u: number, v: number, t: number) => number> = {
  planet(u, v, t) {
    const c = Math.cos(-0.38)
    const s = Math.sin(-0.38)
    const ru = u * c - v * s
    const rv = u * s + v * c
    const r = Math.hypot(u, v) / 0.5
    const rr = Math.hypot(ru, rv / 0.26) / 0.95
    const ring = rr > 0.66 && rr < 1 ? 0.42 + 0.3 * Math.sin(rr * 58) : 0
    if (r < 1) {
      if (ring && rv > 0) return ring
      const z = Math.sqrt(1 - r * r)
      const l = (u / 0.5) * -0.55 + (v / 0.5) * -0.45 + z * 0.7
      const bands = 0.78 + 0.22 * Math.sin((rv / 0.5) * 13 + Math.sin((ru / 0.5) * 3 + t * 0.4))
      return Math.max(0.05, l) * bands
    }
    return ring
  },
  moon(u, v) {
    const r = Math.hypot(u, v) / 0.62
    if (r >= 1) return 0
    const z = Math.sqrt(1 - r * r)
    const l = (u / 0.62) * -0.82 + (v / 0.62) * -0.25 + z * 0.3
    const crater = Math.hypot(u + 0.22, v - 0.1) < 0.11 || Math.hypot(u + 0.02, v + 0.3) < 0.07 || Math.hypot(u + 0.36, v + 0.22) < 0.05 ? 0.7 : 1
    return Math.max(0.03, l) * crater
  },
  galaxy(u, v, t) {
    const c = Math.cos(0.5)
    const s = Math.sin(0.5)
    const x = u * c - v * s
    const y = (u * s + v * c) / 0.5
    const r = Math.hypot(x, y)
    const arm = Math.cos(2 * Math.atan2(y, x) - 5.5 * Math.log(r + 0.06) + t * 0.35)
    const disc = Math.max(0, 1 - r / 0.98)
    return disc * (0.2 + 0.8 * Math.max(0, arm) ** 2) * 0.9 + Math.exp(-((r / 0.13) ** 2))
  },
  orbit(u, v, t) {
    const y = v / 0.42
    const r = Math.hypot(u, y)
    let a = Math.exp(-((Math.hypot(u, v) / 0.09) ** 2)) * 1.2
    const radii = [0.32, 0.58, 0.9]
    for (let k = 0; k < 3; k++) {
      if (Math.abs(r - radii[k]) < 0.016) a = Math.max(a, 0.3)
      const ang = t * (0.9 - k * 0.27) + k * 2.1
      const bx = Math.cos(ang) * radii[k]
      const by = Math.sin(ang) * radii[k] * 0.42
      const d = Math.hypot(u - bx, v - by) / (0.05 + k * 0.015)
      if (d < 1) a = Math.max(a, 1 - d * d * 0.5)
    }
    return a
  },
  pulsar(u, v, t) {
    const r = Math.hypot(u, v)
    const th = Math.atan2(v, u)
    const beam = Math.exp(-((Math.sin(th - t * 0.9) / 0.09) ** 2)) * Math.max(0, 1 - r)
    const pulse = Math.sin(r * 16 - t * 5) > 0.93 ? 0.3 * Math.max(0, 1 - r) : 0
    return beam + pulse + Math.exp(-((r / 0.1) ** 2)) * 1.3
  },
  comet(u, v, t) {
    const k = (t * 0.22) % 1
    const hx = -1.3 + k * 2.6
    const hy = 0.75 - k * 1.5
    const px = u - hx
    const py = v - hy
    const along = -(px * 0.866 - py * 0.5)
    const off = px * 0.5 + py * 0.866
    let a = Math.exp(-((Math.hypot(px, py) / 0.07) ** 2)) * 1.3
    if (along > 0 && along < 1) {
      const w = 0.02 + along * 0.13
      a += (1 - along) ** 2 * Math.exp(-((off / w) ** 2)) * (0.75 + 0.25 * Math.sin(off * 90))
    }
    return a
  },
  constellation(u, v, t) {
    let a = 0
    for (const [i, j] of LINKS) if (seg(u, v, STARS[i], STARS[j]) < 0.011) a = 0.3
    STARS.forEach(([x, y], i) => {
      const d = Math.hypot(u - x, v - y) / (0.05 + 0.02 * Math.sin(t * 1.6 + i * 1.9))
      if (d < 1) a = Math.max(a, 1 - d * d * 0.6)
    })
    return a
  },
}

/** One dithered space piece, animated only while it is on screen. */
const TINT: Record<Kind, number[]> = { planet: GOLD, galaxy: VIOLET, orbit: TEAL, pulsar: MAGENTA, comet: TEAL, constellation: GOLD, moon: VIOLET }

function Glyph({ kind, className = '' }: { kind: Kind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const S = 84
    canvas.width = S
    canvas.height = S
    const img = ctx.createImageData(S, S)
    const buf = new Uint32Array(img.data.buffer)
    const shape = SHAPES[kind]
    const pal = TINT[kind]
    let raf = 0
    let seen = false
    let lastT = 0
    const draw = (now: number) => {
      raf = seen && !reduce ? requestAnimationFrame(draw) : 0
      if (now - lastT < 45 && lastT) return
      lastT = now
      const t = reduce ? 2 : now / 1000
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          let a = shape((x / S) * 2 - 1, (y / S) * 2 - 1, t)
          if (a > 1) a = 1
          const lv = a * 4
          let i = lv | 0
          if (i < 4 && lv - i > B4[(x & 3) + ((y & 3) << 2)]) i++
          buf[y * S + x] = i ? pal[i] : 0
        }
      ctx.putImageData(img, 0, 0)
    }
    const io = new IntersectionObserver(([en]) => {
      seen = en.isIntersecting
      if (seen && !raf) raf = requestAnimationFrame(draw)
    })
    io.observe(canvas)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [kind])
  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} style={{ imageRendering: 'pixelated' }} />
}

/** A muted loop that only plays while it is on screen. */
function Loop({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-label={alt} className="absolute inset-0 h-full w-full object-cover" />
}

/* ---------------- content ---------------- */

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

const WORK: { id: string; img: string; video?: string; poster?: string; line: string; note: string; facts: string[] }[] = [
  {
    id: 'project2',
    img: '/media/projects/scribe/redesign-home.jpg',
    line: 'A study app that turns your notes into guided practice. I started it with friends and lead development.',
    note: NOTES.scribe[3],
    facts: ['~8,000 users', '27 countries', '1st, HackHarvard China ’25'],
  },
  {
    id: 'project1',
    img: '/media/projects/studious/redesign-marking.jpg',
    line: 'A learning-management system for teachers. I started it in 2023 and lead development with seven students.',
    note: NOTES.studious[4],
    facts: ['in teacher testing, Romania', '3 school demos', '4 pilots planned, Nepal'],
  },
  {
    id: 'project-beehave',
    img: '/media/projects/beehave/home.jpg',
    video: '/media/projects/beehave/demo.mp4',
    poster: '/media/projects/beehave/demo-poster.jpg',
    line: 'A macOS focus companion. A cartoon bee notices when you drift and tells you off out loud.',
    note: '',
    facts: ['macOS menu bar app', 'camera frames never stored', 'beehave.study'],
  },
  {
    id: 'project-duet',
    img: '/media/projects/duet/waits.jpg',
    line: 'A practice companion for violin and piano. It waits for the phrase to finish, then gives one piece of feedback.',
    note: '',
    facts: ['iOS app and coach server', 'one note for the teacher', 'goduet.app'],
  },
]
const REST = PROJECTS.filter((p) => !WORK.some((w) => w.id === p.id))

const TILES: { src: string; video?: string; cap: string }[] = [
  { src: '/media/loops/driver.jpg', video: '/media/vex/driver.mp4', cap: 'driver control, VEX team 15520X' },
  { src: '/media/loops/reel.jpg', video: '/media/swim/reel.mp4', cap: 'training in China' },
  { src: '/media/vex/worlds-team.jpeg', cap: 'at Worlds' },
  { src: '/media/loops/freestyle.jpg', video: '/media/loops/freestyle.mp4', cap: 'race day' },
  { src: '/media/tech/check-in.jpg', video: '/media/tech/check-in.mp4', cap: 'arriving with the team' },
  { src: '/media/swim/lake-medals.webp', cap: 'after the 2026 MLS open water relay' },
]
const PERFORMANCES = PORTFOLIO_WORKS.filter((w) => w.video)

const SECTIONS: [string, string, Kind][] = [
  ['bio', 'bio', 'planet'],
  ['projects', 'projects', 'galaxy'],
  ['research', 'research', 'orbit'],
  ['music', 'music', 'pulsar'],
  ['off-screen', 'off screen', 'comet'],
  ['record', 'record', 'constellation'],
  ['contact', 'contact', 'moon'],
]

function Section({ id, children }: { id: string; children: ReactNode }) {
  const idx = SECTIONS.findIndex(([s]) => s === id)
  const [, label, kind] = SECTIONS[idx]
  return (
    <section id={id} data-sec className="scroll-mt-10 border-t py-16 md:py-24" style={{ borderColor: LINE }}>
      <div className="mb-10 flex items-end justify-between gap-6">
        <div data-rv>
          <p className="text-[12px] tracking-[0.08em]" style={{ color: HOT }}>
            0{idx + 1} / 0{SECTIONS.length}
          </p>
          <h2 className="mt-2 text-[clamp(2.4rem,6vw,5rem)] leading-[0.95] font-medium tracking-[-0.05em] capitalize">{label}</h2>
        </div>
        <Glyph kind={kind} className="h-[clamp(7rem,17vw,14rem)] w-[clamp(7rem,17vw,14rem)] shrink-0" />
      </div>
      {children}
    </section>
  )
}

/* ---------------- page ---------------- */

export function ConceptJ() {
  const [active, setActive] = useState('')
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    const secs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    el.querySelectorAll('[data-sec]').forEach((s) => secs.observe(s))
    const rv = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('j-on')
            rv.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    el.querySelectorAll('[data-rv]').forEach((s) => rv.observe(s))
    return () => {
      secs.disconnect()
      rv.disconnect()
    }
  }, [])

  return (
    <div ref={root} className={`${mono} relative text-[14px] leading-relaxed`} style={{ background: BG, color: FG }}>
      <style>{`
        [data-rv] { opacity: 0; transform: translateY(14px); filter: blur(3px); transition: opacity .7s ease, transform .7s ease, filter .7s ease }
        [data-rv].j-on { opacity: 1; transform: none; filter: none }
        @media (prefers-reduced-motion: reduce) { [data-rv] { opacity: 1; transform: none; filter: none; transition: none } }
        .j-link { border-bottom: 1px solid ${LINE}; transition: color .2s, border-color .2s }
        .j-link:hover { color: ${HOT}; border-color: ${HOT} }
      `}</style>
      <Field />

      {/* nav */}
      <nav aria-label="Sections" className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-6 px-6 py-5 md:px-10" style={{ background: `linear-gradient(${BG}e6, ${BG}00)` }}>
        <a href="#top-j" className="text-[15px] font-medium tracking-[-0.01em]">
          Alan Shen
        </a>
        <ul className="hidden gap-7 text-[13px] md:flex">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="capitalize transition-colors hover:text-white" style={{ color: active === id ? HOT : DIM }}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ============ cover ============ */}
      <header id="top-j" className="relative z-10 flex h-[100svh] flex-col justify-end p-6 md:p-10">
        <h1 className="text-[clamp(3.2rem,9vw,8.5rem)] leading-[0.9] font-medium tracking-[-0.055em]">Alan Shen</h1>
        <p className="mt-6 max-w-[44ch] text-[clamp(1rem,1.4vw,1.25rem)] leading-snug">{HOME_INTRO}</p>
        <p className="mt-5 text-[12px]" style={{ color: DIM }}>
          Rolle, Switzerland · IB Diploma, Institut Le Rosey · scroll ↓
        </p>
      </header>

      <main className="relative z-10 mx-auto max-w-[72rem] px-6 md:px-10">
        {/* a soft dark backing so text stays readable over the clouds */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: `linear-gradient(90deg, ${BG}00, ${BG}cc 6%, ${BG}cc 94%, ${BG}00)`, maskImage: 'linear-gradient(transparent, black 22rem)', WebkitMaskImage: 'linear-gradient(transparent, black 22rem)' }} />
        {/* ============ bio ============ */}
        <Section id="bio">
          <div className="grid gap-10 lg:grid-cols-12">
            <p data-rv className="text-[15px] leading-[1.8] lg:col-span-7">
              {HOME_BIO}
            </p>
            <dl data-rv className="lg:col-span-5">
              {FACTS.map((f) => (
                <div key={f.label} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b py-2.5 text-[13px] first:border-t" style={{ borderColor: LINE }}>
                  <dt style={{ color: DIM }}>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
            {HIGHLIGHTS.map((h) => (
              <Link key={h.label} href={h.href} data-rv className="group block">
                <dt className={`${h.compact ? 'text-[20px]' : 'text-[26px]'} leading-none transition-colors group-hover:text-[#F08A3C]`}>{h.value}</dt>
                <dd className="mt-2 text-[12px]" style={{ color: HOT }}>
                  {h.label}
                </dd>
                <dd className="mt-1 text-[12px] leading-snug" style={{ color: DIM }}>
                  {h.detail}
                </dd>
              </Link>
            ))}
          </dl>
        </Section>

        {/* ============ projects ============ */}
        <Section id="projects">
          <div className="space-y-24">
            {WORK.map((w, i) => {
              const p = byId(w.id)
              return (
                <article key={w.id}>
                  <Dissolve className={`${w.video ? 'aspect-video' : 'aspect-[16/10]'} border`}>
                    {w.video ? (
                      <Loop src={w.video} poster={w.poster!} alt={`${p.name} demo`} />
                    ) : (
                      <Image src={w.img} alt={`${p.name} screenshot`} fill sizes="(max-width: 768px) 100vw, 66rem" className="object-cover object-left-top" />
                    )}
                  </Dissolve>
                  <div className="mt-6 grid gap-6 lg:grid-cols-12">
                    <div data-rv className="lg:col-span-4">
                      <p className="text-[12px]" style={{ color: DIM }}>
                        0{i + 1} · {p.timeframe}
                      </p>
                      <h3 className="mt-1 text-[clamp(1.8rem,3vw,2.6rem)] leading-none font-medium tracking-[-0.04em]">{p.name}</h3>
                      <ul className="mt-5 space-y-1 text-[12px]" style={{ color: DIM }}>
                        {w.facts.map((f) => (
                          <li key={f}>
                            <span style={{ color: HOT }}>— </span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div data-rv className="lg:col-span-8">
                      <p className="text-[15px]">{w.line}</p>
                      <p className="mt-3 text-[13px]" style={{ color: DIM }}>
                        {w.note || p.description}
                      </p>
                      {p.tags && (
                        <p className="mt-3 text-[12px]" style={{ color: DIM }}>
                          {[p.role, ...p.tags].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <p className="mt-5 flex flex-wrap gap-6 text-[12px]">
                        <Link href={`/work#${p.id}`} className="j-link pb-0.5">
                          Read more
                        </Link>
                        {p.link && (
                          <a href={p.link} target="_blank" rel="noopener noreferrer" className="j-link pb-0.5">
                            Visit ↗
                          </a>
                        )}
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          <p data-rv className="mt-24 mb-4 text-[12px]" style={{ color: DIM }}>
            Also built
          </p>
          <ul>
            {REST.map((p) => (
              <li key={p.id} data-rv>
                <Link href={`/work#${p.id}`} className="group grid gap-x-6 gap-y-1 border-b py-3 md:grid-cols-[12rem_1fr_auto]" style={{ borderColor: LINE }}>
                  <span className="lowercase transition-colors group-hover:text-[#F08A3C]">{p.name}</span>
                  <span className="text-[13px]" style={{ color: DIM }}>
                    {p.outcome ?? p.description}
                  </span>
                  <span className="text-[12px]" style={{ color: DIM }}>
                    {p.timeframe ?? ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        {/* ============ research ============ */}
        <Section id="research">
          <p data-rv className="max-w-[70ch] text-[15px] leading-[1.8]">
            {NOTES.research[0]}
          </p>
          <ol className="mt-10">
            {PUBLICATIONS.map((pub) => (
              <li key={pub.id} data-rv className="border-b py-4 first:border-t" style={{ borderColor: LINE }}>
                <div className="flex items-baseline justify-between gap-6">
                  <span>{pub.title}</span>
                  <span className="shrink-0 text-[12px]" style={{ color: HOT }}>
                    {pub.status}
                  </span>
                </div>
                <p className="mt-1 text-[12px]" style={{ color: DIM }}>
                  {pub.authors} · {pub.venue} · {pub.date}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        {/* ============ music ============ */}
        <Section id="music">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <p data-rv className="text-[15px] leading-[1.8] lg:col-span-7">
              {MUSIC_INTRO}
            </p>
            <Dissolve className="aspect-[4/3] lg:col-span-5">
              <Image src="/media/music/violin-stage.png" alt="Alan Shen performing violin on stage" fill sizes="30rem" className="object-cover" />
            </Dissolve>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {PERFORMANCES.map((w) => (
              <figure key={w.id}>
                <Dissolve className="aspect-video">
                  <video controls preload="none" playsInline src={w.video!.src} poster={w.video!.poster} className="absolute inset-0 h-full w-full bg-black object-cover" />
                </Dissolve>
                <figcaption data-rv className="mt-3">
                  <span className="flex items-baseline justify-between gap-4">
                    <span>{w.title}</span>
                    <Link href="/music-technology" className="j-link text-[12px]">
                      About the piece
                    </Link>
                  </span>
                  <span className="mt-1 block text-[12px] leading-snug" style={{ color: DIM }}>
                    {w.summary}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {MUSIC_RELEASES.map((r) => (
              <li key={r.id} data-rv className="grid grid-cols-[4.5rem_1fr] gap-4">
                <div className="relative aspect-square overflow-hidden">
                  <Image src={r.cover} alt={`${r.title} cover`} fill sizes="72px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="lowercase">{r.title}</p>
                  <p className="text-[12px]" style={{ color: DIM }}>
                    {r.type} · {r.artist}
                    {r.links.map((l) => (
                      <span key={l.label}>
                        {' · '}
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                          {l.label}
                        </a>
                      </span>
                    ))}
                  </p>
                  {r.audio && <audio controls preload="none" src={r.audio} className="mt-2 h-8 w-full opacity-80" style={{ colorScheme: 'dark' }} />}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        {/* ============ off screen ============ */}
        <Section id="off-screen">
          <p data-rv className="max-w-[70ch] text-[15px] leading-[1.8]">
            {SWIM_MEDAL_TOTAL} swimming medals and three-time team MVP. VEX team 15520X at the World Championship. I also practise Sanda, a Chinese
            martial art.
          </p>
          <p data-rv className="mt-4 max-w-[80ch] text-[13px]" style={{ color: DIM }}>
            {NOTES.competition[0]}
          </p>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
            {TILES.map((t) => (
              <figure key={t.src}>
                <Dissolve className="aspect-[4/3]">
                  {t.video ? <Loop src={t.video} poster={t.src} alt={t.cap} /> : <Image src={t.src} alt={t.cap} fill sizes="22rem" className="object-cover" />}
                </Dissolve>
                <figcaption className="mt-2 text-[12px]" style={{ color: DIM }}>
                  {t.cap}
                </figcaption>
              </figure>
            ))}
          </div>
          <ol className="mt-14">
            {VOLUNTEERING.map((v) => (
              <li key={v.id} data-rv className="grid gap-x-8 gap-y-2 border-b py-5 first:border-t md:grid-cols-[15rem_1fr]" style={{ borderColor: LINE }}>
                <div>
                  <p>{v.organization}</p>
                  <p className="mt-1 text-[12px]" style={{ color: DIM }}>
                    {v.role} · {v.start} – {v.end}
                  </p>
                </div>
                <div className="text-[13px]" style={{ color: DIM }}>
                  {v.description && <p>{v.description}</p>}
                  {v.bullets && (
                    <ul className="space-y-1">
                      {v.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* ============ record ============ */}
        <Section id="record">
          <ol>
            {AWARDS.map((a) => (
              <li key={a.id} data-rv className="grid grid-cols-[1fr_auto] items-baseline gap-6 border-b py-4 first:border-t" style={{ borderColor: LINE }}>
                <span>
                  <span className="block">{a.title}</span>
                  {a.description && (
                    <span className="mt-1 block text-[12px] leading-snug" style={{ color: DIM }}>
                      {a.description}
                    </span>
                  )}
                </span>
                <span className="text-[12px]" style={{ color: DIM }}>
                  {a.date ?? ''}
                </span>
              </li>
            ))}
          </ol>
          <Link href="/path" data-rv className="j-link mt-6 inline-block text-[12px]">
            Everything, in order
          </Link>
        </Section>

        {/* ============ contact ============ */}
        <Section id="contact">
          <a href={`mailto:${EMAIL}`} data-rv className="group block pb-24">
            <span className="block text-[clamp(2.4rem,7vw,6rem)] leading-none tracking-[-0.03em] transition-colors group-hover:text-[#F08A3C]">Say hello.</span>
            <span className="j-link mt-6 inline-block text-[13px]">{EMAIL}</span>
          </a>
        </Section>
      </main>
    </div>
  )
}
