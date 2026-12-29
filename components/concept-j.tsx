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
import { Field, RAMP_HEX, bayer, cellSize } from './concept-j-field'

/**
 * Preview-only concept J: the page sits inside one dithered scene of gas
 * (see concept-j-field). Scrolling flies through it. Near the top and bottom
 * of the screen pictures are drawn in the same pixels and colours as the gas;
 * toward the middle the real picture comes through, pixel by pixel.
 */

const BG = '#0A0807'
const FG = '#EDE3D6'
const DIM = '#A2968A'
const HOT = '#F08A3C'
const LINE = '#ffffff17'
const disp = 'font-[family-name:var(--font-unbounded)] font-light'
const label = 'text-[11px] uppercase tracking-[0.16em]'

/* ---------------- pictures that come out of the gas ---------------- */

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}

const B4 = bayer(4)
const B8 = bayer(8)
// the gas colours, little-endian for ImageData
const RAMPS = RAMP_HEX.map((r) => r.map((h) => (0xff000000 | (parseInt(h.slice(4, 6), 16) << 16) | (parseInt(h.slice(2, 4), 16) << 8) | parseInt(h.slice(0, 2), 16)) >>> 0))

// a picture is all there within NEAR of the middle of the screen (in screen heights) and all gas pixels from FAR on
const NEAR = 0.34
const FAR = 0.5
const focus = (k: number) => 1 - smooth(NEAR, FAR, Math.abs(k))

type Ghost = {
  w: number
  h: number
  /** every pixel of the picture, in gas colours */
  full: Uint32Array
  out: ImageData
  buf: Uint32Array
  ctx: CanvasRenderingContext2D
  /** where the picture is read back from */
  scratch: CanvasRenderingContext2D
  ramp: number
  px: number
  py: number
  /** what is on the canvas now, so a frame that changes nothing costs nothing */
  drawn: number
}

/** The ghost of each picture on the page, so the scroll loop can reach it. */
const GHOSTS = new WeakMap<Element, Ghost>()

/** A ghost for a picture w by h on the page: the same picture at the size of the gas pixels. */
function ghostOf(canvas: HTMLCanvasElement, w: number, h: number, cell: number, ramp: number, px: number, py: number): Ghost | null {
  const gw = Math.max(8, Math.round(w / cell))
  const gh = Math.max(8, Math.round(h / cell))
  canvas.width = gw
  canvas.height = gh
  const tmp = document.createElement('canvas')
  tmp.width = gw
  tmp.height = gh
  const scratch = tmp.getContext('2d', { willReadFrequently: true })
  const ctx = canvas.getContext('2d')
  if (!scratch || !ctx) return null
  scratch.imageSmoothingQuality = 'high'
  const out = ctx.createImageData(gw, gh)
  return { w: gw, h: gh, full: new Uint32Array(gw * gh), out, buf: new Uint32Array(out.data.buffer), ctx, scratch, ramp, px, py, drawn: -1 }
}

/**
 * Reads a picture, or the frame a video is showing, into its ghost in the gas
 * colours: each pixel takes the ramp nearest its own hue, or the ghost's own
 * ramp when it has no colour.
 */
function sample(g: Ghost, from: CanvasImageSource, nw: number, nh: number) {
  const { w: gw, h: gh, scratch, full, ramp } = g
  // crop the way object-fit: cover does
  const s = Math.max(gw / nw, gh / nh)
  const sw = gw / s
  const sh = gh / s
  scratch.clearRect(0, 0, gw, gh)
  scratch.drawImage(from, (nw - sw) * g.px, (nh - sh) * g.py, sw, sh, 0, 0, gw, gh)
  const src = scratch.getImageData(0, 0, gw, gh).data
  for (let y = 0; y < gh; y++)
    for (let x = 0; x < gw; x++) {
      const i = (y * gw + x) * 4
      const r = src[i]
      const gr = src[i + 1]
      const b = src[i + 2]
      const mx = Math.max(r, gr, b)
      const mn = Math.min(r, gr, b)
      // bright pictures are held back, so a white screen sits in the mid-tones of the gas
      const v = 0.56 * (1 - Math.exp((-2.2 * (0.299 * r + 0.587 * gr + 0.114 * b)) / 255))
      let ri = ramp
      if (mx > 56 && (mx - mn) / mx > 0.26) {
        const c2 = mx - mn
        let hue = mx === r ? ((gr - b) / c2) % 6 : mx === gr ? (b - r) / c2 + 2 : (r - gr) / c2 + 4
        hue = (hue * 60 + 360) % 360
        ri = hue < 14 || hue >= 295 ? 2 : hue < 72 ? 3 : hue < 205 ? 0 : 1
      }
      const lv = v * 4
      let l = lv | 0
      if (l < 4 && lv - l > B4[(x & 3) + ((y & 3) << 2)]) l++
      full[y * gw + x] = RAMPS[ri][l]
    }
  g.drawn = -1
}

/**
 * Lets the real picture through its ghost: none of it near the top and bottom
 * of the screen, all of it in the middle, and in between one pixel at a time in
 * dither order, so a picture comes out of the gas without ever fading.
 */
function clearGhost(g: Ghost, top: number, height: number, vh: number, force: number) {
  const at = (y: number) => Math.max(force, focus((top + ((y + 0.5) / g.h) * height) / vh - 0.5))
  const a = at(0)
  const b = at(g.h - 1)
  const most = top < vh / 2 && top + height > vh / 2 ? 1 : Math.max(a, b)
  const key = most <= 0 ? 0 : Math.min(a, b) >= 1 ? 1 : 2 + (Math.round(top * 2) + 1e6) * 65 + Math.round(force * 64)
  if (key === g.drawn) return
  g.drawn = key
  const { w, h, full, buf } = g
  for (let y = 0; y < h; y++) {
    const f = key < 2 ? key : at(y)
    const row = y * w
    if (f <= 0) buf.set(full.subarray(row, row + w), row)
    else if (f >= 1) buf.fill(0, row, row + w)
    else {
      const by = (y & 7) << 3
      for (let x = 0; x < w; x++) buf[row + x] = B8[by + (x & 7)] < f ? 0 : full[row + x]
    }
  }
  g.ctx.putImageData(g.out, 0, 0)
}

type PaneProps = {
  /** the still picture; for a video, its poster */
  src: string
  alt: string
  /** which gas colour the colourless parts take: 0 teal, 1 violet, 2 magenta, 3 gold */
  ramp?: number
  ratio?: string
  /** a silent loop that plays while the pane is in focus */
  loop?: string
  /** a video with its own controls */
  video?: string
  /** where to crop from, 0 to 1 each way */
  at?: [number, number]
  sizes?: string
  className?: string
}

function Pane({ src, alt, ramp = 1, ratio = '16 / 10', loop, video, at = [0.5, 0.5], sizes = '(max-width: 1024px) 100vw, 42rem', className = '' }: PaneProps) {
  const box = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLCanvasElement>(null)
  const [ax, ay] = at
  const at2 = { objectPosition: `${ax * 100}% ${ay * 100}%` }
  useEffect(() => {
    const el = box.current!
    const cv = ghost.current!
    let img: HTMLImageElement | null = null
    let timer = 0
    const paint = () => {
      if (!img?.naturalWidth || !el.offsetWidth) return
      const g = ghostOf(cv, el.offsetWidth, el.offsetHeight, cellSize(), ramp, ax, ay)
      if (!g) return
      sample(g, img, img.naturalWidth, img.naturalHeight)
      GHOSTS.set(el, g)
    }
    // only fetch the small copy the ghost is drawn from when the pane is getting close
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        img = new window.Image()
        img.onload = paint
        img.src = `/_next/image?url=${encodeURIComponent(src)}&w=384&q=75`
      },
      { rootMargin: '150% 0px' },
    )
    io.observe(el)
    const resize = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(paint, 160)
    }
    window.addEventListener('resize', resize)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
      window.removeEventListener('resize', resize)
      GHOSTS.delete(el)
    }
  }, [src, ramp, ax, ay])
  return (
    <div ref={box} data-pane className={`j-pane relative ${className}`} style={{ aspectRatio: ratio }}>
      <div className="j-tilt absolute inset-0">
        <div className="j-real">
          {video ? (
            <video controls preload="none" playsInline src={video} poster={src} aria-label={alt} className="h-full w-full bg-black object-cover" style={at2} />
          ) : loop ? (
            <video data-loop muted loop playsInline preload="none" src={loop} poster={src} aria-label={alt} className="h-full w-full object-cover" style={at2} />
          ) : (
            <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" style={at2} />
          )}
        </div>
        <canvas ref={ghost} aria-hidden className="j-ghost" />
      </div>
    </div>
  )
}

/* ---------------- content ---------------- */

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

const WORK: { id: string; img: string; loop?: string; ramp: number; line: string; note: string; facts: string[] }[] = [
  {
    id: 'project2',
    img: '/media/projects/scribe/home-dec.jpg',
    ramp: 1,
    line: 'A study app that turns your notes into guided practice. I started it with friends and lead development.',
    note: NOTES.scribe[3],
    facts: ['~8,000 users', '27 countries', '1st, HackHarvard China ’25'],
  },
  {
    id: 'project1',
    img: '/media/projects/studious/classes-dec.jpg',
    ramp: 0,
    line: 'A learning-management system for teachers. I started it in 2023 and lead development with seven students.',
    note: NOTES.studious[4],
    facts: ['in teacher testing, Romania', '3 school demos', '4 pilots planned, Nepal'],
  },
  {
    id: 'project-beehave',
    img: '/media/projects/beehave/demo-poster.jpg',
    loop: '/media/projects/beehave/demo.mp4',
    ramp: 3,
    line: 'A macOS focus companion. A cartoon bee notices when you drift and tells you off out loud.',
    note: '',
    facts: ['macOS menu bar app', 'camera frames never stored', 'beehave.study'],
  },
  {
    id: 'project-duet',
    img: '/media/projects/duet/waits.jpg',
    ramp: 2,
    line: 'A practice companion for violin and piano. It waits for the phrase to finish, then gives one piece of feedback.',
    note: '',
    facts: ['iOS app and coach server', 'one note for the teacher', 'goduet.app'],
  },
]
const REST = PROJECTS.filter((p) => !WORK.some((w) => w.id === p.id))

const TILES: { src: string; loop?: string; cap: string; ramp: number }[] = [
  { src: '/media/loops/driver.jpg', loop: '/media/vex/driver.mp4', cap: 'driver control, VEX team 15520X', ramp: 3 },
  { src: '/media/loops/reel.jpg', loop: '/media/swim/reel.mp4', cap: 'training in China', ramp: 0 },
  { src: '/media/vex/worlds-team.jpeg', cap: 'at Worlds', ramp: 1 },
  { src: '/media/loops/freestyle.jpg', loop: '/media/loops/freestyle.mp4', cap: 'race day', ramp: 0 },
  { src: '/media/tech/check-in.jpg', loop: '/media/tech/check-in.mp4', cap: 'arriving with the team', ramp: 2 },
  { src: '/media/swim/lake-medals.webp', cap: 'after the 2026 MLS open water relay', ramp: 3 },
]
const PERFORMANCES = PORTFOLIO_WORKS.filter((w) => w.video)

const SECTIONS: [string, string][] = [
  ['bio', 'bio'],
  ['projects', 'projects'],
  ['research', 'research'],
  ['music', 'music'],
  ['off-screen', 'off screen'],
  ['record', 'record'],
  ['contact', 'contact'],
]

function Section({ id, open, children }: { id: string; open?: boolean; children: ReactNode }) {
  const idx = SECTIONS.findIndex(([s]) => s === id)
  return (
    <section id={id} data-sec data-dim={open ? undefined : ''} className="scroll-mt-10 py-20 md:py-28">
      <div data-rv className="mb-12">
        <p className={label} style={{ color: HOT }}>
          0{idx + 1} / 0{SECTIONS.length}
        </p>
        <h2 className={`${disp} mt-3 text-[clamp(2rem,4.8vw,4.2rem)] leading-none tracking-[-0.045em] capitalize`}>{SECTIONS[idx][1]}</h2>
      </div>
      {children}
    </section>
  )
}

/** An open stretch of page where the scene behind shows through. */
function Window({ scene, children }: { scene: 'blackhole' | 'remnant'; children: ReactNode }) {
  return (
    <div data-scene={scene} className="relative flex h-[78vh] items-end md:h-[96vh]">
      <p data-rv className={`${label} pb-10`} style={{ color: DIM }}>
        {children}
      </p>
    </div>
  )
}

/* ---------------- page ---------------- */

export function ConceptJ() {
  const [active, setActive] = useState('')
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const secs = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-40% 0px -55% 0px' })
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

    // every picture: where it is on the screen decides how much of it has come out of the gas, and how it leans
    const panes = Array.from(el.querySelectorAll<HTMLElement>('[data-pane]')).map((node) => ({
      node,
      video: node.querySelector<HTMLVideoElement>('video'),
      loop: node.querySelector<HTMLVideoElement>('video[data-loop]'),
      shown: -1,
      on: false,
      over: false,
      hover: 0,
      live: false,
      set: NaN,
    }))
    const byNode = new Map(panes.map((p) => [p.node as Element, p]))
    const near = new IntersectionObserver((es) => es.forEach((e) => (byNode.get(e.target)!.on = e.isIntersecting)), { rootMargin: '30% 0px' })
    const enter = (e: Event) => (byNode.get(e.currentTarget as Element)!.over = true)
    const leave = (e: Event) => (byNode.get(e.currentTarget as Element)!.over = false)
    panes.forEach((p) => {
      near.observe(p.node)
      p.node.addEventListener('pointerenter', enter)
      p.node.addEventListener('pointerleave', leave)
    })
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    const move = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return
      ptr.tx = ev.clientX / window.innerWidth
      ptr.ty = ev.clientY / window.innerHeight
    }
    let raf = 0
    let frame = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      frame++
      const vh = window.innerHeight
      const seen = panes.filter((p) => p.on)
      const rects = seen.map((p) => p.node.getBoundingClientRect())
      ptr.x += (ptr.tx - ptr.x) * 0.06
      ptr.y += (ptr.ty - ptr.y) * 0.06
      if (!reduce) {
        el.style.setProperty('--tx', `${((ptr.x - 0.5) * 7).toFixed(2)}deg`)
        el.style.setProperty('--ty', `${((0.5 - ptr.y) * 5).toFixed(2)}deg`)
      }
      seen.forEach((p, i) => {
        const r = rects[i]
        const k = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1)
        // pointing at a picture brings all of it through
        p.hover += ((p.over ? 1 : 0) - p.hover) * 0.14
        if (Math.abs((p.over ? 1 : 0) - p.hover) < 0.004) p.hover = p.over ? 1 : 0
        const force = reduce ? 1 : p.hover
        const g = GHOSTS.get(p.node)
        if (g) {
          // a video keeps moving under its ghost, so the ghost is redrawn from the frame that is showing
          const v = p.video
          if (v && g.drawn !== 1 && frame % 3 === 0 && v.readyState >= 2 && v.videoWidth && v.currentTime !== p.shown) {
            p.shown = v.currentTime
            sample(g, v, v.videoWidth, v.videoHeight)
          }
          clearGhost(g, r.top, r.height, vh, force)
        }
        const f = Math.max(force, focus(k))
        const lean = reduce ? 0 : Math.round(k * 400)
        if (lean !== p.set) {
          p.set = lean
          p.node.style.setProperty('--k', (lean / 400).toFixed(3))
        }
        if (f > 0.5 !== p.live) {
          p.live = !p.live
          p.node.toggleAttribute('data-live', p.live)
        }
        if (p.loop && !reduce) {
          if (f > 0.4 && p.loop.paused) p.loop.play().catch(() => {})
          else if (f < 0.1 && !p.loop.paused) p.loop.pause()
        }
      })
    }
    raf = requestAnimationFrame(tick)
    const vis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', vis)
    return () => {
      secs.disconnect()
      rv.disconnect()
      near.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', vis)
      panes.forEach((p) => {
        p.node.removeEventListener('pointerenter', enter)
        p.node.removeEventListener('pointerleave', leave)
      })
    }
  }, [])

  return (
    <div ref={root} className="relative overflow-x-clip font-[family-name:var(--font-hanken)] text-[15px] leading-relaxed" style={{ background: BG, color: FG }}>
      <style>{`
        [data-rv] { opacity: 0; transform: translateY(14px); transition: opacity .7s cubic-bezier(.2,.7,.2,1), transform .7s cubic-bezier(.2,.7,.2,1) }
        [data-rv].j-on { opacity: 1; transform: none }
        .j-link { border-bottom: 1px solid ${LINE}; transition: color .2s, border-color .2s }
        .j-link:hover { color: ${HOT}; border-color: ${HOT} }
        .j-tilt { transform: perspective(1100px) rotateX(calc(var(--k, 0) * 9deg + var(--ty, 0deg))) rotateY(var(--tx, 0deg)); will-change: transform; overflow: hidden; isolation: isolate; border-radius: 8px; background: ${BG} }
        .j-tilt::after { content: ''; position: absolute; inset: 0; border: 1px solid #ffffff1f; border-radius: inherit; pointer-events: none }
        .j-ghost { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none }
        .j-real { position: absolute; inset: 0; pointer-events: none }
        .j-pane[data-live] .j-real { pointer-events: auto }
        @media (prefers-reduced-motion: reduce) {
          [data-rv] { opacity: 1; transform: none; transition: none }
          .j-tilt { transform: none }
          .j-ghost { display: none }
        }
      `}</style>
      <Field />

      {/* nav */}
      <nav aria-label="Sections" className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-6 px-6 pt-5 pb-9 md:px-10" style={{ background: `linear-gradient(${BG}f2, ${BG}c4 55%, ${BG}00)` }}>
        <a href="#top-j" className={`${disp} text-[13px] tracking-[-0.01em]`}>
          Alan Shen
        </a>
        <ul className={`hidden gap-7 md:flex ${label}`}>
          {SECTIONS.map(([id, name]) => (
            <li key={id}>
              <a href={`#${id}`} className="transition-colors hover:text-white" style={{ color: active === id ? HOT : DIM }}>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ============ cover ============ */}
      <header id="top-j" className="relative z-10 flex h-[100svh] flex-col justify-end p-6 md:p-10">
        <h1 className={`${disp} text-[clamp(2.7rem,7.6vw,7.2rem)] leading-[0.95] tracking-[-0.05em]`}>Alan Shen</h1>
        <p className="mt-6 max-w-[44ch] text-[clamp(1.02rem,1.4vw,1.3rem)] leading-snug">{HOME_INTRO}</p>
        <p className={`${label} mt-6`} style={{ color: DIM }}>
          Rolle, Switzerland · IB Diploma, Institut Le Rosey · scroll ↓
        </p>
      </header>

      <main className="relative z-10 mx-auto max-w-[72rem] px-6 md:px-10">
        {/* ============ bio ============ */}
        <Section id="bio">
          <div className="grid gap-10 lg:grid-cols-12">
            <p data-rv className="text-[16px] leading-[1.75] lg:col-span-7">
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
          <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-3">
            {HIGHLIGHTS.map((h) => (
              <Link key={h.label} href={h.href} data-rv className="group block">
                <dt className={`${disp} ${h.compact ? 'text-[19px]' : 'text-[25px]'} leading-none tracking-[-0.03em] transition-colors group-hover:text-[#F08A3C]`}>{h.value}</dt>
                <dd className={`${label} mt-3`} style={{ color: HOT }}>
                  {h.label}
                </dd>
                <dd className="mt-1 text-[13px] leading-snug" style={{ color: DIM }}>
                  {h.detail}
                </dd>
              </Link>
            ))}
          </dl>
        </Section>

        {/* ============ projects ============ */}
        <Section id="projects">
          <div className="space-y-24 md:space-y-36">
            {WORK.map((w, i) => {
              const p = byId(w.id)
              return (
                <article key={w.id} className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-12">
                  <Pane
                    src={w.img}
                    loop={w.loop}
                    ramp={w.ramp}
                    ratio={w.loop ? '16 / 9' : '16 / 10'}
                    at={[0, 0]}
                    alt={`${p.name} ${w.loop ? 'demo' : 'screenshot'}`}
                    className={`lg:col-span-7 ${i % 2 ? 'lg:order-2' : ''}`}
                  />
                  <div className="relative z-10 lg:col-span-5">
                    <p data-rv className={label} style={{ color: DIM }}>
                      0{i + 1} · {p.timeframe}
                    </p>
                    <h3 data-rv className={`${disp} mt-2 text-[clamp(1.7rem,2.6vw,2.3rem)] leading-none tracking-[-0.04em]`}>
                      {p.name}
                    </h3>
                    <p data-rv className="mt-5 text-[16px] leading-snug">
                      {w.line}
                    </p>
                    <p data-rv className="mt-3 text-[13px]" style={{ color: DIM }}>
                      {w.note || p.description}
                    </p>
                    <ul data-rv className="mt-5 space-y-1 text-[13px]">
                      {w.facts.map((f) => (
                        <li key={f}>
                          <span style={{ color: HOT }}>— </span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    {p.tags && (
                      <p data-rv className="mt-4 text-[12px]" style={{ color: DIM }}>
                        {[p.role, ...p.tags].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p data-rv className={`${label} mt-6 flex flex-wrap gap-6`}>
                      <Link href={`/work#${p.id}`} className="j-link pb-1">
                        Read more
                      </Link>
                      {p.link && (
                        <a href={p.link} target="_blank" rel="noopener noreferrer" className="j-link pb-1">
                          Visit ↗
                        </a>
                      )}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
          <p data-rv className={`${label} mt-28 mb-4`} style={{ color: DIM }}>
            Also built
          </p>
          <ul>
            {REST.map((p) => (
              <li key={p.id} data-rv>
                <Link href={`/work#${p.id}`} className="group grid gap-x-6 gap-y-1 border-b py-3 md:grid-cols-[12rem_1fr_auto]" style={{ borderColor: LINE }}>
                  <span className="transition-colors group-hover:text-[#F08A3C]">{p.name}</span>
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

        <Window scene="blackhole">a black hole, bending the gas behind it</Window>

        {/* ============ research ============ */}
        <Section id="research">
          <p data-rv className="max-w-[70ch] text-[16px] leading-[1.75]">
            {NOTES.research[0]}
          </p>
          <ol className="mt-10">
            {PUBLICATIONS.map((pub) => (
              <li key={pub.id} data-rv className="border-b py-4 first:border-t" style={{ borderColor: LINE }}>
                <div className="flex items-baseline justify-between gap-6">
                  <span>{pub.title}</span>
                  <span className={`${label} shrink-0`} style={{ color: HOT }}>
                    {pub.status}
                  </span>
                </div>
                <p className="mt-1 text-[13px]" style={{ color: DIM }}>
                  {pub.authors} · {pub.venue} · {pub.date}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        {/* ============ music ============ */}
        <Section id="music">
          <div className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-12">
            <p data-rv className="relative z-10 text-[16px] leading-[1.75] lg:col-span-6">
              {MUSIC_INTRO}
            </p>
            <Pane src="/media/music/violin-stage.png" alt="Alan Shen performing violin on stage" ramp={2} ratio="4 / 3" sizes="(max-width: 1024px) 100vw, 34rem" className="lg:col-span-6" />
          </div>
          <div className="mt-20 grid gap-x-10 gap-y-14 sm:grid-cols-2">
            {PERFORMANCES.map((w, i) => (
              <figure key={w.id}>
                <Pane src={w.video!.poster!} video={w.video!.src} alt={w.title} ramp={i % 2 ? 0 : 2} ratio="16 / 9" />
                <figcaption data-rv className="relative z-10 mt-6">
                  <span className="flex items-baseline justify-between gap-4">
                    <span>{w.title}</span>
                    <Link href="/music-technology" className={`j-link ${label}`}>
                      About the piece
                    </Link>
                  </span>
                  <span className="mt-1 block text-[13px] leading-snug" style={{ color: DIM }}>
                    {w.summary}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-14 grid gap-6 sm:grid-cols-2">
            {MUSIC_RELEASES.map((r) => (
              <li key={r.id} data-rv className="grid grid-cols-[4.5rem_1fr] gap-4">
                <div className="relative aspect-square overflow-hidden opacity-90">
                  <Image src={r.cover} alt={`${r.title} cover`} fill sizes="72px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p>{r.title}</p>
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
                  {r.audio && <audio controls preload="none" src={r.audio} className="mt-2 h-8 w-full opacity-70" style={{ colorScheme: 'dark' }} />}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Window scene="remnant">what a supernova leaves behind</Window>

        {/* ============ off screen ============ */}
        <Section id="off-screen">
          <p data-rv className="max-w-[70ch] text-[16px] leading-[1.75]">
            {SWIM_MEDAL_TOTAL} swimming medals and three-time team MVP. VEX team 15520X at the World Championship. I also practise Sanda, a Chinese
            martial art.
          </p>
          <p data-rv className="mt-4 max-w-[80ch] text-[13px]" style={{ color: DIM }}>
            {NOTES.competition[0]}
          </p>
          <div className="mt-16 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-3">
            {TILES.map((t) => (
              <figure key={t.src}>
                <Pane src={t.src} loop={t.loop} alt={t.cap} ramp={t.ramp} ratio="4 / 3" sizes="(max-width: 768px) 50vw, 22rem" />
                <figcaption className={`${label} relative z-10 mt-5`} style={{ color: DIM }}>
                  {t.cap}
                </figcaption>
              </figure>
            ))}
          </div>
          <ol className="mt-16">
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
                    <span className="mt-1 block text-[13px] leading-snug" style={{ color: DIM }}>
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
          <Link href="/path" data-rv className={`j-link mt-8 inline-block pb-1 ${label}`}>
            Everything, in order
          </Link>
        </Section>

        {/* ============ contact ============ */}
        <Section id="contact" open>
          <a href={`mailto:${EMAIL}`} data-rv className="group block pb-28">
            <span className={`${disp} block text-[clamp(2.2rem,6.4vw,5.6rem)] leading-none tracking-[-0.05em] transition-colors group-hover:text-[#F08A3C]`}>Say hello.</span>
            <span className="j-link mt-8 inline-block pb-1 text-[14px]">{EMAIL}</span>
          </a>
        </Section>
      </main>
    </div>
  )
}
