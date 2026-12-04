'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AWARDS,
  EMAIL,
  HIGHLIGHTS,
  HOME_INTRO,
  MUSIC_INTRO,
  PROJECTS,
  SITE_NAV,
  SWIM_MEDAL_TOTAL,
  type Project,
} from '@/app/data'

/**
 * Preview-only concept E: "the set". One calm accent, with the personality
 * carried by a running metronome, a project setlist, a playable keyboard,
 * eyes that follow the cursor and five hidden objects to find.
 */

const BG = '#F4F1EA'
const INK = '#1A1814'
const SOFT = '#5F5A50'
const LINE = '#DDD7CB'
const ACCENT = '#FF5B2E'
const display = 'font-[family-name:var(--font-bricolage)]'
const mono = 'font-[family-name:var(--font-jetbrains)]'

const BPM = 96

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

type Featured = {
  id: string
  img: string
  what: string
  why: string
  role: string
  result: string[]
}

const FEATURED: Featured[] = [
  {
    id: 'project2',
    img: '/media/projects/scribe/redesign-home.jpg',
    what: 'A study app that turns your notes into guided practice.',
    why: 'My friends and I wanted more ways to practise topics in depth than other study apps gave us.',
    role: 'Founder and lead developer. I led a team of three students.',
    result: [
      'About 8,000 users in 27 countries and 10 languages',
      '1st place overall, HackHarvard China 2025',
    ],
  },
  {
    id: 'project1',
    img: '/media/projects/studious/home.jpg',
    what: 'A learning-management system for teachers.',
    why: 'It began as a way to simplify organising coursework, then grew into a full tool for teachers.',
    role: 'I started it and lead development, working with seven students.',
    result: [
      'Teacher testing at a school in Romania',
      'Demos at three Romanian schools; four pilots planned in Nepal',
    ],
  },
  {
    id: 'project-beehave',
    img: '/media/projects/beehave/home.jpg',
    what: 'A Mac focus companion: a cartoon bee notices when you drift and tells you off out loud.',
    why: 'Students know when they are distracted, but a nudge at the moment it happens works better.',
    role: 'Personal project. I designed and built it myself.',
    result: [
      'Live at beehave.study',
      'Camera frames are analysed on the Mac and never stored or uploaded',
    ],
  },
  {
    id: 'project-duet',
    img: '/media/projects/duet/waits.jpg',
    what: 'A practice companion for violin and piano, for the days between lessons.',
    why: 'From eight years of violin and piano: most practice happens with no teacher in the room.',
    role: 'Personal project. I designed and built it myself.',
    result: [
      'Live at goduet.app',
      'It waits for the phrase to finish, gives one piece of feedback, and writes a note for the teacher',
    ],
  },
]

const ALSO = [
  { id: 'project-notate', line: 'A 44.3M-parameter model that co-writes music with you.' },
  { id: 'project-nomad', line: 'A campus planner. 3rd place, Education Track, HackMIT China 2026.' },
  { id: 'project-foundry', line: 'An AI engineering workspace, built at Penn ESAP.' },
]

const GLANCE = [
  {
    title: 'I build',
    items: [
      { big: '~8,000 users', small: 'on Scribe, a study app I co-founded, in 27 countries' },
      { big: '1st place', small: 'HackHarvard China 2025, with Scribe' },
    ],
  },
  {
    title: 'I research',
    items: [
      { big: 'Forthcoming', small: 'Training AI for Pragmatics Assessment, Cambridge University Press' },
      { big: 'USACO Gold', small: '1000 / 1000 in Silver, promoted February 2026' },
    ],
  },
  {
    title: 'I play and compete',
    items: [
      { big: 'Soloist ×3', small: 'chosen from about 200 students; Grade 8 violin and piano' },
      { big: 'VEX Worlds', small: `and ${SWIM_MEDAL_TOTAL} swimming medals for the school team` },
    ],
  },
]

const BARS = [
  { id: 'e-intro', label: 'intro' },
  { id: 'e-glance', label: 'at a glance' },
  { id: 'e-built', label: 'built' },
  { id: 'e-also', label: 'also' },
  { id: 'e-music', label: 'music' },
  { id: 'e-offscreen', label: 'off-screen' },
  { id: 'e-honours', label: 'honours' },
  { id: 'e-coda', label: 'coda' },
]

/* ---------------- hidden objects ---------------- */

type FindId = 'violin' | 'goggles' | 'glove' | 'wheel' | 'bee'

const FINDS: Record<FindId, { name: string; line: string }> = {
  violin: {
    name: 'a violin',
    line: 'Violin for more than eight years; three times selected as orchestra soloist.',
  },
  goggles: {
    name: 'swim goggles',
    line: `${SWIM_MEDAL_TOTAL} medals for the school team, and three-time team MVP.`,
  },
  glove: {
    name: 'a Sanda glove',
    line: 'Sanda is a Chinese martial art. It is the one thing here with no screen.',
  },
  wheel: {
    name: 'a VEX wheel',
    line: 'Team 15520X: Excellence Award at Alpine Robo Games, then Worlds.',
  },
  bee: {
    name: 'the Beehave bee',
    line: 'It lives in the menu bar and tells you off when you open the wrong app.',
  },
}
const FIND_IDS = Object.keys(FINDS) as FindId[]

function FindIcon({ id }: { id: FindId }) {
  const s = { stroke: INK, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (id) {
    case 'violin':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <path {...s} d="M27 5l8 8M29 7l-9 9" />
          <path
            {...s}
            fill="#E9C9A0"
            d="M20 16c-3-2-7-1-8 2-1 2 0 3-2 4-3 1-5 4-4 8s5 6 9 5c3-1 3-3 5-3 3-1 5-3 4-6-1-2-1-3 1-5 1-2-2-5-5-5z"
          />
          <path {...s} d="M13 25l4 4" />
        </svg>
      )
    case 'goggles':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <path {...s} d="M3 20h4M33 20h4" />
          <rect {...s} fill="#9FD7F2" x="7" y="14" width="11" height="11" rx="5" />
          <rect {...s} fill="#9FD7F2" x="22" y="14" width="11" height="11" rx="5" />
          <path {...s} d="M18 19c1-1 3-1 4 0" />
        </svg>
      )
    case 'glove':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <path
            {...s}
            fill="#E5483A"
            d="M10 18c0-7 5-12 12-12s10 5 10 11v6c0 4-3 6-6 6H16c-4 0-6-3-6-6z"
          />
          <path {...s} d="M10 20c-3 0-5 2-4 5 1 2 3 2 5 1" />
          <rect {...s} fill="#F4F1EA" x="14" y="29" width="16" height="6" rx="1" />
        </svg>
      )
    case 'wheel':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <circle {...s} fill="#3A3A3A" cx="20" cy="20" r="15" />
          <circle {...s} fill="#C9C9C9" cx="20" cy="20" r="7" />
          <path stroke="#C9C9C9" strokeWidth="2" d="M20 5v6M20 29v6M5 20h6M29 20h6" />
        </svg>
      )
    case 'bee':
      return <Bee />
  }
}

export function Bee({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className}>
      <ellipse cx="18" cy="9" rx="8" ry="6" fill="#fff" stroke={INK} strokeWidth="2" opacity=".9" />
      <ellipse cx="29" cy="8" rx="7" ry="5.5" fill="#fff" stroke={INK} strokeWidth="2" opacity=".9" />
      <ellipse cx="24" cy="24" rx="16" ry="12" fill="#FFD23F" stroke={INK} strokeWidth="2" />
      <path d="M19 13c-2 6-2 15 0 22M28 13c2 6 2 15 0 22" stroke={INK} strokeWidth="3.5" fill="none" />
      <circle cx="35" cy="22" r="2" fill={INK} />
      <path d="M33 28c1.5 1 3 1 4 0" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M8 24H4" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function Hidden({
  id,
  found,
  onFind,
  className,
  size = 44,
}: {
  id: FindId
  found: boolean
  onFind: (id: FindId) => void
  className: string
  size?: number
}) {
  return (
    <button
      type="button"
      aria-label={found ? `Found ${FINDS[id].name}` : 'Something hidden'}
      onClick={() => onFind(id)}
      className={`absolute z-10 transition duration-300 hover:scale-125 hover:rotate-12 ${found ? 'opacity-100' : 'opacity-45 hover:opacity-100'} ${className}`}
      style={{ width: size, height: size }}
    >
      <FindIcon id={id} />
      {found && (
        <span
          className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full text-[10px] text-white"
          style={{ background: ACCENT }}
        >
          ✓
        </span>
      )}
    </button>
  )
}

/* ---------------- eyes that follow the cursor ---------------- */

export function Eyes() {
  const ref = useRef<HTMLDivElement>(null)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const d = Math.max(1, Math.hypot(dx, dy))
      const k = Math.min(1, d / 300)
      setLook({ x: (dx / d) * k, y: (dy / d) * k })
    }
    window.addEventListener('pointermove', move)
    const t = setInterval(() => {
      setBlink(true)
      setTimeout(() => setBlink(false), 140)
    }, 3800)
    return () => {
      window.removeEventListener('pointermove', move)
      clearInterval(t)
    }
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden
      className="relative inline-flex h-[0.78em] w-[1.05em] shrink-0 items-center justify-center gap-[0.08em] rounded-t-[0.5em] rounded-b-[0.12em] align-[-0.02em]"
      style={{ background: ACCENT }}
    >
      {[0, 1].map((i) => (
        <span
          key={i}
          className="relative block h-[0.27em] w-[0.24em] overflow-hidden rounded-full bg-white transition-transform duration-100"
          style={{ transform: blink ? 'scaleY(0.1)' : 'none' }}
        >
          <span
            className="absolute top-1/2 left-1/2 block h-[0.13em] w-[0.13em] rounded-full"
            style={{
              background: INK,
              transform: `translate(calc(-50% + ${look.x * 0.05}em), calc(-50% + ${look.y * 0.06}em))`,
            }}
          />
        </span>
      ))}
    </div>
  )
}

/* ---------------- metronome and bars ---------------- */

function useBar() {
  const [bar, setBar] = useState(0)
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setBar(BARS.findIndex((b) => b.id === e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    BARS.forEach((b) => {
      const el = document.getElementById(b.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
  return bar
}

function Metronome({ bar }: { bar: number }) {
  return (
    <div
      className={`${mono} fixed bottom-5 left-5 z-40 flex md:left-16 items-center gap-3 rounded-full border bg-white/85 px-4 py-2 text-[12px] backdrop-blur`}
      style={{ borderColor: LINE }}
    >
      <span
        className="e-tick block h-2.5 w-2.5 rounded-full"
        style={{ background: ACCENT, animationDuration: `${60 / BPM}s` }}
      />
      <span>♩ = {BPM}</span>
      <span style={{ color: SOFT }}>·</span>
      <span>
        bar {String(bar + 1).padStart(2, '0')}/{String(BARS.length).padStart(2, '0')}
      </span>
      <span className="hidden sm:inline" style={{ color: SOFT }}>
        {BARS[bar]?.label}
      </span>
    </div>
  )
}

function Bar({
  id,
  n,
  title,
  children,
  className = '',
}: {
  id: string
  n: number
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={`relative mx-auto max-w-[92rem] px-6 md:px-14 ${className}`}>
      {title && (
        <div
          className={`${mono} mb-10 flex items-center gap-4 border-t pt-4 text-[12px] uppercase tracking-[0.12em]`}
          style={{ borderColor: INK }}
        >
          <span style={{ color: ACCENT }}>bar {String(n).padStart(2, '0')}</span>
          <span>{title}</span>
          <span className="ml-auto hidden gap-1 md:flex" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="block h-3 w-[2px]" style={{ background: i === 0 ? INK : LINE }} />
            ))}
          </span>
        </div>
      )}
      {children}
    </section>
  )
}

/* ---------------- featured project ---------------- */

function Feature({ f, flip, children }: { f: Featured; flip: boolean; children?: ReactNode }) {
  const p = byId(f.id)
  return (
    <article className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
      <Link
        href={`/work#${p.id}`}
        className={`group relative block md:col-span-7 ${flip ? 'md:order-2' : ''}`}
      >
        <div className="relative aspect-[16/11] overflow-hidden rounded-[22px] px-[5%] pt-[5%]" style={{ background: '#E9E3D6' }}>
          <div className="relative h-full w-full overflow-hidden rounded-t-[10px] shadow-[0_10px_40px_rgba(26,24,20,0.18)] transition-transform duration-500 group-hover:-translate-y-2">
            <Image src={f.img} alt={`${p.name} screenshot`} fill sizes="55vw" className="object-cover object-left-top" />
          </div>
        </div>
        {children}
      </Link>
      <div className={`md:col-span-5 ${flip ? 'md:order-1' : ''}`}>
        <h3 className={`${display} text-[clamp(2.6rem,4.5vw,4rem)] leading-none font-bold tracking-[-0.04em]`}>
          {p.name}
        </h3>
        <p className={`${display} mt-4 text-[clamp(1.2rem,1.7vw,1.5rem)] leading-[1.2] font-medium tracking-[-0.01em]`}>
          {f.what}
        </p>
        <dl className="mt-7 space-y-4 text-[16px] leading-snug">
          <div>
            <dt className={`${mono} text-[11px] uppercase tracking-[0.1em]`} style={{ color: SOFT }}>why</dt>
            <dd className="mt-1">{f.why}</dd>
          </div>
          <div>
            <dt className={`${mono} text-[11px] uppercase tracking-[0.1em]`} style={{ color: SOFT }}>my role</dt>
            <dd className="mt-1">{f.role}</dd>
          </div>
          <div>
            <dt className={`${mono} text-[11px] uppercase tracking-[0.1em]`} style={{ color: SOFT }}>result</dt>
            <dd className="mt-1">
              <ul className="space-y-1">
                {f.result.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span style={{ color: ACCENT }}>●</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex gap-5 text-[15px]">
          <Link href={`/work#${p.id}`} className="underline decoration-2 underline-offset-4" style={{ textDecorationColor: ACCENT }}>
            Read more
          </Link>
          {p.link && (
            <a href={p.link} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4" style={{ textDecorationColor: ACCENT }}>
              Visit the site ↗
            </a>
          )}
        </div>
      </div>
    </article>
  )
}


/* ---------------- playable keyboard ---------------- */

const KEYS = [
  { k: 'a', note: 'C', f: 261.63 },
  { k: 's', note: 'D', f: 293.66 },
  { k: 'd', note: 'E', f: 329.63 },
  { k: 'f', note: 'F', f: 349.23 },
  { k: 'g', note: 'G', f: 392.0 },
  { k: 'h', note: 'A', f: 440.0 },
  { k: 'j', note: 'B', f: 493.88 },
  { k: 'k', note: 'C', f: 523.25 },
]

export function Keyboard() {
  const ctx = useRef<AudioContext | null>(null)
  const [down, setDown] = useState<number | null>(null)
  const play = (i: number) => {
    ctx.current ??= new AudioContext()
    const c = ctx.current
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'triangle'
    o.frequency.value = KEYS[i].f
    g.gain.setValueAtTime(0.0001, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.1)
    o.connect(g).connect(c.destination)
    o.start()
    o.stop(c.currentTime + 1.2)
    setDown(i)
    setTimeout(() => setDown((d) => (d === i ? null : d)), 160)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey) return
      const i = KEYS.findIndex((x) => x.k === e.key.toLowerCase())
      if (i >= 0) play(i)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <div>
      <div className="flex h-36 gap-1.5 md:h-44">
        {KEYS.map((x, i) => (
          <button
            key={i}
            type="button"
            onPointerDown={() => play(i)}
            aria-label={`Play ${x.note}`}
            className="relative flex flex-1 flex-col justify-end rounded-b-xl border-2 bg-white pb-2 text-center transition-transform"
            style={{
              borderColor: INK,
              transform: down === i ? 'translateY(4px)' : 'none',
              background: down === i ? '#FFE2D8' : '#fff',
            }}
          >
            <span className={`${mono} text-[11px]`} style={{ color: SOFT }}>
              {x.k}
            </span>
            {[0, 1, 3, 4, 5].includes(i) && (
              <span
                aria-hidden
                className="absolute top-0 -right-[22%] z-10 h-[58%] w-[40%] rounded-b-md"
                style={{ background: INK }}
              />
            )}
          </button>
        ))}
      </div>
      <p className={`${mono} mt-3 text-[12px]`} style={{ color: SOFT }}>
        click the keys, or type a s d f g h j k
      </p>
    </div>
  )
}

/* ---------------- page ---------------- */

export function ConceptE() {
  const bar = useBar()
  const [found, setFound] = useState<Set<FindId>>(new Set())
  const [toast, setToast] = useState<FindId | null>(null)
  const onFind = (id: FindId) => {
    setFound((f) => new Set(f).add(id))
    setToast(id)
  }
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(t)
  }, [toast])
  const all = found.size === FIND_IDS.length

  return (
    <div className="min-h-screen" style={{ background: BG, color: INK }}>
      <style>{`
        @keyframes e-tick { 0%,100% { transform: scale(1); opacity: 1 } 50% { transform: scale(.55); opacity: .4 } }
        .e-tick { animation: e-tick linear infinite }
        @keyframes e-fly { 0% { transform: translate(0,0) rotate(-4deg) } 25% { transform: translate(30px,-14px) rotate(4deg) } 50% { transform: translate(60px,0) rotate(-2deg) } 75% { transform: translate(30px,12px) rotate(5deg) } 100% { transform: translate(0,0) rotate(-4deg) } }
        .e-fly { animation: e-fly 6s ease-in-out infinite }
        @keyframes e-wobble { 0%,100% { transform: rotate(var(--r)) } 50% { transform: rotate(calc(var(--r) * -1)) } }
        @media (prefers-reduced-motion: reduce) { .e-tick, .e-fly { animation: none } }
      `}</style>

      {/* nav */}
      <nav aria-label="Primary" className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-4 px-6 py-6 md:px-14">
        <Link href="/" className={`${display} text-[20px] font-bold tracking-[-0.02em]`}>
          alan shen
        </Link>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          {SITE_NAV.filter((n) => n.href !== '/').map((n) => (
            <Link key={n.href} href={n.href} className="hover:underline">
              {n.label}
            </Link>
          ))}
          <a href={`mailto:${EMAIL}`} className="rounded-full px-3 text-white" style={{ background: INK }}>
            say hi
          </a>
        </div>
      </nav>

      {/* bar 01: intro */}
      <Bar id="e-intro" n={1} className="pt-10 pb-24 md:pt-20 md:pb-32">
        <p className={`${mono} text-[13px]`} style={{ color: SOFT }}>
          now playing · Rolle, Switzerland
        </p>
        <h1
          className={`${display} mt-6 flex flex-wrap items-center gap-x-[0.18em] text-[clamp(4.5rem,15vw,15rem)] leading-[0.86] font-bold tracking-[-0.055em]`}
        >
          <Eyes />
          <span>alan</span>
          <span className="relative">
            shen
            <span className="absolute -top-[0.1em] -right-[0.35em] text-[0.3em]" style={{ color: ACCENT }}>
              ♪
            </span>
          </span>
        </h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <p className={`${display} text-[clamp(1.4rem,2.4vw,2.2rem)] leading-[1.15] font-medium tracking-[-0.02em] md:col-span-7`}>
            {HOME_INTRO}
          </p>
          <div className="md:col-span-4 md:col-start-9">
            <p className="text-[16px] leading-relaxed" style={{ color: SOFT }}>
              Usually somewhere between a code editor, a practice room and a pool. There are five things
              hidden on this page. Have a look around.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['builds apps', 'plays violin + piano', 'swims', 'does Sanda'].map((t, i) => (
                <span
                  key={t}
                  className="rounded-full border px-3 py-1 text-[14px]"
                  style={{ borderColor: INK, transform: `rotate(${[-2, 1.5, -1, 2][i]}deg)` }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
        <Hidden id="glove" found={found.has('glove')} onFind={onFind} className="top-4 right-10 -rotate-12 md:right-20" size={46} />
      </Bar>

      {/* bar 02: at a glance */}
      <Bar id="e-glance" n={2} title="the 30-second version" className="pb-28">
        <div className="grid gap-5 md:grid-cols-3">
          {GLANCE.map((g, i) => (
            <div
              key={g.title}
              className="rounded-[20px] bg-white p-7 shadow-[0_2px_0_rgba(26,24,20,0.08)]"
              style={{ transform: `rotate(${[-1, 0.8, -0.6][i]}deg)` }}
            >
              <p className={`${mono} text-[12px] uppercase tracking-[0.1em]`} style={{ color: ACCENT }}>
                {g.title}
              </p>
              <ul className="mt-5 space-y-4">
                {g.items.map((it) => (
                  <li key={it.big}>
                    <span className={`${display} block text-[clamp(1.4rem,2vw,1.9rem)] leading-[1.05] font-bold tracking-[-0.03em]`}>
                      {it.big}
                    </span>
                    <span className="mt-1 block text-[15px] leading-snug" style={{ color: SOFT }}>
                      {it.small}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Bar>

      {/* bar 03: four things I've built */}
      <Bar id="e-built" n={3} title="four things I’ve built" className="pb-20">
        <div className="space-y-24 md:space-y-32">
          {FEATURED.map((f, i) => (
            <Feature key={f.id} f={f} flip={i % 2 === 1}>
              {f.id === 'project-beehave' && (
                <>
                  <div className="e-fly absolute -top-8 left-6 h-14 w-16" aria-hidden>
                    <Bee />
                  </div>
                  <span
                    className={`${mono} absolute -top-12 left-24 rounded-lg rounded-bl-none px-2.5 py-1 text-[11px] text-white`}
                    style={{ background: INK }}
                  >
                    back to work, please
                  </span>
                </>
              )}
            </Feature>
          ))}
        </div>
      </Bar>

      {/* bar 04: also */}
      <Bar id="e-also" n={4} title="also" className="pb-28">
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-3">
          {ALSO.map((a) => (
            <Link key={a.id} href={`/work#${a.id}`} className="group block border-t pt-4" style={{ borderColor: LINE }}>
              <span className={`${display} text-[24px] font-semibold tracking-[-0.02em]`}>
                {byId(a.id).name}
                <span className="ml-2 inline-block transition-transform group-hover:translate-x-1" style={{ color: ACCENT }}>
                  →
                </span>
              </span>
              <span className="mt-1 block text-[15px] leading-snug" style={{ color: SOFT }}>
                {a.line}
              </span>
            </Link>
          ))}
        </div>
        <Link href="/work" className={`${mono} relative mt-10 inline-block text-[13px] underline underline-offset-4`}>
          plus {PROJECTS.length - FEATURED.length - ALSO.length} more on the work page →
        </Link>
        <Hidden id="wheel" found={found.has('wheel')} onFind={onFind} className="-bottom-4 right-[12%] rotate-6" size={38} />
      </Bar>

      {/* bar 05: music */}
      <Bar id="e-music" n={5} title="music · have a go" className="pb-28">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className={`${display} text-[clamp(1.5rem,2.4vw,2.3rem)] leading-[1.15] font-medium tracking-[-0.02em]`}>
              {MUSIC_INTRO}
            </p>
            <div className="mt-10">
              <Keyboard />
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
              <Link href="/music" className="underline decoration-2 underline-offset-4" style={{ textDecorationColor: ACCENT }}>
                Listen to the releases
              </Link>
              <Link href="/music-technology" className="underline decoration-2 underline-offset-4" style={{ textDecorationColor: ACCENT }}>
                Music and technology portfolio
              </Link>
            </div>
          </div>
          <div className="relative md:col-span-5 md:col-start-8">
            <div className="relative aspect-[4/5] rotate-2 overflow-hidden rounded-[22px] shadow-[0_20px_50px_rgba(26,24,20,0.2)]">
              <Image src="/media/music/violin-portrait.jpg" alt="Alan Shen playing violin on stage" fill sizes="40vw" className="object-cover" />
            </div>
            <span
              className={`${mono} absolute -bottom-4 -left-4 -rotate-3 rounded-md bg-white px-3 py-1.5 text-[12px] shadow`}
            >
              soloist ×3, from ~200 students
            </span>
            <Hidden id="violin" found={found.has('violin')} onFind={onFind} className="-top-6 -right-4 rotate-12" size={48} />
          </div>
        </div>
      </Bar>

      {/* bar 06: off-screen */}
      <Bar id="e-offscreen" n={6} title="off-screen" className="pb-28">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { img: '/media/swim/team.jpg', title: 'Swimming', text: `${SWIM_MEDAL_TOTAL} medals for the school team. Three-time team MVP, one school record.`, find: 'goggles' as FindId },
            { img: '/media/vex/worlds-arena.jpeg', title: 'Robotics', text: 'VEX team 15520X. Excellence Award at Alpine Robo Games, then Worlds.', find: 'bee' as FindId },
            { img: null, title: 'Sanda', text: 'A Chinese martial art. The one hobby here with no screen at all.', find: null },
          ].map((c, i) => (
            <div key={c.title} className="relative">
              <div
                className="relative aspect-[4/3] overflow-hidden rounded-[22px]"
                style={{ background: c.img ? '#ddd' : ACCENT, transform: `rotate(${[-1.5, 1, -0.5][i]}deg)` }}
              >
                {c.img ? (
                  <Image src={c.img} alt={c.title} fill sizes="30vw" className="object-cover" />
                ) : (
                  <span className={`${display} absolute inset-0 grid place-items-center text-[7rem] leading-none font-bold text-white`}>
                    散打
                  </span>
                )}
              </div>
              <h3 className={`${display} mt-5 text-[26px] font-semibold tracking-[-0.02em]`}>{c.title}</h3>
              <p className="mt-1 text-[16px] leading-snug" style={{ color: SOFT }}>
                {c.text}
              </p>
              {c.find === 'goggles' && (
                <Hidden id="goggles" found={found.has('goggles')} onFind={onFind} className="-top-5 -left-3 -rotate-12" size={46} />
              )}
              {c.find === 'bee' && (
                <Hidden id="bee" found={found.has('bee')} onFind={onFind} className="right-4 bottom-24" size={40} />
              )}
            </div>
          ))}
        </div>
      </Bar>

      {/* bar 07: honours */}
      <Bar id="e-honours" n={7} title="honours" className="pb-28">
        <ul className="columns-1 gap-10 md:columns-2">
          {AWARDS.slice(0, 6).map((a) => (
            <li key={a.id} className="mb-0 grid break-inside-avoid grid-cols-[5rem_1fr] gap-4 border-b py-4" style={{ borderColor: LINE }}>
              <span className={`${mono} text-[12px]`} style={{ color: SOFT }}>
                {a.date ?? '—'}
              </span>
              <span className="text-[16px] leading-snug">{a.title}</span>
            </li>
          ))}
        </ul>
        <Link href="/path" className={`${mono} mt-8 inline-block text-[13px] underline underline-offset-4`}>
          the full record →
        </Link>
      </Bar>

      {/* bar 08: coda */}
      <Bar id="e-coda" n={8} className="pb-28">
        <a
          href={`mailto:${EMAIL}`}
          className="group relative block overflow-hidden rounded-[28px] p-8 text-white md:p-14"
          style={{ background: ACCENT }}
        >
          <span className={`${mono} text-[13px] text-white/80`}>
            {all ? 'encore unlocked · you found all five' : 'fine. that’s the end of the piece'}
          </span>
          <span
            className={`${display} mt-4 block text-[clamp(3rem,10vw,9rem)] leading-[0.9] font-bold tracking-[-0.05em]`}
          >
            {all ? 'Encore!' : 'Say hello.'}
          </span>
          <span className="mt-6 block text-[clamp(1.1rem,2vw,1.6rem)] underline decoration-white/40 underline-offset-4 group-hover:decoration-white">
            {EMAIL}
          </span>
          <div className="e-fly absolute right-10 bottom-8 hidden h-20 w-24 md:block" aria-hidden>
            <Bee />
          </div>
        </a>
      </Bar>

      <Metronome bar={bar} />

      {/* found counter */}
      <div
        className={`${mono} fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full border bg-white/85 px-4 py-2 text-[12px] backdrop-blur`}
        style={{ borderColor: LINE }}
      >
        <span>found {found.size}/{FIND_IDS.length}</span>
        <span className="flex gap-1" aria-hidden>
          {FIND_IDS.map((id) => (
            <span key={id} className="block h-2 w-2 rounded-full" style={{ background: found.has(id) ? ACCENT : LINE }} />
          ))}
        </span>
      </div>

      {/* toast */}
      <div
        role="status"
        className="fixed bottom-20 left-1/2 z-50 w-[min(92vw,30rem)] transition-all duration-300"
        style={{ opacity: toast ? 1 : 0, transform: `translate(-50%, ${toast ? 0 : 12}px)`, pointerEvents: 'none' }}
      >
        {toast && (
          <div className="flex items-center gap-4 rounded-2xl px-5 py-4 text-white shadow-2xl" style={{ background: INK }}>
            <span className="h-10 w-10 shrink-0 rounded-lg bg-white p-1">
              <FindIcon id={toast} />
            </span>
            <span>
              <span className={`${mono} block text-[11px] text-white/60`}>
                found {FINDS[toast].name} · {found.size}/{FIND_IDS.length}
              </span>
              <span className="block text-[15px] leading-snug">{FINDS[toast].line}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
