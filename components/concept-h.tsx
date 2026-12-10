'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import {
  AWARDS,
  EMAIL,
  HOME_INTRO,
  MUSIC_INTRO,
  PROJECTS,
  SITE_NAV,
  SWIM_MEDAL_TOTAL,
} from '@/app/data'

/**
 * Preview-only concept H: "aura". Black stage, huge condensed type, a glowing
 * orb that drifts after the cursor, and each project lit in its own colour.
 * Photos are shown as they are.
 */

const BG = '#09090A'
const FG = '#F2EFE8'
const DIM = '#8C8A84'
const LINE = '#ffffff1f'
const HOT = '#FF3B1F'
const anton = 'font-[family-name:var(--font-anton)]'
const mono = 'font-[family-name:var(--font-jetbrains)]'

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

const ROUNDS = [
  {
    id: 'project2',
    glow: '#6C4CF0',
    img: '/media/projects/scribe/redesign-home.jpg',
    line: 'A study app that turns your notes into guided practice. I started it with friends and lead development.',
    stats: [
      ['~8,000', 'users'],
      ['27', 'countries'],
      ['1st', 'HackHarvard China ’25'],
    ],
  },
  {
    id: 'project1',
    glow: '#2F6BFF',
    img: '/media/projects/studious/redesign-marking.jpg',
    line: 'A learning-management system for teachers. I started it in 2023 and lead development with seven students.',
    stats: [
      ['1', 'school testing it, in Romania'],
      ['3', 'school demos'],
      ['4', 'pilots planned in Nepal'],
    ],
  },
  {
    id: 'project-beehave',
    glow: '#FFD23F',
    img: '/media/projects/beehave/home.jpg',
    line: 'A macOS focus companion. A cartoon bee notices when you drift and tells you off out loud.',
    stats: [
      ['macOS', 'menu bar app'],
      ['0', 'camera frames stored or uploaded'],
      ['live', 'beehave.study'],
    ],
  },
  {
    id: 'project-duet',
    glow: '#FF6B4A',
    img: '/media/projects/duet/waits.jpg',
    line: 'A practice companion for violin and piano. It waits for the phrase to finish, then gives one piece of feedback.',
    stats: [
      ['iOS', 'app and coach server'],
      ['1', 'piece of feedback at a time'],
      ['live', 'goduet.app'],
    ],
  },
]

const TAPE = [
  '~8,000 Scribe users',
  '27 countries',
  '1st · HackHarvard China',
  'USACO Gold',
  'VEX Worlds',
  'Grade 8 violin + piano',
  `${SWIM_MEDAL_TOTAL} swimming medals`,
  '3rd · HackMIT China',
]

const REST = PROJECTS.filter((p) => !ROUNDS.some((r) => r.id === p.id))

const PHOTOS = [
  ['/media/hackathons/hackharvard-win.jpg', 'HackHarvard China, 1st place'],
  ['/media/loops/freestyle.jpg', 'race day'],
  ['/media/vex/worlds-team.jpeg', 'VEX Worlds, team 15520X'],
  ['/media/music/violin-stage.png', 'soloist'],
  ['/media/swim/lake-medals.webp', 'swim team'],
  ['/media/tech/pair-coding.jpg', 'pair coding'],
  ['/media/service/romania-housing.png', 'building homes near Oradea'],
  ['/media/music/orchestra-ensemble.jpg', 'orchestra'],
]

/** left %, top px, width %, aspect ratio for the photo wall */
const WALL: [number, number, number, string][] = [
  [-2, 0, 40, '4/3'],
  [29, 60, 42, '16/10'],
  [62, 0, 40, '4/3'],
  [6, 350, 38, '4/3'],
  [36, 400, 42, '4/3'],
  [70, 340, 28, '4/5'],
  [0, 740, 44, '16/9'],
  [44, 760, 52, '3/2'],
]

function Label({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`${mono} text-[11px] uppercase tracking-[0.18em] ${className}`} style={{ color: DIM }}>
      {children}
    </p>
  )
}

export function ConceptH() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      root.current?.style.setProperty('--mx', `${e.clientX}px`)
      root.current?.style.setProperty('--my', `${e.clientY}px`)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return (
    <div ref={root} className="relative overflow-x-clip" style={{ background: BG, color: FG }}>
      <style>{`
        @keyframes h-tick { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .h-tick { animation: h-tick 40s linear infinite }
        @keyframes h-breathe { 0%,100% { transform: scale(1); opacity: .85 } 50% { transform: scale(1.12); opacity: 1 } }
        .h-breathe { animation: h-breathe 7s ease-in-out infinite }
        .h-orb { left: var(--mx, 70vw); top: var(--my, 30vh); transition: left 1.2s cubic-bezier(.2,.8,.2,1), top 1.2s cubic-bezier(.2,.8,.2,1) }
        .h-melt { -webkit-mask-image: radial-gradient(ellipse closest-side at 50% 50%, #000 52%, transparent 100%); mask-image: radial-gradient(ellipse closest-side at 50% 50%, #000 52%, transparent 100%) }
        .h-melt-tall { -webkit-mask-image: radial-gradient(ellipse closest-side at 50% 50%, #000 48%, transparent 98%); mask-image: radial-gradient(ellipse closest-side at 50% 50%, #000 48%, transparent 98%) }
        .h-outline { -webkit-text-stroke: 1.5px ${FG}; color: transparent }
        @media (prefers-reduced-motion: reduce) { .h-tick, .h-breathe { animation: none } }
      `}</style>

      {/* the aura: follows the cursor, slowly */}
      <div
        aria-hidden
        className="h-orb pointer-events-none fixed z-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-[110px]"
        style={{ background: `radial-gradient(circle, ${HOT} 0%, #B4239A 45%, transparent 70%)` }}
      />
      {/* grain */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10">
        {/* nav */}
        <nav aria-label="Primary" className={`${mono} flex flex-wrap items-center justify-between gap-4 px-6 py-6 text-[12px] uppercase tracking-[0.14em] md:px-12`}>
          <Link href="/">Alan Shen</Link>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {SITE_NAV.filter((n) => n.href !== '/').map((n) => (
              <Link key={n.href} href={n.href} className="opacity-70 hover:opacity-100">
                {n.label}
              </Link>
            ))}
            <a href={`mailto:${EMAIL}`} className="rounded-full px-3 py-1 text-black" style={{ background: FG }}>
              contact
            </a>
          </div>
        </nav>

        {/* ============ hero ============ */}
        <header className="relative px-6 pt-4 pb-16 md:px-12 md:pb-24">
          <div className="flex items-start justify-between">
            <Label>Rolle, Switzerland</Label>
            <Label className="hidden md:block">student · developer · violinist</Label>
            <Label>portfolio ’26</Label>
          </div>
          <div className="relative mt-6">
            <h1 className={`${anton} text-center text-[clamp(6rem,27vw,30rem)] leading-[0.82] uppercase`}>
              <span className="block">Alan</span>
              <span className="h-outline block">Shen</span>
            </h1>
            {/* the portrait melts into the stage, between the letters */}
            <div className="pointer-events-none absolute top-1/2 left-1/2 w-[58vw] max-w-[760px] min-w-[260px] -translate-x-1/2 -translate-y-[46%]">
              <div className="h-breathe absolute inset-[18%] rounded-full blur-[90px]" style={{ background: HOT, opacity: 0.45 }} aria-hidden />
              <div className="h-melt-tall relative aspect-[4/5]">
                <Image src="/media/music/violin-portrait.jpg" alt="Alan Shen playing violin on stage" fill priority sizes="58vw" className="object-cover" />
              </div>
            </div>
          </div>
          <div className="relative z-10 mt-10 grid gap-8 md:grid-cols-12">
            <p className="text-[clamp(1.2rem,1.9vw,1.7rem)] leading-snug md:col-span-6">{HOME_INTRO}</p>
            <div className="flex items-end md:col-span-4 md:col-start-9 md:justify-end">
              <Label>scroll ↓ four rounds, then the rest</Label>
            </div>
          </div>
        </header>

        {/* ============ tape ============ */}
        <div className="overflow-hidden border-y py-4" style={{ borderColor: LINE }}>
          <div className={`${anton} h-tick flex w-max gap-10 text-[clamp(1.6rem,3vw,2.6rem)] uppercase`}>
            {[...TAPE, ...TAPE].map((t, i) => (
              <span key={i} className="flex shrink-0 items-center gap-10 whitespace-nowrap">
                {t}
                <span style={{ color: HOT }}>✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ============ rounds ============ */}
        <section>
          {ROUNDS.map((r, i) => {
            const p = byId(r.id)
            return (
              <article
                key={r.id}
                className="relative overflow-hidden border-b md:sticky md:top-0 md:min-h-screen"
                style={{ background: BG, borderColor: LINE }}
              >
                <div
                  aria-hidden
                  className="h-breathe pointer-events-none absolute top-1/2 right-[-10%] h-[70vh] w-[70vh] -translate-y-1/2 rounded-full opacity-50 blur-[120px]"
                  style={{ background: r.glow }}
                />
                <div className="relative grid items-center gap-10 px-6 py-16 md:min-h-screen md:grid-cols-12 md:px-12">
                  <div className="md:col-span-5">
                    <Label>
                      <span style={{ color: r.glow }}>round {String(i + 1).padStart(2, '0')}</span> / 04 · {p.timeframe}
                    </Label>
                    <h2 className={`${anton} mt-4 text-[clamp(4.5rem,11vw,11rem)] leading-[0.85] uppercase`}>{p.name}</h2>
                    <p className="mt-6 max-w-[40ch] text-[18px] leading-relaxed" style={{ color: '#D9D5CC' }}>
                      {r.line}
                    </p>
                    <dl className="mt-8 grid grid-cols-3 border-t" style={{ borderColor: LINE }}>
                      {r.stats.map(([big, small]) => (
                        <div key={small} className="border-r pt-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-4" style={{ borderColor: LINE }}>
                          <dt className={`${anton} text-[clamp(1.8rem,3vw,2.8rem)] leading-none uppercase`} style={{ color: r.glow }}>
                            {big}
                          </dt>
                          <dd className={`${mono} mt-2 text-[11px] leading-snug uppercase tracking-[0.08em]`} style={{ color: DIM }}>
                            {small}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <div className={`${mono} mt-8 flex flex-wrap gap-5 text-[12px] uppercase tracking-[0.14em]`}>
                      <Link href={`/work#${p.id}`} className="border-b pb-1" style={{ borderColor: r.glow }}>
                        full story →
                      </Link>
                      {p.link && (
                        <a href={p.link} target="_blank" rel="noopener noreferrer" className="border-b pb-1 opacity-70 hover:opacity-100" style={{ borderColor: LINE }}>
                          {p.link.replace(/^https?:\/\/(www\.)?/, '')} ↗
                        </a>
                      )}
                    </div>
                  </div>
                  <Link href={`/work#${p.id}`} className="group relative block md:col-span-7">
                    <div
                      className="relative aspect-[16/10] overflow-hidden rounded-[10px] border transition-transform duration-700 [transform:perspective(1400px)_rotateY(-10deg)_rotateX(3deg)] group-hover:[transform:perspective(1400px)_rotateY(0deg)_rotateX(0deg)]"
                      style={{ borderColor: '#ffffff33', boxShadow: `0 40px 120px ${r.glow}55, 0 10px 40px rgba(0,0,0,.6)` }}
                    >
                      <Image src={r.img} alt={`${p.name} screenshot`} fill sizes="58vw" className="object-cover object-left-top" />
                    </div>
                  </Link>
                </div>
              </article>
            )
          })}
        </section>

        <div className="relative" style={{ background: BG }}>
          {/* ============ the rest ============ */}
          <section className="px-6 py-20 md:px-12 md:py-28">
            <div className="flex items-end justify-between gap-6">
              <h2 className={`${anton} text-[clamp(3rem,7vw,6.5rem)] leading-[0.85] uppercase`}>
                Also <span className="h-outline">built</span>
              </h2>
              <Label>{REST.length} more</Label>
            </div>
            <ul className="mt-10 border-t" style={{ borderColor: LINE }}>
              {REST.map((p, i) => (
                <li key={p.id}>
                  <Link
                    href={`/work#${p.id}`}
                    className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 border-b py-4 transition-colors hover:bg-white/[0.04] md:grid-cols-[4rem_16rem_1fr_auto]"
                    style={{ borderColor: LINE }}
                  >
                    <span className={`${mono} text-[11px]`} style={{ color: DIM }}>
                      {String(i + 5).padStart(2, '0')}
                    </span>
                    <span className={`${anton} text-[clamp(1.6rem,2.6vw,2.2rem)] uppercase transition-transform duration-300 group-hover:translate-x-2`}>
                      {p.name}
                    </span>
                    <span className="col-start-2 text-[15px] md:col-start-auto" style={{ color: DIM }}>
                      {p.outcome ?? p.description}
                    </span>
                    <span className={`${mono} col-start-2 text-[11px] uppercase md:col-start-auto`} style={{ color: DIM }}>
                      {p.timeframe ?? ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* ============ music ============ */}
          <section className="relative overflow-hidden">
            <div className="absolute inset-y-0 right-0 hidden w-[52%] md:block">
              <Image src="/media/music/violin-stage.png" alt="Alan Shen performing violin as a soloist" fill sizes="52vw" className="object-cover" style={{ objectPosition: '28% center' }} />
              <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${BG} 0%, transparent 40%, transparent 80%, ${BG} 100%), linear-gradient(180deg, ${BG} 0%, transparent 22%, transparent 78%, ${BG} 100%)` }} aria-hidden />
            </div>
            <div className="relative grid gap-10 px-6 py-20 md:grid-cols-12 md:px-12 md:py-28">
              <div className="md:col-span-7">
                <Label>
                  <span style={{ color: HOT }}>interlude</span> · music
                </Label>
                <h2 className={`${anton} mt-4 text-[clamp(3rem,8vw,8rem)] leading-[0.85] uppercase`}>
                  Soloist <span style={{ color: HOT }}>×3</span>
                </h2>
                <p className="mt-6 max-w-[44ch] text-[clamp(1.1rem,1.6vw,1.4rem)] leading-snug">{MUSIC_INTRO}</p>
                <div className={`${mono} mt-8 flex flex-wrap gap-5 text-[12px] uppercase tracking-[0.14em]`}>
                  <Link href="/music" className="border-b pb-1" style={{ borderColor: HOT }}>
                    the releases →
                  </Link>
                  <Link href="/music-technology" className="border-b pb-1" style={{ borderColor: HOT }}>
                    music + technology →
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ============ photos ============ */}
          <section className="py-20 md:py-28">
            <div className="flex items-end justify-between gap-6 px-6 md:px-12">
              <h2 className={`${anton} text-[clamp(3rem,7vw,6.5rem)] leading-[0.85] uppercase`}>
                Off <span className="h-outline">screen</span>
              </h2>
              <Label>{PHOTOS.length} frames</Label>
            </div>
            {/* desktop: photos dissolve into each other */}
            <div className="relative mx-auto mt-6 hidden h-[1120px] max-w-[1500px] md:block">
              {PHOTOS.map(([src, cap], i) => {
                const [l, t, w, ar] = WALL[i]
                return (
                  <figure key={src} className="group absolute transition-[z-index] hover:z-20" style={{ left: `${l}%`, top: t, width: `${w}%` }}>
                    <div className="h-melt relative transition-transform duration-700 group-hover:scale-[1.06]" style={{ aspectRatio: ar }}>
                      <Image src={src} alt={cap} fill sizes="45vw" className="object-cover" />
                    </div>
                    <figcaption className={`${mono} -mt-6 text-center text-[11px] uppercase tracking-[0.14em]`} style={{ color: DIM }}>
                      {cap}
                    </figcaption>
                  </figure>
                )
              })}
            </div>
            {/* phones: stacked, still melting */}
            <div className="mt-6 md:hidden">
              {PHOTOS.map(([src, cap]) => (
                <figure key={src} className="-mb-10">
                  <div className="h-melt relative aspect-[4/3]">
                    <Image src={src} alt={cap} fill sizes="100vw" className="object-cover" />
                  </div>
                  <figcaption className={`${mono} -mt-8 text-center text-[11px] uppercase tracking-[0.14em]`} style={{ color: DIM }}>
                    {cap}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* ============ record ============ */}
          <section className="grid gap-10 border-t px-6 py-20 md:grid-cols-12 md:px-12 md:py-28" style={{ borderColor: LINE }}>
            <div className="md:col-span-4">
              <h2 className={`${anton} text-[clamp(3rem,7vw,6.5rem)] leading-[0.85] uppercase`}>
                The <span style={{ color: HOT }}>record</span>
              </h2>
              <Link href="/path" className={`${mono} mt-6 inline-block border-b pb-1 text-[12px] uppercase tracking-[0.14em]`} style={{ borderColor: HOT }}>
                everything, in order →
              </Link>
            </div>
            <ol className="border-t md:col-span-8" style={{ borderColor: LINE }}>
              {AWARDS.map((a, i) => (
                <li key={a.id} className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 border-b py-4" style={{ borderColor: LINE }}>
                  <span className={`${anton} text-[20px]`} style={{ color: HOT }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[17px] leading-snug">{a.title}</span>
                  <span className={`${mono} text-[11px] uppercase`} style={{ color: DIM }}>
                    {a.date ?? ''}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* ============ contact ============ */}
          <a href={`mailto:${EMAIL}`} className="group relative block overflow-hidden border-t px-6 py-24 text-center md:px-12 md:py-36" style={{ borderColor: LINE }}>
            <div
              aria-hidden
              className="h-breathe pointer-events-none absolute top-1/2 left-1/2 h-[60vh] w-[60vh] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-[110px]"
              style={{ background: `radial-gradient(circle, ${HOT}, #B4239A 60%, transparent 75%)` }}
            />
            <Label className="relative">that’s the card. your move.</Label>
            <span className={`${anton} relative mt-6 block text-[clamp(5rem,20vw,20rem)] leading-[0.82] uppercase transition-transform duration-500 group-hover:scale-[1.03]`}>
              Say hi
            </span>
            <span className={`${mono} relative mt-8 inline-block border-b pb-1 text-[14px] tracking-[0.08em]`} style={{ borderColor: FG }}>
              {EMAIL}
            </span>
          </a>
        </div>
      </div>
    </div>
  )
}
