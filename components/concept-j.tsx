'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AWARDS, EMAIL, HOME_BIO, HOME_INTRO, LINES, MUSIC_INTRO, MUSIC_RELEASES, NOTES, PROGRAMME, PROJECTS, PUBLICATIONS, VOLUNTEERING } from '@/app/data'
import { PORTFOLIO_WORKS } from '@/app/music-technology/works'
import { Field, RAMP_HEX, bayer, cellSize } from './concept-j-field'

/**
 * The home page: one page that reads as a story. The story is the
 * bio, a sentence at a time: each sentence opens a chapter, held on the screen
 * for a moment while a cloud of gas opens behind it (see concept-j-field) and
 * its words light up, and the chapter shows what the sentence says. Pictures
 * come out of that gas: near the top and bottom of the screen they are drawn
 * in its pixels and colours, and toward the middle the real picture comes
 * through, one pixel at a time.
 *
 * A trail of stardust runs down the whole page, from the first cloud into the
 * last black hole. The lists of the page are set along it: each entry is a
 * stop on the trail, with a star where it is.
 */

const BG = '#0A0807'
const FG = '#EDE3D6'
const SOFT = '#D2C8BC'
const DIM = '#A2968A'
// the accent is one of the colours of the gas
const ACCENT = '#6FE0D2'
const HOT = 'var(--j-hot)'
// each chapter's accent is the colour of its cloud, light enough to read as text
const TINT: Record<string, string> = { bio: ACCENT, projects: '#8DB4FF', research: '#BD9FFF', music: '#FF93C6', record: ACCENT, contact: ACCENT }
const tint = (id: string) => ({ '--j-hot': TINT[id] }) as CSSProperties
const LINE = '#ffffff17'
const disp = 'font-[family-name:var(--font-doto)] font-black'
const label = 'text-[11px] uppercase tracking-[0.16em]'
const lede = 'text-[clamp(1.3rem,2.1vw,1.85rem)] leading-[1.25] tracking-[-0.01em]'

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

// what a ghost's canvas can be showing besides a mix: nothing drawn yet, every pixel, or none
const UNDRAWN = -1
const ALL = 0
const NONE = 1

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
  return { w: gw, h: gh, full: new Uint32Array(gw * gh), out, buf: new Uint32Array(out.data.buffer), ctx, scratch, ramp, px, py, drawn: UNDRAWN }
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
        // warm colours go to magenta: the gas has no orange in it
        ri = hue < 72 || hue >= 295 ? 2 : hue < 190 ? 0 : hue < 250 ? 3 : 1
      }
      const lv = v * 4
      let l = lv | 0
      if (l < 4 && lv - l > B4[(x & 3) + ((y & 3) << 2)]) l++
      full[y * gw + x] = RAMPS[ri][l]
    }
  g.drawn = UNDRAWN
}

/**
 * Draws as much of a ghost as should be covering its picture. Near the top and
 * bottom of the screen all of it; in the middle none, so the picture is seen;
 * in between it goes one pixel at a time in dither order, so a picture comes
 * out of the gas without ever fading.
 *
 * `cap` holds the picture back however near the middle it is. `arrive` is how
 * much of the ghost itself is there yet: the pixels still to come are left
 * clear, for whatever lies underneath to show through.
 */
function drawGhost(g: Ghost, top: number, height: number, vh: number, force: number, cap = 1, arrive = 1) {
  const at = (y: number) => Math.min(cap, Math.max(force, focus((top + ((y + 0.5) / g.h) * height) / vh - 0.5)))
  const a = at(0)
  const b = at(g.h - 1)
  const most = top < vh / 2 && top + height > vh / 2 ? Math.min(cap, 1) : Math.max(a, b)
  const here = Math.round(arrive * 64)
  let key: number
  if (here <= 0) key = NONE
  else if (here >= 64 && most <= 0) key = ALL
  else if (here >= 64 && Math.min(a, b) >= 1) key = NONE
  else key = 2 + (((Math.round(top * 2) + 1e6) * 65 + Math.round(force * 64)) * 65 + Math.round(cap * 64)) * 65 + here
  if (key === g.drawn) return
  g.drawn = key
  const { w, h, full, buf } = g
  if (key === NONE) buf.fill(0)
  else if (key === ALL) buf.set(full)
  else
    for (let y = 0; y < h; y++) {
      const f = at(y)
      const row = y * w
      const by = (y & 7) << 3
      for (let x = 0; x < w; x++) {
        const th = B8[by + (x & 7)]
        buf[row + x] = th >= arrive || th < f ? 0 : full[row + x]
      }
    }
  g.ctx.putImageData(g.out, 0, 0)
}

type PaneProps = {
  /** the still picture; for a video, its poster */
  src: string
  alt: string
  /** which gas colour the colourless parts take: 0 teal, 1 violet, 2 magenta, 3 blue */
  ramp?: number
  /** width / height; leave out for a pane that takes its size from the layout */
  ratio?: string
  /** a silent loop that plays while the pane is in focus */
  loop?: string
  /** a video with its own controls */
  video?: string
  /** where to crop from, 0 to 1 each way */
  at?: [number, number]
  sizes?: string
  className?: string
  /** a caption set into the corner of the picture on wider screens */
  tag?: ReactNode
  /** which picture of the projects stage this is, counted from the back */
  layer?: number
}

function Pane({ src, alt, ramp = 1, ratio, loop, video, at = [0.5, 0.5], sizes = '(max-width: 1024px) 100vw, 42rem', className = '', tag, layer }: PaneProps) {
  const box = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLCanvasElement>(null)
  const [ax, ay] = at
  const crop = { objectPosition: `${ax * 100}% ${ay * 100}%` }
  const stacked = layer !== undefined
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
    <div
      ref={box}
      data-pane
      data-layer={layer}
      data-gone={stacked && layer > 0 ? '' : undefined}
      className={`j-pane ${stacked ? 'j-layer absolute inset-0' : 'relative'} ${ratio ? 'aspect-[var(--ar)]' : ''} ${className}`}
      style={ratio ? ({ '--ar': ratio } as CSSProperties) : undefined}
    >
      <div className="j-tilt absolute inset-0">
        <div className="j-real">
          {video ? (
            <video controls preload="none" playsInline src={video} poster={src} aria-label={alt} className="h-full w-full bg-black object-cover" style={crop} />
          ) : loop ? (
            <video data-loop muted loop playsInline preload="none" src={loop} poster={src} aria-label={alt} className="h-full w-full object-cover" style={crop} />
          ) : (
            <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" style={crop} />
          )}
        </div>
        <canvas ref={ghost} aria-hidden className="j-ghost" />
        {tag && (
          <span className={`${label} absolute bottom-0 left-0 hidden max-w-[88%] rounded-tr-md px-3 py-2 md:block`} style={{ background: BG, color: DIM }}>
            {tag}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * The projector under a hologram: a disc floating at the foot of the picture,
 * and the light it throws up to it, drawn in the pixels and colours of the gas.
 */
function Projector() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ramp = RAMPS[3]
    let timer = 0
    let img: ImageData | null = null
    const draw = () => {
      if (!cv.offsetWidth) return
      const w = Math.max(8, Math.round(cv.offsetWidth / cellSize()))
      const h = Math.max(8, Math.round(cv.offsetHeight / cellSize()))
      if (!img || cv.width !== w || cv.height !== h) {
        cv.width = w
        cv.height = h
        img = ctx.createImageData(w, h)
      }
      const buf = new Uint32Array(img.data.buffer)
      const t = still ? 0 : performance.now() / 1000
      // the disc: its middle, and its half width and half height
      const cy = h * 0.8
      const rx = w * 0.2
      const ry = h * 0.13
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const dx = x + 0.5 - w / 2
          let a = 0
          if (y < cy) {
            // the light widens from the disc to the full width of the picture, in rays that drift
            const lift = y / cy
            const n = dx / (w * (0.48 - 0.35 * lift))
            const rays = 0.62 + 0.22 * Math.sin(n * 17 + t * 0.7) + 0.16 * Math.sin(n * 41 - t * 1.1)
            a = Math.abs(n) < 1 ? (1 - smooth(0.72, 1, Math.abs(n))) * rays * (0.24 + 0.42 * lift * lift) : 0
          }
          const e = Math.hypot(dx / rx, (y + 0.5 - cy) / ry)
          if (e < 1) a = Math.max(a * 0.5, e > 0.86 ? 0.8 : e > 0.6 ? 0.16 : e > 0.46 ? 0.55 : 0.5 + 0.5 * (1 - e / 0.46) + 0.06 * Math.sin(t * 3))
          // the hull below the near edge of the disc
          else if (y > cy && Math.hypot(dx / rx, (y + 0.5 - cy - h * 0.045) / ry) < 1) a = 0.34
          else if (y > cy) a = 0.2 * Math.max(0, 1 - (e - 1) / 0.7)
          const lv = clamp(a, 0, 0.99) * 4
          let l = lv | 0
          if (lv - l > B4[(x & 3) + ((y & 3) << 2)]) l++
          buf[y * w + x] = l ? ramp[l] : 0
        }
      ctx.putImageData(img, 0, 0)
    }
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer)
      if (!e.isIntersecting) return
      draw()
      if (!still) timer = window.setInterval(draw, 90)
    })
    io.observe(cv)
    window.addEventListener('resize', draw)
    return () => {
      io.disconnect()
      window.clearInterval(timer)
      window.removeEventListener('resize', draw)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none relative -z-10 -mt-1 block aspect-[16/3.6] w-full" style={{ imageRendering: 'pixelated' }} />
}

/* ---------------- content ---------------- */

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

// The story is the bio, a sentence at a time. Nothing in it is reworded: a sentence is only cut in two, so its opening can be set large.
const BIO = HOME_BIO.split('. ').map((s, i, all) => (i < all.length - 1 ? `${s}.` : s))
const cut = (s = '', after: string): [string, string] => {
  const i = s.indexOf(after)
  return i < 0 ? [s, ''] : [s.slice(0, i + after.length), s.slice(i + after.length).trim()]
}

// the cover's line names the three things the page goes on to show, so each part of it leads to its chapter
const INTRO = HOME_INTRO.split(', ')
const INTRO_TO = ['#projects', '#research', '#music']

// Where a paragraph says something the page shows again further down, in a list or in the record, that sentence is
// left out here. Nothing is reworded: whole sentences are dropped, and the rest stands as written.
const without = (s: string, ...cuts: string[]) => cuts.reduce((t, c) => t.replace(c, ''), s).replace(/\s+/g, ' ').trim()
const ROBOTS_NOTE = without(
  NOTES.competition[0],
  'I scored 1000 / 1000 in the February 2026 USACO Silver contest and was promoted to Gold.',
  'Our team received the Excellence Award at Alpine Robo Games 2026 and qualified for the World Championship in St. Louis.',
)
const RESEARCH_NOTE = without(
  NOTES.research[0],
  'I am the fourth author of “Training AI for Pragmatics Assessment”, a chapter in Generative AI for Pragmatics: Research, Teaching, and Assessment, edited by Naoko Taguchi and forthcoming from Cambridge University Press.',
  'I also contributed to a published piece on API endpoints in Chinese international education and a conference paper on Luduan.ai.',
)

// Beehave is kept off this page
const LEFT_OUT = ['project-beehave']

const WORK: { id: string; img: string; loop?: string; ramp: number; lead?: string; note?: string; facts: string[] }[] = [
  {
    id: 'project2',
    img: '/media/projects/scribe/simulator-full.jpg',
    ramp: 1,
    lead: BIO[2],
    facts: ['~8,000 users', '27 countries', '1st, HackHarvard China ’25'],
  },
  {
    id: 'project1',
    img: '/media/projects/studious/newton-black-hole.jpg',
    loop: '/media/projects/studious/newton-black-hole.mp4',
    ramp: 0,
    lead: BIO[3],
    facts: ['in teacher testing, Romania', '3 school demos', '4 pilots planned, Nepal'],
  },
  {
    id: 'project-duet',
    img: '/media/projects/duet/practice.jpg',
    loop: '/media/projects/duet/practice.mp4',
    ramp: 2,
    note: byId('project-duet').points?.[1],
    facts: ['iOS app and coach server', 'one note for the teacher', 'goduet.app'],
  },
]
const REST = PROJECTS.filter((p) => !WORK.some((w) => w.id === p.id) && !LEFT_OUT.includes(p.id))

type Tile = { src: string; loop?: string; cap: string; ramp: number }
const ROBOTS: Tile[] = [
  { src: '/media/loops/driver.jpg', loop: '/media/vex/driver.mp4', cap: 'driver control, VEX team 15520X', ramp: 1 },
  { src: '/media/vex/worlds-team.jpeg', cap: 'at Worlds', ramp: 1 },
  { src: '/media/tech/check-in.jpg', loop: '/media/tech/check-in.mp4', cap: 'arriving with the team', ramp: 2 },
]
const SWIM: Tile[] = [
  { src: '/media/loops/reel.jpg', loop: '/media/swim/reel.mp4', cap: 'training in China', ramp: 3 },
  { src: '/media/loops/freestyle.jpg', loop: '/media/loops/freestyle.mp4', cap: 'race day', ramp: 3 },
  { src: '/media/swim/lake-medals.webp', cap: 'after the 2026 MLS open water relay', ramp: 3 },
]
const SWIM_ROW = PROGRAMME.find((p) => p.title.startsWith('swimming'))
const PERFORMANCES = PORTFOLIO_WORKS.filter((w) => w.video)

const SECTIONS: [string, string][] = [
  ['bio', 'bio'],
  ['projects', 'projects'],
  ['research', 'research'],
  ['music', 'music'],
  ['record', 'record'],
  ['contact', 'contact'],
]

/** The words of a sentence, each on its own so they can light up one after another. Those in one of the `keys` phrases take the chapter's colour. */
function Words({ text, keys = [] }: { text: string; keys?: string[] }) {
  const spans = keys.map((k) => [text.indexOf(k), k.length]).filter(([at]) => at >= 0)
  const words = text.split(' ')
  return (
    <>
      {words.map((w, i) => {
        const at = words.slice(0, i).join(' ').length + (i ? 1 : 0)
        return (
          <span key={i} data-w style={spans.some(([from, n]) => at >= from && at < from + n) ? { color: HOT } : undefined}>
            {w}{' '}
          </span>
        )
      })}
    </>
  )
}

/** A paragraph with the `keys` phrases in the chapter's colour. */
function Tinted({ text, keys }: { text: string; keys: string[] }) {
  let parts: ReactNode[] = [text]
  for (const k of keys)
    parts = parts.flatMap<ReactNode>((part) => {
      const i = typeof part === 'string' ? part.indexOf(k) : -1
      if (typeof part !== 'string' || i < 0) return [part]
      return [
        part.slice(0, i),
        <span key={k} style={{ color: HOT }}>
          {k}
        </span>,
        part.slice(i + k.length),
      ]
    })
  return <>{parts}</>
}

// where the trail runs on a narrow screen: down the margin at the left of the text
const GUT = '-left-4 md:-left-5'
// and where it runs beside a column of text on a wide one
const RAIL = `${GUT} xl:-left-9`

/**
 * A place the trail of stardust passes through, which is all that says where
 * the trail runs (see concept-j-field). With `stop`, a star marks the place.
 */
function Mark({ stop, className = '' }: { stop?: boolean; className?: string }) {
  return <span aria-hidden data-trail={stop ? 'stop' : ''} className={`pointer-events-none absolute block h-px w-px ${className}`} />
}

/**
 * The opening of a chapter: one sentence of the bio. It is held on the screen
 * for a moment while its cloud opens behind it and its words light up, and
 * then the chapter follows.
 */
function Opener({ sentence, after, keys, cloud, side = 'left', note, trail, children }: { sentence?: string; after: string; /** the phrases that take the chapter's colour */ keys?: string[]; cloud?: string; side?: 'left' | 'right'; note?: string; /** where across it the trail runs */ trail: string; children?: ReactNode }) {
  const [lead, rest] = cut(sentence, after)
  return (
    <div data-open className="relative h-[165svh]">
      <Mark className={`top-[16%] ${trail}`} />
      <Mark className={`top-[84%] ${trail}`} />
      <div data-cloud={cloud} className="sticky top-0 flex h-[100svh] items-end pb-[10svh] lg:items-center lg:pb-0">
        <div className="grid w-full gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-center">
          <div data-dim="soft" className={`lg:col-span-6 ${side === 'right' ? 'lg:col-start-7' : ''}`}>
            <h2 className="j-say">
              <span className={`${disp} block text-[clamp(1.9rem,3.7vw,3.3rem)] leading-[1.02]`}>
                <Words text={lead} keys={keys} />
              </span>
              {rest && (
                <span className="mt-5 block max-w-[32ch] text-[clamp(1.1rem,1.75vw,1.55rem)] leading-[1.32]">
                  <Words text={rest} keys={keys} />
                </span>
              )}
            </h2>
            {note && (
              <p data-rv className="mt-7 max-w-[42ch]" style={{ color: SOFT }}>
                {note}
              </p>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

/** Three pictures: one large, and two that share its height beside it. `flip` puts the large one on the right. */
function Trio({ tiles, flip }: { tiles: Tile[]; flip?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-12 md:gap-4">
      {tiles.map((t, i) => {
        const cell =
          i === 0
            ? `col-span-2 md:col-span-8 md:row-span-2 md:row-start-1 ${flip ? 'md:col-start-5' : 'md:col-start-1'}`
            : `md:col-span-4 ${flip ? 'md:col-start-1' : 'md:col-start-9'} ${i === 1 ? 'md:row-start-1' : 'md:row-start-2'}`
        return (
          <figure key={t.src} className={`flex flex-col ${cell}`}>
            <Pane src={t.src} loop={t.loop} alt={t.cap} ramp={t.ramp} ratio="16 / 9" tag={t.cap} sizes="(max-width: 768px) 100vw, 46rem" className={i === 0 ? 'md:aspect-auto md:flex-1' : ''} />
            <figcaption className={`${label} mt-3 md:hidden`} style={{ color: DIM }}>
              {t.cap}
            </figcaption>
          </figure>
        )
      })}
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
    el.classList.add('j-js')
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

    // the sentence that opens each chapter, a word at a time
    const openers = Array.from(el.querySelectorAll<HTMLElement>('[data-open]')).map((node) => ({ node, words: Array.from(node.querySelectorAll<HTMLElement>('[data-w]')), lit: -1 }))

    const panes = Array.from(el.querySelectorAll<HTMLElement>('[data-pane]')).map((node) => ({
      node,
      layer: node.dataset.layer === undefined ? -1 : Number(node.dataset.layer),
      video: node.querySelector<HTMLVideoElement>('video'),
      loop: node.querySelector<HTMLVideoElement>('video[data-loop]'),
      shown: -1,
      on: false,
      over: false,
      hover: 0,
      live: false,
      set: NaN,
      state: node.hasAttribute('data-gone') ? 'gone' : '',
    }))
    type P = (typeof panes)[number]
    // pictures on their own in the page, and the ones stacked in the projects stage
    const free = panes.filter((p) => p.layer < 0)
    const layers = panes.filter((p) => p.layer >= 0).sort((a, b) => a.layer - b.layer)
    const stage = el.querySelector<HTMLElement>('[data-stage]')
    const steps = Array.from(el.querySelectorAll<HTMLElement>('[data-step]'))
    let stepOn = -1
    let stageLean = NaN

    const byNode = new Map(free.map((p) => [p.node as Element, p]))
    const near = new IntersectionObserver((es) => es.forEach((e) => (byNode.get(e.target)!.on = e.isIntersecting)), { rootMargin: '30% 0px' })
    const enter = (e: Event) => (byNode.get(e.currentTarget as Element)!.over = true)
    const leave = (e: Event) => (byNode.get(e.currentTarget as Element)!.over = false)
    free.forEach((p) => {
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
    // a video keeps moving under its ghost, so the ghost is redrawn from the frame that is showing
    const follow = (p: P, g: Ghost) => {
      const v = p.video
      if (v && g.drawn !== NONE && frame % 3 === 0 && v.readyState >= 2 && v.videoWidth && v.currentTime !== p.shown) {
        p.shown = v.currentTime
        sample(g, v, v.videoWidth, v.videoHeight)
      }
    }
    // f is how much of the picture is showing: it can be clicked once most of it is, and its loop runs
    const settle = (p: P, f: number) => {
      if (f > 0.5 !== p.live) {
        p.live = !p.live
        p.node.toggleAttribute('data-live', p.live)
      }
      if (p.loop && !reduce) {
        if (f > 0.4 && p.loop.paused) p.loop.play().catch(() => {})
        else if (f < 0.1 && !p.loop.paused) p.loop.pause()
      }
    }
    const tick = () => {
      raf = requestAnimationFrame(tick)
      frame++
      const vh = window.innerHeight
      ptr.x += (ptr.tx - ptr.x) * 0.06
      ptr.y += (ptr.ty - ptr.y) * 0.06
      if (!reduce) {
        el.style.setProperty('--tx', `${((ptr.x - 0.5) * 7).toFixed(2)}deg`)
        el.style.setProperty('--ty', `${((0.5 - ptr.y) * 5).toFixed(2)}deg`)
      }

      // An opening sentence is half lit by the time it stops in the middle of the screen, and the rest of
      // its words light up while it is held there.
      for (const o of openers) {
        const r = o.node.getBoundingClientRect()
        if (r.bottom < -vh * 0.3 || r.top > vh * 1.3) continue
        const held = vh / r.height
        const from = held * 0.6
        const to = held + (1 - held) * 0.7
        const lit = reduce ? o.words.length : Math.round(clamp(((vh - r.top) / r.height - from) / (to - from), 0, 1) * o.words.length)
        if (lit !== o.lit) {
          o.lit = lit
          o.words.forEach((w, i) => w.toggleAttribute('data-lit', i < lit))
        }
      }

      // every picture on its own: where it is on the screen decides how much of it has come out of the gas, and how it leans
      const seen = free.filter((p) => p.on)
      const rects = seen.map((p) => p.node.getBoundingClientRect())
      seen.forEach((p, i) => {
        const r = rects[i]
        const k = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1)
        // pointing at a picture brings all of it through
        p.hover += ((p.over ? 1 : 0) - p.hover) * 0.14
        if (Math.abs((p.over ? 1 : 0) - p.hover) < 0.004) p.hover = p.over ? 1 : 0
        const force = reduce ? 1 : p.hover
        const g = GHOSTS.get(p.node)
        if (g) {
          follow(p, g)
          drawGhost(g, r.top, r.height, vh, force)
        }
        const lean = reduce ? 0 : Math.round(k * 400)
        if (lean !== p.set) {
          p.set = lean
          p.node.style.setProperty('--k', (lean / 400).toFixed(3))
        }
        settle(p, Math.max(force, focus(k)))
      })

      // the projects stage: one frame that stays put while the words for each project pass beside it
      const sr = stage && steps.length ? stage.getBoundingClientRect() : null
      if (sr && sr.width && sr.bottom > -vh * 0.4 && sr.top < vh * 1.4) {
        const k = clamp((sr.top + sr.height / 2 - vh / 2) / vh, -1, 1)
        const lean = reduce ? 0 : Math.round(k * 400)
        if (lean !== stageLean) {
          stageLean = lean
          stage!.style.setProperty('--k', (lean / 400).toFixed(3))
        }
        // which project's words are in the middle of the screen, as a number that runs smoothly from one to the next
        const mids = steps.map((s) => {
          const r = s.getBoundingClientRect()
          return r.top + r.height / 2
        })
        const n = Math.min(layers.length, mids.length)
        let s = n - 1
        if (vh / 2 <= mids[0]) s = 0
        else
          for (let i = 0; i < n - 1; i++)
            if (vh / 2 < mids[i + 1]) {
              s = i + (vh / 2 - mids[i]) / (mids[i + 1] - mids[i])
              break
            }
        const on = Math.round(s)
        if (on !== stepOn) {
          stepOn = on
          steps.forEach((st, i) => st.toggleAttribute('data-on', i === on))
        }
        // The change from one picture to the next takes the middle of the way between their words, in three parts:
        // the picture goes back to gas pixels, the next one's pixels take their place, and the next picture comes through.
        const turn = (i: number) => clamp((s - i - 0.3) / 0.4, 0, 1)
        layers.forEach((p, i) => {
          if (i >= n) return
          const tin = i === 0 ? 1 : turn(i - 1)
          const tout = i === n - 1 ? 0 : turn(i)
          let arrive = i === 0 ? 1 : smooth(0.3, 0.7, tin)
          let cap = Math.min(i === 0 ? 1 : smooth(0.7, 1, tin), 1 - smooth(0, 0.3, tout))
          let covered = i < n - 1 && smooth(0.3, 0.7, tout) >= 1
          if (reduce) {
            arrive = tin >= 0.5 ? 1 : 0
            cap = 1
            covered = i < n - 1 && tout >= 0.5
          }
          const state = arrive <= 0 || covered ? 'gone' : arrive < 1 ? 'away' : ''
          if (state !== p.state) {
            p.state = state
            p.node.toggleAttribute('data-gone', state === 'gone')
            p.node.toggleAttribute('data-away', state === 'away')
          }
          const g = GHOSTS.get(p.node)
          if (g && state !== 'gone') {
            follow(p, g)
            drawGhost(g, sr.top, sr.height, vh, reduce ? 1 : 0, cap, arrive)
          }
          settle(p, state ? 0 : Math.min(cap, reduce ? 1 : focus(k)))
        })
      }
    }
    raf = requestAnimationFrame(tick)
    const vis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', vis)
    return () => {
      el.classList.remove('j-js')
      secs.disconnect()
      rv.disconnect()
      near.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', vis)
      free.forEach((p) => {
        p.node.removeEventListener('pointerenter', enter)
        p.node.removeEventListener('pointerleave', leave)
      })
    }
  }, [])

  return (
    <div ref={root} className="relative overflow-x-clip font-[family-name:var(--font-isans)] text-[15px] leading-relaxed" style={{ background: BG, color: FG, '--j-hot': ACCENT } as CSSProperties}>
      <style>{`
        .j-js [data-rv] { opacity: 0; transform: translateY(14px) }
        .j-js [data-rv].j-on { opacity: 1; transform: none; transition: opacity .7s cubic-bezier(.2,.7,.2,1), transform .7s cubic-bezier(.2,.7,.2,1) }
        .j-js .j-say [data-w] { opacity: .2; transition: opacity .4s }
        .j-js .j-say [data-w][data-lit] { opacity: 1 }
        .j-link { border-bottom: 1px solid ${LINE}; transition: color .2s, border-color .2s }
        .j-link:hover { color: ${HOT}; border-color: ${HOT} }
        .j-toc { border-bottom: 1px solid #ffffff33; transition: color .2s, border-color .2s }
        .j-toc:hover, .j-toc:focus-visible { color: ${HOT}; border-color: ${HOT} }
        .j-tilt { transform: perspective(1100px) rotateX(calc(var(--k, 0) * 9deg + var(--ty, 0deg))) rotateY(var(--tx, 0deg)); will-change: transform; overflow: hidden; isolation: isolate; border-radius: 8px; background: ${BG} }
        .j-tilt::after { content: ''; position: absolute; inset: 0; border: 1px solid #ffffff1f; border-radius: inherit; pointer-events: none }
        .j-ghost { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none }
        .j-real { position: absolute; inset: 0; pointer-events: none }
        .j-pane[data-live] .j-real { pointer-events: auto }
        /* a project's picture as a hologram: blue light, fine lines across it, and a brighter band that passes down */
        .j-holo { border-radius: 3px; box-shadow: 0 0 0 1px #8db4ff80, 0 0 34px #3f74ff59, 0 0 110px #3f74ff2e }
        .j-holo .j-pane .j-tilt { transform: none; border-radius: 3px }
        .j-scan { position: absolute; inset: 0; pointer-events: none; overflow: hidden; background: repeating-linear-gradient(#0a1a4a38 0 1px, transparent 1px 4px), linear-gradient(#6d9dff30, #6d9dff1a 45%, #4a7dff4d) }
        .j-scan::after { content: ''; position: absolute; inset: 0 0 auto; height: 22%; background: linear-gradient(transparent, #8db4ff2e 60%, transparent); animation: j-sweep 7s linear infinite }
        @keyframes j-sweep { from { transform: translateY(-100%) } to { transform: translateY(560%) } }
        /* the pictures of the projects stage share its one frame */
        .j-layer .j-tilt { transform: none; will-change: auto; overflow: visible; isolation: auto; border-radius: 0; background: none }
        .j-layer .j-tilt::after { content: none }
        .j-layer[data-gone] { visibility: hidden }
        .j-layer[data-away] .j-real { visibility: hidden }
        @media (min-width: 1024px) {
          .j-js [data-step] { opacity: .4; transition: opacity .45s }
          .j-js [data-step][data-on] { opacity: 1 }
        }
        @media (prefers-reduced-motion: reduce) {
          .j-js [data-rv] { opacity: 1; transform: none; transition: none }
          .j-js .j-say [data-w] { opacity: 1; transition: none }
          .j-tilt { transform: none }
          .j-ghost { display: none }
          .j-scan::after { content: none }
        }
      `}</style>
      <Field />

      {/* nav */}
      <nav aria-label="Sections" className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-6 px-6 pt-5 pb-9 md:px-10" style={{ background: `linear-gradient(${BG}f2, ${BG}c4 55%, ${BG}00)` }}>
        <a href="#top-j" className={`${disp} text-[16px] leading-none`}>
          Alan Shen
        </a>
        <ul className={`hidden gap-7 md:flex ${label}`}>
          {SECTIONS.map(([id, name]) => (
            <li key={id}>
              <a href={`#${id}`} className="transition-colors hover:text-white" style={{ color: active === id ? TINT[id] : DIM }}>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ============ cover: the line that the rest of the page tells in full ============ */}
      <header id="top-j" className="relative z-10 flex h-[100svh] flex-col justify-end p-6 md:p-10">
        {/* the trail starts in the heart of the first cloud; on a narrow screen it then makes for the margin */}
        <Mark className="top-[38%] left-1/2 landscape:top-[46%] landscape:left-[62%]" />
        <Mark className="top-[64%] left-2 md:left-5 lg:hidden" />
        <h1 data-dim="soft" className={`${disp} self-start text-[clamp(3rem,9vw,8.4rem)] leading-[0.9] tracking-[-0.02em]`}>
          Alan Shen
        </h1>
        <p data-dim="soft" className="mt-6 max-w-[44ch] text-[clamp(1.02rem,1.4vw,1.3rem)] leading-snug">
          {INTRO.length === INTRO_TO.length
            ? INTRO.map((part, i) => (
                <span key={part}>
                  {i > 0 && ', '}
                  <a href={INTRO_TO[i]} className="j-toc" style={{ color: TINT[INTRO_TO[i].slice(1)] }}>
                    {part}
                  </a>
                </span>
              ))
            : HOME_INTRO}
        </p>
        <p className={`${label} mt-6`} style={{ color: DIM }}>
          Institut Le Rosey · Class of 2027 · scroll ↓
        </p>
      </header>

      <div className="relative z-10 mx-auto max-w-[72rem] px-6 md:px-10">
        {/* ============ who: the first cloud grows while the first sentence is read, and a photograph comes out of it ============ */}
        <section id="bio" data-sec style={tint('bio')}>
          <Opener sentence={BIO[0]} after="Switzerland," keys={['Rolle, Switzerland', 'Institut Le Rosey']} cloud="cover" note={LINES.code} trail={`${GUT} lg:left-[58.7%]`}>
            <Pane
              src="/media/portrait/award-ceremony.png"
              alt="Alan Shen in school uniform at a ceremony"
              ramp={1}
              ratio="2 / 3"
              at={[0.5, 0.3]}
              sizes="(max-width: 1024px) 40vw, 22rem"
              className="order-first w-[38vw] max-w-[12rem] lg:order-none lg:col-span-4 lg:col-start-9 lg:w-auto lg:max-w-none"
            />
          </Opener>
        </section>

        {/* ============ projects: one picture frame that stays put while each project's words pass beside it, then the robots ============ */}
        <section id="projects" data-sec style={tint('projects')}>
          <Opener sentence={BIO[1]} after="education," keys={['AI can support education', 'students', 'teachers']} cloud="projects" side="right" trail={`${GUT} lg:left-[calc(50%-20vw)]`} />
          <div className="pb-24 md:pb-32">
            <div className="lg:mx-[calc(50%-50vw+2.5rem)] lg:grid lg:grid-cols-12 lg:gap-x-12">
              <div className="hidden lg:col-span-7 lg:block">
                <div className="sticky top-0 flex h-screen items-center">
                  {/* a hologram: each picture whole, thrown up by the projector below. It is always the shape of the pictures, so none is cropped */}
                  <div className="relative z-0 mx-auto w-[min(100%,96vh)] pt-6">
                    <div data-stage className="j-tilt j-holo aspect-[16/10] w-full">
                      {WORK.map((w, i) => (
                        <Pane key={w.id} layer={i} src={w.img} loop={w.loop} ramp={w.ramp} sizes="58vw" alt={`${byId(w.id).name} ${w.loop ? 'demo' : 'screenshot'}`} />
                      ))}
                      <span aria-hidden className="j-scan" />
                    </div>
                    <Projector />
                  </div>
                </div>
              </div>
              {/* the trail comes down between the picture and the words, with a star at each project */}
              <div className="relative space-y-20 lg:col-span-5 lg:space-y-0 lg:pt-[30vh] lg:pb-[30vh]">
                <Mark className="hidden lg:top-[6vh] lg:-left-6 lg:block" />
                {WORK.map((w) => {
                  const p = byId(w.id)
                  return (
                    <article key={w.id} data-step className="lg:flex lg:min-h-[60vh] lg:max-w-[34rem] lg:flex-col lg:justify-center">
                      <div className="relative z-0 mb-5 lg:hidden">
                        <div className="j-holo relative overflow-hidden">
                        <Pane src={w.img} loop={w.loop} ramp={w.ramp} ratio="16 / 10" alt={`${p.name} ${w.loop ? 'demo' : 'screenshot'}`} />
                        <span aria-hidden className="j-scan" />
                        </div>
                        <Projector />
                      </div>
                      <div data-dim="">
                        <p data-rv className={label} style={{ color: DIM }}>
                          {p.timeframe}
                        </p>
                        <h3 data-rv className={`${disp} relative mt-2 text-[clamp(1.8rem,2.8vw,2.5rem)] leading-none`}>
                          <Mark stop className={`top-1/2 ${GUT} lg:-left-6`} />
                          {p.name}
                        </h3>
                        <p data-rv className="mt-5 text-[16px] leading-snug">
                          {w.lead || p.description}
                        </p>
                        {w.note && (
                          <p data-rv className="mt-3 text-[13px]" style={{ color: DIM }}>
                            {w.note}
                          </p>
                        )}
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
            </div>
            {/* the smaller projects, on alternate sides of the trail */}
            <p data-rv className={`${label} mt-24 mb-6 lg:mt-10 lg:mb-0 lg:pr-[calc(50%+2rem)] lg:text-right`} style={{ color: DIM }}>
              Also built
            </p>
            <ul className="lg:grid lg:grid-cols-2 lg:gap-x-16">
              {REST.map((p, i) => (
                <li key={p.id} data-rv className={`relative ${i % 2 ? 'lg:col-start-1 lg:text-right' : 'lg:col-start-2'}`} style={{ gridRow: `${i + 1} / span 2` }}>
                  <Mark stop className={`top-[1.5rem] ${GUT} ${i % 2 ? 'lg:left-auto lg:-right-8' : 'lg:-left-8'}`} />
                  <Link href={`/work#${p.id}`} className={`group block py-3 lg:max-w-[25rem] ${i % 2 ? 'lg:ml-auto' : ''}`}>
                    <span className="block text-[16px] transition-colors group-hover:text-[color:var(--j-hot)]">{p.name}</span>
                    {p.timeframe && (
                      <span className="block text-[12px]" style={{ color: DIM }}>
                        {p.timeframe}
                      </span>
                    )}
                    <span className="mt-1 block text-[13px]" style={{ color: DIM }}>
                      {p.outcome ?? p.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {/* the robots: the same habit away from software */}
            <div className="relative mt-28 grid gap-x-12 gap-y-6 md:mt-40 lg:grid-cols-12">
              <Mark className={`-top-10 ${GUT} lg:left-[58.7%]`} />
              <Mark className={`top-1/2 ${GUT} lg:left-[58.7%]`} />
              <p data-rv className={`${lede} lg:col-span-7`}>
                <Tinted text={LINES.systems} keys={['software I build', 'robots I programme']} />
              </p>
              <p data-rv className="text-[13px] lg:col-span-5" style={{ color: DIM }}>
                {ROBOTS_NOTE}
              </p>
            </div>
            <div className="mt-12">
              <Trio tiles={ROBOTS} />
            </div>
          </div>
        </section>

        {/* ============ research: a black hole in the cloud, and the account beside it ============ */}
        <section id="research" data-sec className="relative" style={tint('research')}>
          {/* On a wide screen the cloud and its black hole stay beside the account for the whole chapter. On a
              narrow or upright one there is no room beside it, so they leave with the opening sentence instead. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[165svh] lg:landscape:h-full">
            <div data-cloud="research" className="sticky top-0 h-[100svh]" />
          </div>
          <Opener sentence={BIO[4]} after="research" keys={['research', 'AI and language learning']} trail={RAIL} />
          <div className="relative pb-24 md:pb-32 lg:max-w-[46%]">
            <Mark className={`bottom-10 ${RAIL}`} />
            <p data-rv data-dim="" className="text-[clamp(1.05rem,1.35vw,1.25rem)] leading-[1.6]">
              <Tinted text={RESEARCH_NOTE} keys={['Professor Feng Xiao', 'Pomona College', 'CALICO']} />
            </p>
            {/* each paper is a stop on the trail, which runs down the left of the account */}
            <ol data-dim="" className="mt-14 space-y-9">
              {PUBLICATIONS.map((pub) => (
                <li key={pub.id} data-rv className="relative">
                  <Mark stop className={`top-[1.85rem] ${RAIL}`} />
                  <p className={label} style={{ color: HOT }}>
                    {pub.status}
                  </p>
                  <p className="mt-1.5 text-[clamp(1.05rem,1.5vw,1.3rem)] leading-snug">{pub.title}</p>
                  <p className="mt-2 text-[12px] leading-relaxed" style={{ color: DIM }}>
                    {[pub.authors, pub.venue, pub.date].filter(Boolean).join(' · ')}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ============ away from the screen: music, then swimming, then volunteering ============ */}
        <section id="music" data-sec style={tint('music')}>
          <Opener sentence={BIO[5]} after="screen," keys={['violin and piano', 'singing and songwriting', 'swim', 'Sanda']} cloud="away" side="right" trail={`${GUT} lg:left-[calc(50%-20vw)]`} />
          <div className="pb-24 md:pb-32">
            <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
              <Pane src="/media/music/violin-stage.png" alt="Alan Shen performing violin on stage" ramp={2} at={[0.44, 0.5]} sizes="(max-width: 1024px) 100vw, 30rem" className="aspect-[3/2] lg:col-span-5 lg:aspect-[4/5]" />
              {/* the trail comes down between the photograph and the words, with a star at each release */}
              <div data-dim="" className="relative flex flex-col lg:col-span-7">
                <Mark className="hidden lg:top-0 lg:-left-6 lg:block" />
                <p data-rv className={lede}>
                  <Tinted text={MUSIC_INTRO} keys={['violin and piano', 'soloist', 'compose my own music']} />
                </p>
                <ul className="mt-10 space-y-7 lg:mt-auto">
                  {MUSIC_RELEASES.map((r) => (
                    <li key={r.id} data-rv className="relative grid grid-cols-[4.5rem_1fr] items-center gap-5">
                      <Mark stop className={`top-1/2 ${GUT} lg:-left-6`} />
                      <div className="relative aspect-square overflow-hidden rounded-[4px]">
                        <Image src={r.cover} alt={`${r.title} cover`} fill sizes="72px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[16px]">{r.title}</p>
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
              </div>
            </div>
            <div className="mt-20 grid gap-x-10 gap-y-14 sm:grid-cols-2">
              {PERFORMANCES.map((w, i) => (
                <figure key={w.id} className={i % 2 ? 'sm:mt-20' : ''}>
                  <Pane src={w.video!.poster!} video={w.video!.src} alt={w.title} ramp={i % 2 ? 0 : 2} ratio="16 / 9" />
                  <figcaption data-rv className="relative z-10 mt-6">
                    <Mark stop className={`top-[0.7rem] -left-4 ${i % 2 ? 'sm:-left-5' : 'sm:left-auto sm:-right-5'}`} />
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

            <div id="off-screen" className="relative mt-28 scroll-mt-24 md:mt-40">
              {/* on a narrower screen the trail passes the pictures in the margin */}
              <Mark className={`-top-8 ${GUT} lg:hidden`} />
              <Mark className={`-bottom-8 ${GUT} lg:hidden`} />
              <div data-rv className="mb-8">
                <h3 className={`${disp} text-[clamp(1.6rem,2.6vw,2.3rem)] leading-none`}>Swimming</h3>
                {SWIM_ROW && (
                  <p className="mt-3 max-w-[27rem] text-[13px]" style={{ color: DIM }}>
                    {SWIM_ROW.subtitle} · {SWIM_ROW.right}
                  </p>
                )}
              </div>
              <Trio tiles={SWIM} flip />
            </div>

            <div className="relative mt-28 md:mt-40">
              {/* the trail is between the two columns from before the heading to the end of the list, and only then swings away */}
              <Mark className="-top-8 -left-4 md:left-[15rem] lg:hidden" />
              <Mark className="bottom-0 -left-4 md:left-[15rem] lg:left-[20rem]" />
              <h3 data-rv className={`${disp} mb-10 text-[clamp(1.6rem,2.6vw,2.3rem)] leading-none md:w-[13rem] md:text-right lg:w-[18rem]`}>
                Volunteering
              </h3>
              {/* who it was for on one side of the trail, what was done on the other */}
              <ol className="space-y-12">
                {VOLUNTEERING.map((v) => (
                  <li key={v.id} data-rv className="relative grid gap-x-16 gap-y-2 md:grid-cols-[13rem_1fr] lg:grid-cols-[18rem_1fr]">
                    <Mark stop className="top-[0.75rem] -left-4 md:left-[15rem] lg:left-[20rem]" />
                    <div className="md:text-right">
                      <p className="text-[16px] leading-snug">{v.organization}</p>
                      <p className="mt-1 text-[12px]" style={{ color: DIM }}>
                        {v.role} · {v.start} – {v.end}
                      </p>
                    </div>
                    <div className="max-w-[40rem] text-[13px]" style={{ color: DIM }}>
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
            </div>
          </div>
        </section>

        {/* ============ record: the awards on alternate sides of the trail, on its way down to the last cloud ============ */}
        <section id="record" data-sec className="relative scroll-mt-10 py-20 md:py-28">
          {/* the trail is in its place before the heading, which takes the first place at the left of it */}
          <Mark className={`top-[3.5rem] ${GUT} lg:left-1/2`} />
          <Mark className={`bottom-8 ${GUT} lg:left-1/2`} />
          <div data-rv className="mb-10 flex flex-wrap items-baseline gap-x-10 gap-y-5 lg:mb-0 lg:flex-col lg:items-end lg:pr-[calc(50%+2.5rem)]">
            <h2 className={`${disp} text-[clamp(2.2rem,5vw,4.4rem)] leading-none`}>Record</h2>
            <Link href="/path" className={`j-link pb-1 ${label}`}>
              Everything, in order
            </Link>
          </div>
          <ol className="lg:grid lg:grid-cols-2 lg:gap-x-20">
            {AWARDS.map((a, i) => (
              <li key={a.id} data-rv className={`relative py-5 ${i % 2 ? 'lg:col-start-1 lg:text-right' : 'lg:col-start-2'}`} style={{ gridRow: `${i + 1} / span 2` }}>
                <Mark stop className={`${a.date ? 'top-[2.45rem]' : 'top-[1.95rem]'} ${GUT} ${i % 2 ? 'lg:left-auto lg:-right-10' : 'lg:-left-10'}`} />
                <div className={`lg:max-w-[27rem] ${i % 2 ? 'lg:ml-auto' : ''}`}>
                  {a.date && (
                    <p className={label} style={{ color: HOT }}>
                      {a.date}
                    </p>
                  )}
                  <p className="mt-1 text-[16px] leading-snug">{a.title}</p>
                  {a.description && (
                    <p className="mt-1 text-[13px] leading-snug" style={{ color: DIM }}>
                      {a.description}
                    </p>
                  )}
                  {a.photo && (
                    <div className={`relative mt-4 aspect-[3/2] w-44 overflow-hidden rounded-[6px] ${i % 2 ? 'lg:ml-auto' : ''}`}>
                      <Image src={a.photo} alt="" fill sizes="176px" className="object-cover" />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ============ contact: the page ends the way it began, with the last cloud wide open, and the trail goes into its black hole ============ */}
        <section id="contact" data-sec data-cloud="end" className="relative flex min-h-[100svh] items-end pt-40 pb-24 md:pb-28">
          <Mark className="bottom-[60svh] left-1/2 landscape:bottom-[54svh] landscape:left-[calc(50%+12vw)]" />
          <a href={`mailto:${EMAIL}`} data-rv data-dim="soft" className="group block">
            <span className={`${disp} block text-[clamp(2.4rem,7vw,6rem)] leading-none transition-colors group-hover:text-[color:var(--j-hot)]`}>Say hello.</span>
            <span className="j-link mt-8 inline-block pb-1 text-[14px]">{EMAIL}</span>
          </a>
        </section>
      </div>
    </div>
  )
}
