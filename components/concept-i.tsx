'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AWARDS, EMAIL, HOME_INTRO, MUSIC_INTRO, PROJECTS, SITE_NAV, SWIM_MEDAL_TOTAL } from '@/app/data'

/**
 * Preview-only concept I: quiet aura. Near-black, one grotesk with a serif italic accent, almost no colour.
 * The loud part is the hero: three cut-outs of Alan orbit slowly in 3D in
 * front of his name, and the whole stage leans toward the cursor.
 */

const BG = '#0B0B0C'
const FG = '#ECE9E2'
const DIM = '#8A877F'
const LINE = '#ffffff1a'
const serif = 'font-[family-name:var(--font-geist)] font-medium'
const accent = 'font-[family-name:var(--font-iserif)] font-normal italic tracking-[-0.01em]'
const mono = 'font-[family-name:var(--font-geist)]'

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

const FIGURES = [
  { src: '/media/cutouts/violinist.png', w: 592, h: 530, label: 'violinist', note: 'Grade 8 violin and piano · orchestra soloist, three times', height: '58vh' },
  { src: '/media/cutouts/win.png', w: 642, h: 976, label: 'builder', note: '1st place overall, HackHarvard China 2025, with Scribe', height: '72vh' },
  { src: '/media/cutouts/soloist.png', w: 1400, h: 1372, label: 'soloist', note: 'selected from approximately 200 students', height: '60vh' },
]

/* ---------------- the orbit ---------------- */

function Orbit({ onFront }: { onFront: (i: number) => void }) {
  const items = useRef<(HTMLDivElement | null)[]>([])
  const stage = useRef<HTMLDivElement>(null)
  const state = useRef({ angle: 0, speed: 0.22, front: -1, tiltX: 0, tiltY: 0, tx: 0, ty: 0 })

  useEffect(() => {
    const s = state.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    const n = FIGURES.length
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      s.angle += (reduce ? 0 : s.speed) * dt
      s.tiltX += (s.tx - s.tiltX) * 0.06
      s.tiltY += (s.ty - s.tiltY) * 0.06
      const w = stage.current?.clientWidth ?? 1200
      const R = Math.min(w * 0.3, 430)
      let best = 0
      let bestZ = -2
      for (let i = 0; i < n; i++) {
        const el = items.current[i]
        if (!el) continue
        const th = s.angle + (i * Math.PI * 2) / n
        const x = Math.sin(th) * R
        const z = Math.cos(th) // -1 back … 1 front
        if (z > bestZ) {
          bestZ = z
          best = i
        }
        const depth = (z + 1) / 2
        const scale = 0.55 + depth * 0.45
        el.style.transform = `translate(-50%, 0) translate3d(${x}px, 0, ${z * R}px) rotateY(${Math.sin(th) * -24}deg) scale(${scale})`
        el.style.zIndex = String(Math.round(depth * 100))
        el.style.opacity = String(0.18 + depth * 0.82)
        el.style.filter = `blur(${(1 - depth) * 5}px) brightness(${0.45 + depth * 0.55}) saturate(${0.5 + depth * 0.5})`
      }
      if (stage.current) stage.current.style.transform = `rotateX(${s.tiltY * -4}deg) rotateY(${s.tiltX * 6}deg)`
      if (best !== s.front) {
        s.front = best
        onFront(best)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const move = (e: PointerEvent) => {
      s.tx = e.clientX / window.innerWidth - 0.5
      s.ty = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
    }
  }, [onFront])

  return (
    <div
      className="pointer-events-none absolute inset-0 select-none"
      style={{ perspective: '1400px' }}
    >
      <div ref={stage} className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
        {FIGURES.map((f, i) => (
          <div
            key={f.src}
            ref={(el) => {
              items.current[i] = el
            }}
            className="absolute bottom-0 left-1/2 will-change-transform"
            style={{ height: f.height, aspectRatio: `${f.w} / ${f.h}`, transformOrigin: '50% 100%' }}
          >
            <Image src={f.src} alt={`Alan Shen, ${f.label}`} fill priority sizes="60vh" className="pointer-events-none object-contain object-bottom" draggable={false} />
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- small pieces ---------------- */

function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`${mono} text-[11px] uppercase tracking-[0.08em] ${className}`} style={{ color: DIM }}>
      {children}
    </p>
  )
}

const WORK = [
  {
    id: 'project2',
    tint: '#6C4CF0',
    img: '/media/projects/scribe/redesign-home.jpg',
    line: 'A study app that turns your notes into guided practice. I started it with friends and lead development.',
    facts: ['~8,000 users', '27 countries', '1st, HackHarvard China ’25'],
  },
  {
    id: 'project1',
    tint: '#2F6BFF',
    img: '/media/projects/studious/redesign-marking.jpg',
    line: 'A learning-management system for teachers. I started it in 2023 and lead development with seven students.',
    facts: ['in teacher testing, Romania', '3 school demos', '4 pilots planned, Nepal'],
  },
  {
    id: 'project-beehave',
    tint: '#E9B930',
    img: '/media/projects/beehave/home.jpg',
    line: 'A macOS focus companion. A cartoon bee notices when you drift and tells you off out loud.',
    facts: ['macOS menu bar app', 'camera frames never stored', 'beehave.study'],
  },
  {
    id: 'project-duet',
    tint: '#FF6B4A',
    img: '/media/projects/duet/waits.jpg',
    line: 'A practice companion for violin and piano. It waits for the phrase to finish, then gives one piece of feedback.',
    facts: ['iOS app and coach server', 'one note for the teacher', 'goduet.app'],
  },
]
const REST = PROJECTS.filter((p) => !WORK.some((w) => w.id === p.id))

const NUMBERS = [
  ['~8,000', 'people using Scribe'],
  ['27', 'countries'],
  ['1st', 'HackHarvard China ’25'],
  ['Gold', 'USACO division'],
  [`${SWIM_MEDAL_TOTAL}`, 'swimming medals'],
]

const PHOTOS = [
  ['/media/loops/freestyle.jpg', 'race day'],
  ['/media/vex/worlds-team.jpeg', 'VEX Worlds, team 15520X'],
  ['/media/swim/lake-medals.webp', 'swim team'],
  ['/media/service/romania-housing.png', 'building homes near Oradea'],
]

/* ---------------- page ---------------- */

export function ConceptI() {
  const [front, setFront] = useState(0)
  return (
    <div className="relative overflow-x-clip" style={{ background: BG, color: FG }}>
      <style>{`
        @keyframes i-breathe { 0%,100% { opacity: .55; transform: translate(-50%,-50%) scale(1) } 50% { opacity: .8; transform: translate(-50%,-50%) scale(1.08) } }
        .i-halo { animation: i-breathe 9s ease-in-out infinite }
        @keyframes i-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
        .i-in { animation: i-in .5s ease both }
        @media (prefers-reduced-motion: reduce) { .i-halo, .i-in { animation: none } }
      `}</style>

      {/* nav */}
      <nav aria-label="Primary" className={`${mono} relative z-30 flex flex-wrap items-center justify-between gap-4 px-6 py-6 text-[11px] uppercase tracking-[0.08em] md:px-12`}>
        <Link href="/">Alan Shen</Link>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2" style={{ color: DIM }}>
          {SITE_NAV.filter((n) => n.href !== '/').map((n) => (
            <Link key={n.href} href={n.href} className="transition-colors hover:text-white">
              {n.label}
            </Link>
          ))}
          <a href={`mailto:${EMAIL}`} className="transition-colors hover:text-white">
            contact
          </a>
        </div>
      </nav>

      {/* ============ hero ============ */}
      <header className="relative h-[calc(100svh-72px)] min-h-[620px] overflow-hidden">
        {/* halo */}
        <div
          aria-hidden
          className="i-halo pointer-events-none absolute top-[58%] left-1/2 h-[70vh] w-[70vh] rounded-full blur-[90px]"
          style={{ background: 'radial-gradient(circle, #F5E9D4 0%, #8F7FB8 38%, transparent 68%)', opacity: 0.6 }}
        />
        {/* the name sits behind him */}
        <h1
          className={`${serif} pointer-events-none absolute inset-x-0 top-[6%] text-center text-[clamp(4rem,15.5vw,17rem)] leading-[0.85] tracking-[-0.055em]`}
        >
          Alan <span className={accent}>Shen</span>
        </h1>

        <Orbit onFront={setFront} />

        {/* floor fade */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[22%]" style={{ background: `linear-gradient(transparent, ${BG})` }} />

        <div className="pointer-events-none absolute inset-x-6 bottom-6 z-30 flex items-end justify-between gap-6 md:inset-x-12 md:bottom-8">
          <div key={front} className="i-in max-w-[26ch]">
            <Label>
              0{front + 1} / 03 · {FIGURES[front].label}
            </Label>
            <p className="mt-2 text-[14px] leading-snug" style={{ color: '#CFCBC2' }}>
              {FIGURES[front].note}
            </p>
          </div>
          <Label className="hidden text-right md:block">scroll ↓</Label>
        </div>
      </header>

      {/* ============ intro ============ */}
      <section className="mx-auto max-w-[78rem] px-6 py-24 md:px-12 md:py-36">
        <Label>Rolle, Switzerland · IB Diploma, Institut Le Rosey</Label>
        <p className={`${serif} mt-8 text-[clamp(1.7rem,3.3vw,3.2rem)] leading-[1.12] tracking-[-0.035em]`}>{HOME_INTRO}</p>
        <dl className="mt-20 grid grid-cols-2 gap-y-10 border-t pt-10 sm:grid-cols-3 lg:grid-cols-5" style={{ borderColor: LINE }}>
          {NUMBERS.map(([big, small]) => (
            <div key={small}>
              <dt className={`${serif} text-[clamp(2rem,3.2vw,3rem)] leading-none tracking-[-0.04em]`}>{big}</dt>
              <dd className={`${mono} mt-3 text-[11px] uppercase tracking-[0.08em]`} style={{ color: DIM }}>
                {small}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ============ work ============ */}
      <section className="mx-auto max-w-[92rem] px-6 md:px-12">
        <div className="flex items-baseline justify-between border-t pt-6" style={{ borderColor: LINE }}>
          <Label>Selected work</Label>
          <Label>04</Label>
        </div>
        {WORK.map((w, i) => {
          const p = byId(w.id)
          return (
            <article key={w.id} className="grid items-center gap-10 py-20 md:grid-cols-12 md:py-32">
              <div className={`md:col-span-5 ${i % 2 ? 'md:order-2 md:col-start-8' : ''}`}>
                <Label>
                  0{i + 1} · {p.timeframe}
                </Label>
                <h2 className={`${serif} mt-4 text-[clamp(3.2rem,6.4vw,6rem)] leading-[0.95] tracking-[-0.05em]`}>
                  {i % 2 ? <span className={accent}>{p.name}</span> : p.name}
                </h2>
                <p className="mt-6 max-w-[40ch] text-[17px] leading-relaxed" style={{ color: '#CFCBC2' }}>
                  {w.line}
                </p>
                <ul className={`${mono} mt-8 space-y-2 text-[11px] uppercase tracking-[0.08em]`} style={{ color: DIM }}>
                  {w.facts.map((f) => (
                    <li key={f} className="flex gap-3">
                      <span style={{ color: w.tint }}>—</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className={`${mono} mt-8 flex flex-wrap gap-6 text-[11px] uppercase tracking-[0.08em]`}>
                  <Link href={`/work#${p.id}`} className="border-b pb-1 transition-colors hover:border-white" style={{ borderColor: LINE }}>
                    Read more
                  </Link>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="border-b pb-1 transition-colors hover:border-white" style={{ borderColor: LINE, color: DIM }}>
                      Visit ↗
                    </a>
                  )}
                </div>
              </div>
              <Link href={`/work#${p.id}`} className={`group relative block md:col-span-7 ${i % 2 ? 'md:order-1' : ''}`}>
                <div aria-hidden className="absolute inset-[8%] rounded-full opacity-35 blur-[90px] transition-opacity duration-700 group-hover:opacity-60" style={{ background: w.tint }} />
                <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] border transition-transform duration-700 group-hover:-translate-y-2" style={{ borderColor: '#ffffff26' }}>
                  <Image src={w.img} alt={`${p.name} screenshot`} fill sizes="58vw" className="object-cover object-left-top" />
                </div>
              </Link>
            </article>
          )
        })}
      </section>

      {/* ============ also ============ */}
      <section className="mx-auto max-w-[92rem] px-6 pb-24 md:px-12 md:pb-36">
        <div className="flex items-baseline justify-between border-t pt-6" style={{ borderColor: LINE }}>
          <Label>Also built</Label>
          <Label>{String(REST.length).padStart(2, '0')}</Label>
        </div>
        <ul className="mt-6">
          {REST.map((p) => (
            <li key={p.id}>
              <Link
                href={`/work#${p.id}`}
                className="group grid items-baseline gap-x-6 gap-y-1 border-b py-5 md:grid-cols-[18rem_1fr_auto]"
                style={{ borderColor: LINE }}
              >
                <span className={`${serif} text-[clamp(1.4rem,2.1vw,1.9rem)] leading-none tracking-[-0.035em] transition-transform duration-300 group-hover:translate-x-2 `}>
                  {p.name}
                </span>
                <span className="text-[15px]" style={{ color: DIM }}>
                  {p.outcome ?? p.description}
                </span>
                <span className={`${mono} text-[11px] uppercase tracking-[0.08em]`} style={{ color: DIM }}>
                  {p.timeframe ?? ''}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ============ music ============ */}
      <section className="relative overflow-hidden border-t" style={{ borderColor: LINE }}>
        <div className="mx-auto grid max-w-[92rem] items-end gap-6 px-6 pt-24 md:grid-cols-12 md:px-12 md:pt-32">
          <div className="pb-20 md:col-span-6 md:pb-32">
            <Label>Music</Label>
            <h2 className={`${serif} mt-6 text-[clamp(2.8rem,5.6vw,5.6rem)] leading-[0.98] tracking-[-0.05em]`}>
              Soloist, <span className={accent}>three times.</span>
            </h2>
            <p className="mt-8 max-w-[44ch] text-[17px] leading-relaxed" style={{ color: '#CFCBC2' }}>
              {MUSIC_INTRO}
            </p>
            <div className={`${mono} mt-8 flex flex-wrap gap-6 text-[11px] uppercase tracking-[0.08em]`}>
              <Link href="/music" className="border-b pb-1 transition-colors hover:border-white" style={{ borderColor: LINE }}>
                The releases
              </Link>
              <Link href="/music-technology" className="border-b pb-1 transition-colors hover:border-white" style={{ borderColor: LINE }}>
                Music and technology
              </Link>
            </div>
          </div>
          <div className="relative md:col-span-6">
            <div aria-hidden className="absolute top-1/2 left-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-[90px]" style={{ background: 'radial-gradient(circle, #F5E9D4, #B8783F 45%, transparent 70%)' }} />
            <div className="relative ml-auto aspect-[1400/1372] w-full max-w-[640px]">
              <Image src="/media/cutouts/soloist.png" alt="Alan Shen performing violin as a soloist" fill sizes="50vw" className="object-contain object-bottom" />
            </div>
          </div>
        </div>
      </section>

      {/* ============ off screen ============ */}
      <section className="mx-auto max-w-[92rem] border-t px-6 py-24 md:px-12 md:py-36" style={{ borderColor: LINE }}>
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Label>Off screen</Label>
            <h2 className={`${serif} mt-6 text-[clamp(2.2rem,3.8vw,3.6rem)] leading-[1] tracking-[-0.045em]`}>
              Pools, robots, <span className={accent}>and Sanda.</span>
            </h2>
            <p className="mt-6 max-w-[34ch] text-[16px] leading-relaxed" style={{ color: DIM }}>
              {SWIM_MEDAL_TOTAL} swimming medals and three-time team MVP. VEX team 15520X at the World Championship. I also practise
              Sanda, a Chinese martial art.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:col-span-8">
            {PHOTOS.map(([src, cap], i) => (
              <figure key={src} className={i % 2 ? 'md:mt-12' : ''}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[10px]">
                  <Image src={src} alt={cap} fill sizes="35vw" className="object-cover opacity-90 transition duration-700 hover:scale-[1.04] hover:opacity-100" />
                </div>
                <figcaption className={`${mono} mt-3 text-[11px] uppercase tracking-[0.08em]`} style={{ color: DIM }}>
                  {cap}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ============ record ============ */}
      <section className="mx-auto grid max-w-[92rem] gap-10 border-t px-6 py-24 md:grid-cols-12 md:px-12 md:py-36" style={{ borderColor: LINE }}>
        <div className="md:col-span-4">
          <Label>Record</Label>
          <Link href="/path" className={`${mono} mt-6 inline-block border-b pb-1 text-[11px] uppercase tracking-[0.08em] transition-colors hover:border-white`} style={{ borderColor: LINE }}>
            Everything, in order
          </Link>
        </div>
        <ol className="md:col-span-8">
          {AWARDS.map((a) => (
            <li key={a.id} className="grid grid-cols-[1fr_auto] items-baseline gap-6 border-b py-5 first:border-t" style={{ borderColor: LINE }}>
              <span className={`${serif} text-[clamp(1.05rem,1.4vw,1.3rem)] leading-snug tracking-[-0.02em]`}>{a.title}</span>
              <span className={`${mono} text-[11px] uppercase tracking-[0.08em]`} style={{ color: DIM }}>
                {a.date ?? ''}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* ============ contact ============ */}
      <a href={`mailto:${EMAIL}`} className="group relative block overflow-hidden border-t px-6 py-28 text-center md:py-44" style={{ borderColor: LINE }}>
        <div aria-hidden className="i-halo pointer-events-none absolute top-1/2 left-1/2 h-[60vh] w-[60vh] rounded-full blur-[100px]" style={{ background: 'radial-gradient(circle, #F5E9D4 0%, #8F7FB8 40%, transparent 68%)', opacity: 0.4 }} />
        <span className={`${serif} relative block text-[clamp(3.6rem,12vw,12rem)] leading-[0.9] tracking-[-0.055em]`}>
          Say <span className={accent}>hello.</span>
        </span>
        <span className={`${mono} relative mt-10 inline-block border-b pb-1 text-[12px] tracking-[0.14em] transition-colors group-hover:border-white`} style={{ borderColor: LINE }}>
          {EMAIL}
        </span>
      </a>
    </div>
  )
}
