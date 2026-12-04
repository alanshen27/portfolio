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

const SET = [
  'project2',
  'project1',
  'project-beehave',
  'project-duet',
  'project-notate',
  'project-warmly',
  'project-foundry',
  'project-nomad',
  'project-shelfshot',
  'project-gearcheck',
  'project3',
  'project4',
  'project-shell',
]
const HEADLINERS = new Set(['project2', 'project1', 'project-beehave', 'project-duet'])

const ONE_LINE: Record<string, string> = {
  project1: 'A learning-management system in teacher testing in Romania.',
  project2: 'A study app with about 8,000 users in 27 countries.',
  'project-beehave': 'A macOS focus companion that tells you off out loud.',
  'project-duet': 'A practice teacher for the days between music lessons.',
  'project-notate': 'A 44.3M-parameter model that co-writes music with you.',
  'project-foundry': 'An AI engineering workspace, built at Penn ESAP.',
  'project-nomad': 'A campus planner, 3rd place at HackMIT China.',
  project3: 'Messages that keep the tone of your voice.',
  project4: 'Study groups with a shared chat and an AI assistant.',
  'project-warmly': 'Surprise group cards with one invite link.',
  'project-shelfshot': 'Phone photos turned into consistent listing images.',
  'project-gearcheck': 'Equipment checkout and return with a QR code.',
  'project-shell': 'Driver-control software for an eco-marathon car.',
}

const PEEK: Record<string, string> = {
  project1: '/media/projects/studious/home.jpg',
  project2: '/media/projects/scribe/redesign-home.jpg',
  'project-beehave': '/media/projects/beehave/home.jpg',
  'project-duet': '/media/projects/duet/waits.jpg',
  'project-foundry': '/media/projects/foundry/cad.jpg',
  'project-nomad': '/media/projects/nomad/calendar.jpg',
  project3: '/media/projects/synapse/chat.jpg',
  project4: '/media/projects/hive/explore.jpg',
  'project-warmly': '/media/projects/warmly/landing.jpg',
  'project-shelfshot': '/media/projects/shelfshot/landing.jpg',
  'project-gearcheck': '/media/projects/gearcheck/dashboard.jpg',
}

const BARS = [
  { id: 'e-intro', label: 'intro' },
  { id: 'e-setlist', label: 'setlist' },
  { id: 'e-headliners', label: 'headliners' },
  { id: 'e-notes', label: 'liner notes' },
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

function Bee({ className = 'h-full w-full' }: { className?: string }) {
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

function Eyes() {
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

/* ---------------- setlist with cursor preview ---------------- */

function Setlist({ found, onFind }: { found: Set<FindId>; onFind: (id: FindId) => void }) {
  const [hover, setHover] = useState<string | null>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const src = hover ? PEEK[hover] : undefined
  return (
    <div className="relative" onPointerMove={(e) => setPos({ x: e.clientX, y: e.clientY })}>
      <ol>
        {SET.map((id, i) => {
          const p = byId(id)
          const head = HEADLINERS.has(id)
          return (
            <li key={id}>
              <Link
                href={`/work#${id}`}
                onPointerEnter={() => setHover(id)}
                onPointerLeave={() => setHover(null)}
                className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 border-b py-4 md:grid-cols-[3.5rem_minmax(0,16rem)_1fr_10rem] md:py-5"
                style={{ borderColor: LINE }}
              >
                <span className={`${mono} text-[13px]`} style={{ color: SOFT }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className={`${display} text-[clamp(1.6rem,3vw,2.5rem)] leading-none font-semibold tracking-[-0.03em] transition-transform duration-300 group-hover:translate-x-2`}
                >
                  {p.name}
                  {head && (
                    <span
                      className={`${mono} ml-3 inline-block -translate-y-1 rounded-full px-2 py-0.5 align-middle text-[10px] font-normal tracking-normal text-white uppercase`}
                      style={{ background: ACCENT }}
                    >
                      headliner
                    </span>
                  )}
                </span>
                <span className="col-start-2 mt-2 text-[16px] leading-snug md:col-start-auto md:mt-0" style={{ color: SOFT }}>
                  {ONE_LINE[id]}
                </span>
                <span className={`${mono} col-start-2 mt-1 text-[12px] md:col-start-auto md:mt-0 md:text-right`} style={{ color: SOFT }}>
                  {p.timeframe ?? ''}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
      <Hidden id="wheel" found={found.has('wheel')} onFind={onFind} className="-bottom-12 right-[18%] rotate-6" size={38} />
      <div
        aria-hidden
        className="pointer-events-none fixed z-30 hidden w-[340px] overflow-hidden rounded-xl shadow-2xl transition-[opacity,transform] duration-200 md:block"
        style={{
          left: pos.x + 24,
          top: pos.y - 110,
          opacity: src ? 1 : 0,
          transform: `rotate(${src ? -3 : 0}deg) scale(${src ? 1 : 0.9})`,
        }}
      >
        {src && (
          <Image src={src} alt="" width={680} height={425} className="block h-[212px] w-full object-cover object-left-top" />
        )}
      </div>
    </div>
  )
}

/* ---------------- headliner cards ---------------- */

function Headliner({
  p,
  img,
  note,
  wide = false,
  children,
}: {
  p: Project
  img: string
  note: string
  wide?: boolean
  children?: ReactNode
}) {
  return (
    <Link
      href={`/work#${p.id}`}
      className={`group relative block ${wide ? 'md:col-span-2' : ''}`}
    >
      <div className={`relative overflow-hidden rounded-[22px] px-[5%] pt-[5%] ${wide ? 'aspect-[16/8]' : 'aspect-[4/3]'}`} style={{ background: '#E9E3D6' }}>
        <div className="relative h-full w-full overflow-hidden rounded-t-[10px] shadow-[0_10px_40px_rgba(26,24,20,0.18)] transition-transform duration-500 group-hover:-translate-y-2">
          <Image src={img} alt={`${p.name} screenshot`} fill sizes={wide ? '90vw' : '45vw'} className="object-cover object-left-top" />
        </div>
        <span
          className={`${mono} absolute top-4 right-4 rotate-3 rounded-md bg-white px-2.5 py-1 text-[11px] shadow-sm`}
        >
          {note}
        </span>
      </div>
      {children}
      <div className="mt-4 flex items-baseline justify-between gap-6">
        <span className={`${display} text-[clamp(1.6rem,2.6vw,2.4rem)] font-semibold tracking-[-0.03em]`}>
          {p.name}
          <span className="ml-2 inline-block transition-transform group-hover:translate-x-1" style={{ color: ACCENT }}>
            →
          </span>
        </span>
        <span className="text-right text-[15px]" style={{ color: SOFT }}>
          {p.outcome ?? ''}
        </span>
      </div>
      <p className="mt-1 max-w-[52ch] text-[16px] leading-snug" style={{ color: SOFT }}>
        {ONE_LINE[p.id]}
      </p>
    </Link>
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

function Keyboard() {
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

      {/* bar 02: setlist */}
      <Bar id="e-setlist" n={2} title="setlist · everything I've built" className="pb-28">
        <Setlist found={found} onFind={onFind} />
      </Bar>

      {/* bar 03: headliners */}
      <Bar id="e-headliners" n={3} title="headliners" className="pb-28">
        <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          <Headliner p={byId('project2')} img="/media/projects/scribe/redesign-home.jpg" note="~8,000 users · 27 countries" wide />
          <Headliner p={byId('project-beehave')} img="/media/projects/beehave/home.jpg" note="menu bar app">
            <div className="e-fly absolute -top-8 left-6 h-14 w-16" aria-hidden>
              <Bee />
            </div>
            <span
              className={`${mono} absolute -top-12 left-24 rounded-lg rounded-bl-none px-2.5 py-1 text-[11px] text-white`}
              style={{ background: INK }}
            >
              back to work, please
            </span>
          </Headliner>
          <Headliner p={byId('project-duet')} img="/media/projects/duet/waits.jpg" note="waits for the phrase to end" />
          <Headliner p={byId('project1')} img="/media/projects/studious/home.jpg" note="in teacher testing" wide />
        </div>
      </Bar>

      {/* bar 04: liner notes */}
      <Bar id="e-notes" n={4} title="liner notes" className="pb-28">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
          {HIGHLIGHTS.map((h, i) => (
            <Link
              key={h.label}
              href={h.href}
              className="block rounded-[14px] bg-white p-5 shadow-[0_2px_0_rgba(26,24,20,0.08)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0"
              style={{ transform: `rotate(${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg)` }}
            >
              <span
                className={`${display} block leading-none font-bold tracking-[-0.03em] ${h.compact ? 'text-[1.35rem]' : 'text-[clamp(1.7rem,2.4vw,2.3rem)]'}`}
              >
                {h.value}
              </span>
              <span className="mt-3 block text-[15px] font-medium">{h.label}</span>
              <span className="mt-1 block text-[13px] leading-snug" style={{ color: SOFT }}>
                {h.detail}
              </span>
            </Link>
          ))}
        </div>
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
          {AWARDS.map((a) => (
            <li key={a.id} className="mb-0 grid break-inside-avoid grid-cols-[5rem_1fr] gap-4 border-b py-4" style={{ borderColor: LINE }}>
              <span className={`${mono} text-[12px]`} style={{ color: SOFT }}>
                {a.date ?? '—'}
              </span>
              <span className="text-[16px] leading-snug">{a.title}</span>
            </li>
          ))}
        </ul>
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
