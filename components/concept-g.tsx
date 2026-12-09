'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { EMAIL, MUSIC_INTRO, PROJECTS, SITE_NAV, SWIM_MEDAL_TOTAL } from '@/app/data'
import { Bee, Eyes, Keyboard } from '@/components/concept-e'

/**
 * Preview-only concept G: the scrapbook as a student's notebook. Graph paper,
 * a margin line, sticky notes, doodles and a chalkboard for Studious.
 * Built on concept F. Four projects told as scenes, each with
 * its own layout, handwritten notes and taped-in screenshots. Everything else
 * runs past in a ticker.
 */

const BG = '#F4F1EA'
const INK = '#1A1814'
const SOFT = '#5F5A50'
const ACCENT = '#FF5B2E'
const display = 'font-[family-name:var(--font-bricolage)]'
const hand = 'font-[family-name:var(--font-hand)]'
const mono = 'font-[family-name:var(--font-jetbrains)]'

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

/* ---------------- scrapbook pieces ---------------- */

function Mark({ children }: { children: ReactNode }) {
  return (
    <span
      className="px-[0.08em]"
      style={{
        background: `linear-gradient(transparent 58%, ${ACCENT}55 58%, ${ACCENT}55 92%, transparent 92%)`,
      }}
    >
      {children}
    </span>
  )
}

function Tape({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden
      className={`absolute z-20 block h-7 w-28 bg-[#F3E3B5]/80 shadow-sm ${className}`}
      style={style}
    />
  )
}

/** A handwritten note with an optional hand-drawn arrow. */
function Note({
  children,
  className = '',
  arrow,
  arrowClass = '',
  color = INK,
  size = 'text-[clamp(1.4rem,2vw,1.9rem)]',
}: {
  children: ReactNode
  className?: string
  arrow?: 'left' | 'right' | 'down' | 'up' | 'down-left'
  arrowClass?: string
  color?: string
  size?: string
}) {
  const paths: Record<string, string> = {
    left: 'M70 30 C 50 10, 25 12, 6 28 M6 28 L 18 16 M6 28 L 20 34',
    right: 'M4 30 C 24 10, 50 12, 70 28 M70 28 L 56 18 M70 28 L 56 36',
    down: 'M30 4 C 10 24, 14 46, 30 66 M30 66 L 18 54 M30 66 L 38 52',
    up: 'M30 66 C 50 46, 46 24, 30 4 M30 4 L 20 16 M30 4 L 40 16',
    'down-left': 'M70 6 C 60 40, 36 58, 8 62 M8 62 L 20 52 M8 62 L 22 70',
  }
  return (
    <div className={`absolute z-30 ${className}`} style={{ color }}>
      <span className={`${hand} block leading-[1] ${size}`}>{children}</span>
      {arrow && (
        <svg viewBox="0 0 76 76" className={`absolute h-16 w-16 ${arrowClass}`} fill="none">
          <path d={paths[arrow]} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  )
}

function Polaroid({
  src,
  alt,
  caption,
  rotate = -3,
  className = '',
  aspect = 'aspect-[4/3]',
  pos = 'center',
}: {
  src: string
  alt: string
  caption: string
  rotate?: number
  className?: string
  aspect?: string
  pos?: string
}) {
  return (
    <figure
      className={`bg-white p-3 pb-2 shadow-[0_14px_40px_rgba(26,24,20,0.18)] transition-transform duration-300 hover:rotate-0 hover:scale-[1.03] ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div className={`relative overflow-hidden ${aspect}`}>
        <Image src={src} alt={alt} fill sizes="30vw" className="object-cover" style={{ objectPosition: pos }} />
      </div>
      <figcaption className={`${hand} mt-1.5 text-center text-[22px] leading-tight`}>{caption}</figcaption>
    </figure>
  )
}

function Screen({
  src,
  alt,
  rotate = 0,
  className = '',
  aspect = 'aspect-[16/10]',
  tape = true,
}: {
  src: string
  alt: string
  rotate?: number
  className?: string
  aspect?: string
  tape?: boolean
}) {
  return (
    <div className={`relative ${className}`} style={{ transform: `rotate(${rotate}deg)` }}>
      {tape && (
        <>
          <Tape className="-top-3 left-8 -rotate-6" />
          <Tape className="-top-3 right-8 rotate-[5deg]" />
        </>
      )}
      <div className={`relative overflow-hidden rounded-[12px] border border-black/10 bg-white shadow-[0_24px_60px_rgba(26,24,20,0.22)] ${aspect}`}>
        <Image src={src} alt={alt} fill sizes="60vw" className="object-cover object-left-top" />
      </div>
    </div>
  )
}

function SceneTag({ n, children, light = false }: { n: string; children: ReactNode; light?: boolean }) {
  return (
    <p className={`${hand} -rotate-1 text-[clamp(1.7rem,2.4vw,2.2rem)] leading-none`} style={{ color: light ? '#F4F1EA' : INK }}>
      <span
        className="px-1"
        style={{
          background: light
            ? 'transparent'
            : `linear-gradient(transparent 35%, ${STICKY} 35%, ${STICKY} 90%, transparent 90%)`,
          borderBottom: light ? '2px dashed #F4F1EA88' : 'none',
        }}
      >
        <span style={{ color: light ? '#FFD9A8' : ACCENT }}>{n}.</span> {children}
      </span>
    </p>
  )
}

const STICKY = '#FFE58A'
const CHALK = '#24392F'

function Sticky({
  children,
  rotate = -3,
  className = '',
  color = STICKY,
}: {
  children: ReactNode
  rotate?: number
  className?: string
  color?: string
}) {
  return (
    <div
      className={`relative p-6 shadow-[0_12px_30px_rgba(26,24,20,0.16)] ${className}`}
      style={{ background: color, transform: `rotate(${rotate}deg)` }}
    >
      <span aria-hidden className="absolute top-0 left-0 h-6 w-full bg-black/[0.04]" />
      {children}
    </div>
  )
}

/** Margin doodles, drawn in pen. */
function Doodle({ kind, className = '', color = INK }: { kind: 'star' | 'squiggle' | 'spiral' | 'heart' | 'sparkle'; className?: string; color?: string }) {
  const d: Record<string, string> = {
    star: 'M30 4 L37 23 L57 23 L41 35 L47 55 L30 43 L13 55 L19 35 L3 23 L23 23 Z',
    squiggle: 'M2 30 C 12 10, 22 10, 30 30 S 48 50, 58 30 S 76 10, 86 30 S 104 50, 114 30',
    spiral: 'M30 30 m-2 0 a2 2 0 1 1 4 0 a6 6 0 1 1 -12 0 a10 10 0 1 1 20 0 a14 14 0 1 1 -28 0 a18 18 0 1 1 36 0',
    heart: 'M30 52 C 6 36, 4 18, 16 12 C 24 8, 30 16, 30 20 C 30 16, 36 8, 44 12 C 56 18, 54 36, 30 52 Z',
    sparkle: 'M30 4 C 32 22, 38 28, 56 30 C 38 32, 32 38, 30 56 C 28 38, 22 32, 4 30 C 22 28, 28 22, 30 4 Z',
  }
  return (
    <svg aria-hidden viewBox={kind === 'squiggle' ? '0 0 116 60' : '0 0 60 60'} className={`pointer-events-none absolute ${className}`} fill="none">
      <path d={d[kind]} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Squiggle({ color = `${INK}55` }: { color?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1200 24" preserveAspectRatio="none" className="mx-auto block h-5 w-[min(92rem,100%)] px-6 md:px-14">
      <path
        d="M0 12 Q 25 2 50 12 T 100 12 T 150 12 T 200 12 T 250 12 T 300 12 T 350 12 T 400 12 T 450 12 T 500 12 T 550 12 T 600 12 T 650 12 T 700 12 T 750 12 T 800 12 T 850 12 T 900 12 T 950 12 T 1000 12 T 1050 12 T 1100 12 T 1150 12 T 1200 12"
        stroke={color}
        strokeWidth="2"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function Body({ children, light = false, className = '' }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={`max-w-[46ch] text-[18px] leading-relaxed ${className}`} style={{ color: light ? '#ffffffcc' : SOFT }}>
      {children}
    </p>
  )
}

function More({ id, light = false }: { id: string; light?: boolean }) {
  const p = byId(id)
  return (
    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
      <Link href={`/work#${id}`} className="underline decoration-2 underline-offset-4" style={{ textDecorationColor: ACCENT }}>
        The full story
      </Link>
      {p.link && (
        <a
          href={p.link}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-2 underline-offset-4"
          style={{ textDecorationColor: light ? '#ffffff66' : `${INK}44` }}
        >
          {p.link.replace(/^https?:\/\/(www\.)?/, '')} ↗
        </a>
      )}
    </div>
  )
}

const TICKER = [
  ['Notate', 'a 44.3M-parameter model that co-writes music'],
  ['Nomad', '3rd place, HackMIT China'],
  ['Foundry', 'an AI engineering workspace, Penn ESAP'],
  ['Warmly', 'surprise group cards'],
  ['Shelfshot', 'listing photos from a phone'],
  ['GearCheck', 'equipment checkout by QR code'],
  ['Synapse', 'messages that keep your tone'],
  ['Hive', 'study groups with an AI assistant'],
  ['Shell Eco-marathon', 'driver-control software'],
]

type RollItem =
  | { kind: 'photo'; src: string; alt: string; caption: string; aspect: string; pos?: string }
  | { kind: 'note'; text: string; big?: string; color?: string }

const ROLL: RollItem[] = [
  { kind: 'photo', src: '/media/music/violin-group.png', alt: 'Alan playing in the violin section', caption: 'violin section', aspect: 'aspect-[16/9]' },
  { kind: 'photo', src: '/media/swim/lake-medals.webp', alt: 'The swim team with medals by the lake', caption: 'medals by the lake', aspect: 'aspect-[4/3]' },
  { kind: 'note', big: `${SWIM_MEDAL_TOTAL}`, text: 'swimming medals · three-time team MVP · one school record' },
  { kind: 'photo', src: '/media/service/romania-housing.png', alt: 'Alan with classmates on the house-building service trip near Oradea', caption: 'building homes near Oradea, Romania', aspect: 'aspect-[16/9]' },
  { kind: 'photo', src: '/media/portrait/award-ceremony.png', alt: 'Alan at an award ceremony', caption: 'award ceremony', aspect: 'aspect-[3/4]', pos: '50% 30%' },
  { kind: 'photo', src: '/media/music/orchestra-ensemble.jpg', alt: 'The school orchestra after a concert', caption: 'orchestra', aspect: 'aspect-[3/2]' },
  { kind: 'note', text: 'played violin at Liceul de Arte Oradea and local orphanages, and wrote a song for 60+ students', color: '#CDEBE2' },
  { kind: 'photo', src: '/media/hackathons/hackharvard-2025.jpg', alt: 'The team at HackHarvard 2025 in Cambridge, MA', caption: 'HackHarvard ’25, Cambridge MA', aspect: 'aspect-[4/3]' },
  { kind: 'photo', src: '/media/swim/medals-rooftop.png', alt: 'The swim team with their medals', caption: 'another meet, more medals', aspect: 'aspect-[4/3]' },
  { kind: 'photo', src: '/media/music/violin-wide.png', alt: 'Alan performing on a lit stage', caption: 'on stage', aspect: 'aspect-[4/3]' },
  { kind: 'photo', src: '/media/vex/worlds-arena.jpeg', alt: 'The VEX World Championship arena', caption: 'the Worlds arena', aspect: 'aspect-[4/3]' },
  { kind: 'note', big: '散打', text: 'I also practise Sanda, a Chinese martial art (no photos, sorry)', color: '#FFD3C2' },
]

/* ---------------- page ---------------- */

export function ConceptG() {
  return (
    <div
      className="relative overflow-x-clip"
      style={{
        color: INK,
        backgroundColor: BG,
        backgroundImage: `linear-gradient(${INK}0d 1px, transparent 1px), linear-gradient(90deg, ${INK}0d 1px, transparent 1px)`,
        backgroundSize: '28px 28px',
      }}
    >
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 z-0 w-px bg-[#E8897A] md:left-8" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-4 z-0 w-px bg-[#E8897A] md:left-9" />
      <style>{`
        @keyframes f-fly { 0%,100% { transform: translate(0,0) rotate(-6deg) } 25% { transform: translate(40px,-18px) rotate(6deg) } 50% { transform: translate(80px,0) rotate(-3deg) } 75% { transform: translate(40px,16px) rotate(5deg) } }
        .f-fly { animation: f-fly 7s ease-in-out infinite }
        @keyframes f-tick { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .f-tick { animation: f-tick 45s linear infinite }
        .f-tick:hover { animation-play-state: paused }
        @media (prefers-reduced-motion: reduce) { .f-fly, .f-tick { animation: none } }
      `}</style>

      {/* nav */}
      <nav aria-label="Primary" className="relative z-40 mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-4 px-6 py-6 md:px-14">
        <Link href="/" className={`${display} text-[20px] font-bold tracking-[-0.02em]`}>
          alan shen
        </Link>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
          {SITE_NAV.filter((n) => n.href !== '/').map((n) => (
            <Link key={n.href} href={n.href} className="hover:underline">
              {n.label}
            </Link>
          ))}
          <a href={`mailto:${EMAIL}`} className="rounded-full px-3 py-0.5 text-white" style={{ background: INK }}>
            say hi
          </a>
        </div>
      </nav>

      {/* ============ hero collage ============ */}
      <header className="relative mx-auto grid max-w-[92rem] gap-10 px-6 pt-6 pb-16 md:px-14 md:pt-10 lg:grid-cols-12 lg:gap-6">
        <div className="relative z-20 lg:col-span-6">
          <h1 className={`${display} text-[clamp(4.5rem,10vw,9.5rem)] leading-[0.84] font-bold tracking-[-0.06em]`}>
            <span className="flex items-center gap-[0.15em]">
              <Eyes />
              alan
            </span>
            <span className="block pl-[0.6em]">shen</span>
          </h1>
          <p className={`${display} mt-8 max-w-[22ch] text-[clamp(1.6rem,2.5vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.03em]`}>
            I build <Mark>education software</Mark>, contribute to research on <Mark>AI and language learning</Mark>, and write and
            perform <Mark>music</Mark>.
          </p>
          <p className={`${hand} mt-3 rotate-[-2deg] text-[28px]`} style={{ color: ACCENT }}>
            (also: swimming, robotics, and Sanda)
          </p>
          <div className="mt-8 flex flex-wrap items-start gap-6">
            <Sticky rotate={-2.5} className="w-[290px]">
              <p className={`${hand} text-[28px] leading-none`}>currently…</p>
              <ul className={`${hand} mt-3 space-y-1 text-[22px] leading-tight`}>
                <li>☐ IB Diploma at Le Rosey</li>
                <li>☑ Scribe redesign</li>
                <li>☐ Studious redesign</li>
                <li>☐ building Beehave and Duet</li>
                <li>☐ violin + piano practice</li>
              </ul>
            </Sticky>
            <div className={`${hand} mt-4 rotate-2 text-[22px] leading-snug`}>
              <p>
                based in <Mark>Rolle, Switzerland</Mark>
              </p>
              <p className="mt-2">
                <span style={{ color: ACCENT }}>~8,000</span> people use Scribe
              </p>
              <p className="mt-2">
                USACO <span style={{ color: ACCENT }}>Gold</span>
              </p>
            </div>
          </div>
        </div>

        {/* pinboard */}
        <div className="relative hidden h-[720px] lg:col-span-6 lg:block">
          <Polaroid
            src="/media/music/violin-portrait.jpg"
            alt="Alan playing violin on stage"
            caption="on stage"
            rotate={-6}
            aspect="aspect-[4/5]"
            className="absolute top-0 left-0 z-10 w-[190px]"
          />
          <Polaroid
            src="/media/hackathons/hackharvard-win.jpg"
            alt="Alan holding the first-place award at HackHarvard China"
            caption="1st place!!"
            rotate={3}
            aspect="aspect-[4/5]"
            pos="50% 40%"
            className="absolute top-6 left-[34%] z-20 w-[200px]"
          />
          <Polaroid
            src="/media/vex/worlds-team.jpeg"
            alt="Team 15520X at the VEX World Championship"
            caption="VEX Worlds"
            rotate={-3}
            className="absolute top-0 right-0 z-10 w-[230px]"
          />
          <Screen
            src="/media/projects/scribe/redesign-home.jpg"
            alt="The Scribe home screen"
            rotate={-4}
            tape={false}
            className="absolute top-[300px] left-[2%] z-10 w-[270px]"
          />
          <Note className="top-[262px] left-[6%]" size="text-[22px]" color={ACCENT}>
            my study app ↓
          </Note>
          <Polaroid
            src="/media/tech/pair-coding.jpg"
            alt="Alan pair coding with a teammate"
            caption="pair coding"
            rotate={5}
            aspect="aspect-[4/5]"
            className="absolute top-[290px] right-[24%] z-30 w-[180px]"
          />
          <Polaroid
            src="/media/loops/freestyle.jpg"
            alt="Alan swimming in a race"
            caption="in the pool"
            rotate={-4}
            aspect="aspect-[16/10]"
            className="absolute bottom-0 left-[8%] z-30 w-[260px]"
          />
          <Polaroid
            src="/media/vex/team.png"
            alt="Alan with VEX team 15520X and their robot"
            caption="team 15520X"
            rotate={4}
            aspect="aspect-[4/5]"
            className="absolute right-0 bottom-6 z-20 w-[200px]"
          />
          <div className="absolute top-[250px] right-[-6px] z-40 w-[140px]">
            <Sticky rotate={7} color="#FFC9D6" className="p-4">
              <p className={`${hand} text-[21px] leading-tight`}>
                Grade 8 violin
                <br />+ piano ♪
              </p>
            </Sticky>
          </div>
          <div className="f-fly absolute top-[600px] left-[-4%] z-40 h-14 w-16" aria-hidden>
            <Bee />
          </div>
          <Doodle kind="star" className="top-[230px] left-[30%] h-8 w-8" color={ACCENT} />
          <Doodle kind="sparkle" className="bottom-[230px] left-[48%] h-8 w-8" color={INK} />
        </div>

        {/* phones: a strip of photos */}
        <div className="-mx-6 flex gap-4 overflow-x-auto px-6 pb-4 lg:hidden">
          {[
            ['/media/music/violin-portrait.jpg', 'on stage', -4],
            ['/media/vex/worlds-team.jpeg', 'VEX Worlds!', 3],
            ['/media/hackathons/hackharvard-win.jpg', '1st place!!', -2],
            ['/media/loops/freestyle.jpg', 'in the pool', 4],
            ['/media/tech/pair-coding.jpg', 'pair coding', -3],
          ].map(([src, cap, r]) => (
            <Polaroid
              key={src as string}
              src={src as string}
              alt={cap as string}
              caption={cap as string}
              rotate={r as number}
              className="w-[190px] shrink-0"
            />
          ))}
        </div>
      </header>

      <Squiggle />
      {/* ============ scene 1: Scribe ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 py-16 md:px-14 md:py-24">
        <SceneTag n="1">Scribe, the study app my friends and I made</SceneTag>
        <div className="relative mt-6">
          <p className={`${display} relative z-10 text-[clamp(7rem,24vw,23rem)] leading-[0.8] font-bold tracking-[-0.07em]`}>
            8,000
          </p>
          <Note className="top-[8%] left-[56%] hidden md:block" arrow="left" arrowClass="-left-20 top-6" color={ACCENT}>
            people using it,
            <br />
            in 27 countries
          </Note>
        </div>
        <div className="mt-10 grid items-start gap-12 md:mt-[-4rem] md:grid-cols-12">
          <div className="relative z-10 md:col-span-4 md:pt-28">
            <h2 className={`${display} text-[clamp(2.4rem,4vw,3.6rem)] leading-none font-bold tracking-[-0.04em]`}>Scribe</h2>
            <Body className="mt-4">
              I built Scribe with a group of friends because we wanted more ways to practise topics in depth than we had
              found in other study apps. It turns your notes into guided practice: readings, long-form questions and
              interactive visuals.
            </Body>
            <More id="project2" />
          </div>
          <div className="relative md:col-span-8">
            <Screen src="/media/projects/scribe/redesign-home.jpg" alt="The redesigned Scribe home" rotate={2} />
            <Polaroid
              src="/media/hackathons/hackharvard-china.jpg"
              alt="The Scribe team receiving first place at HackHarvard China"
              caption="1st place overall!"
              rotate={-6}
              className="relative z-20 -mt-24 ml-[-2rem] w-[230px] md:absolute md:-bottom-16 md:-left-20 md:mt-0 md:ml-0 md:w-[260px]"
            />
          </div>
        </div>
      </section>

      {/* ============ scene 2: Studious (dark) ============ */}
      <section
        className="relative mx-3 mt-16 rounded-[18px] border-[10px] text-white md:mx-8"
        style={{ background: CHALK, borderColor: '#8A6543', boxShadow: 'inset 0 0 80px rgba(0,0,0,0.35)' }}
      >
        <div className="mx-auto max-w-[92rem] px-6 py-24 md:px-14 md:py-24">
          <SceneTag n="2" light>
            Studious, for teachers (since 2023!)
          </SceneTag>
          <h2 className={`${display} mt-6 max-w-[14ch] text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] font-bold tracking-[-0.05em]`}>
            A teacher in Romania is <span className="underline decoration-wavy decoration-2 underline-offset-8" style={{ color: '#FFD9A8' }}>testing it</span> right now.
          </h2>
          <div className="relative mt-16">
            <Screen src="/media/projects/studious/redesign-marking.jpg" alt="Studious suggesting feedback on a lab report for the teacher to accept, edit or discard" className="md:w-[74%]" />
            <Screen
              src="/media/projects/studious/redesign-qr-join.jpg"
              alt="Joining a Studious class by QR code"
              rotate={4}
              tape={false}
              className="relative z-10 mt-[-12%] ml-[44%] w-[56%] md:absolute md:right-0 md:-bottom-24 md:mt-0 md:ml-0 md:w-[36%]"
            />
            {/* hand-drawn circle around the grading numbers */}
            <svg
              aria-hidden
              viewBox="0 0 300 120"
              className="pointer-events-none absolute top-[27%] left-[55%] z-30 hidden w-[20%] md:block"
              fill="none"
            >
              <path
                d="M20 60 C 20 20, 140 8, 230 18 C 300 26, 296 96, 220 106 C 140 116, 30 112, 22 70 C 18 46, 60 30, 90 26"
                stroke={ACCENT}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <Note className="top-[4%] right-0 hidden w-[19%] md:block" arrow="down-left" arrowClass="-left-6 top-20" color="#fff">
              it suggests a grade and comments. the teacher decides.
            </Note>
            <Note className="-bottom-20 left-[30%] hidden w-[24%] md:block" arrow="right" arrowClass="-right-16 top-2" color={ACCENT}>
              a teacher asked for QR-code class joining, so I built it
            </Note>
          </div>
          <div className="mt-14 grid gap-10 md:mt-40 md:grid-cols-12">
            <Body light className="md:col-span-6">
              Studious began as an LMS to simplify coursework organisation. I started it and lead development with seven
              students. It now covers modules, assignments, feedback and gradebooks, with teachers deciding how AI is
              used.
            </Body>
            <div className="md:col-span-5 md:col-start-8">
              <Body light>
                We ran demos at three Romanian schools. Testing started at Colegiul Economic Partenie Cosma, and four more
                pilots are planned in Nepal.
              </Body>
              <More id="project1" light />
            </div>
          </div>
        </div>
      </section>

      <Squiggle />
      {/* ============ scene 3: Beehave ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 py-16 md:px-14 md:py-24">
        <SceneTag n="3">Beehave, the bee that keeps me focused</SceneTag>
        <div className="relative mt-10 grid items-center gap-12 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <div className="f-fly absolute -top-16 right-[4%] z-10 h-20 w-24 md:-top-20 md:h-28 md:w-32" aria-hidden>
              <Bee />
            </div>
            <div className="relative inline-block rounded-[36px] rounded-bl-[6px] px-8 py-7 text-white" style={{ background: INK }}>
              <p className={`${display} text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.92] font-bold tracking-[-0.05em]`}>
                back to work, please.
              </p>
            </div>
            <h2 className={`${display} mt-12 text-[clamp(2.4rem,4vw,3.6rem)] leading-none font-bold tracking-[-0.04em]`}>Beehave</h2>
            <Body className="mt-4">
              A macOS focus companion for students. During a timed session, a cartoon bee notices when you drift and tells
              you off out loud. It can lock distracting apps, and camera frames are analysed on the Mac and never stored
              or uploaded.
            </Body>
            <More id="project-beehave" />
          </div>
          <div className="relative md:col-span-6">
            <Screen src="/media/projects/beehave/home.jpg" alt="Beehave home: focus time, streak and weak spots" rotate={-3} />
            <Screen
              src="/media/projects/beehave/lockdown.jpg"
              alt="A locked app, taped off by Beehave"
              rotate={5}
              tape={false}
              className="relative z-10 mt-[-18%] ml-[30%] w-[70%]"
            />
            <Note className="-bottom-12 left-0 hidden md:block" arrow="right" arrowClass="left-40 -top-6" color={ACCENT}>
              open the wrong app
              <br />
              and it gets taped off
            </Note>
          </div>
        </div>
      </section>

      {/* ============ scene 4: Duet ============ */}
      <section className="relative overflow-hidden py-16 md:py-24">
        {/* a stave runs across the scene */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[22%] space-y-5 md:space-y-7">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-px w-full" style={{ background: `${INK}22` }} />
          ))}
        </div>
        <div aria-hidden className={`${display} pointer-events-none absolute top-[17%] left-[4%] text-[9rem] leading-none`} style={{ color: `${INK}22` }}>
          𝄞
        </div>
        <div className="relative mx-auto max-w-[92rem] px-6 md:px-14">
          <SceneTag n="4">Duet, a practice buddy for violin and piano</SceneTag>
          <div className="mt-10 grid items-end gap-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <h2 className={`${display} text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] font-bold tracking-[-0.05em]`}>
                It waits for the <Mark>phrase</Mark> to finish.
              </h2>
              <div className="relative mt-14">
                <Screen src="/media/projects/duet/score.jpg" alt="Duet marking the score" rotate={-2} />
                <Note className="-top-10 right-6 hidden md:block" arrow="down" arrowClass="left-10 top-8" color={ACCENT}>
                  circles on the score
                </Note>
              </div>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <Screen src="/media/projects/duet/feedback.jpg" alt="Duet giving one piece of feedback" rotate={4} tape={false} />
              <h2 className={`${display} mt-12 text-[clamp(2.4rem,4vw,3.6rem)] leading-none font-bold tracking-[-0.04em]`}>Duet</h2>
              <Body className="mt-4">
                A practice companion for the days between lessons. It sits with a child while they practise violin or
                piano, listens, gives one piece of feedback at a time, and prepares a note for the teacher.
              </Body>
              <More id="project-duet" />
            </div>
          </div>
        </div>
      </section>

      {/* ============ ticker ============ */}
      <section className="border-y py-6" style={{ borderColor: `${INK}22` }}>
        <div className="flex items-center gap-6 overflow-hidden">
          <Link href="/work" className={`${hand} shrink-0 pl-6 text-[28px] md:pl-14`} style={{ color: ACCENT }}>
            other stuff I’ve made →
          </Link>
          <div className="relative flex-1 overflow-hidden">
            <div className="f-tick flex w-max gap-10">
              {[...TICKER, ...TICKER].map(([name, line], i) => (
                <Link key={i} href="/work" className="flex shrink-0 items-baseline gap-3 whitespace-nowrap">
                  <span className={`${display} text-[26px] font-bold tracking-[-0.03em]`}>{name}</span>
                  <span className="text-[15px]" style={{ color: SOFT }}>
                    {line}
                  </span>
                  <span style={{ color: ACCENT }}>✺</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Squiggle />
      {/* ============ music ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 py-16 md:px-14 md:py-24">
        <SceneTag n="5">music (go on, press a key)</SceneTag>
        <div className="mt-10 grid gap-14 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className={`${display} text-[clamp(1.8rem,3vw,2.8rem)] leading-[1.1] font-medium tracking-[-0.03em]`}>
              {MUSIC_INTRO}
            </p>
            <div className="mt-12 max-w-[560px]">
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
          <div className="relative md:col-span-4 md:col-start-9">
            <Polaroid
              src="/media/music/violin-stage.png"
              alt="Alan performing violin as a soloist"
              caption="soloist, three times"
              rotate={3}
              aspect="aspect-[4/5]"
              pos="30% center"
            />
            <Polaroid
              src="/media/music/orchestra.png"
              alt="Alan in the orchestra violin section"
              caption="orchestra"
              rotate={-6}
              className="relative z-10 -mt-20 -ml-10 w-[62%]"
            />
          </div>
        </div>
      </section>

      {/* ============ camera roll ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 pb-16 md:px-14 md:pb-24">
        <SceneTag n="6">camera roll (when I’m not at a screen)</SceneTag>
        <div className="mt-10 columns-2 gap-5 md:columns-3 lg:columns-4 [&>*]:mb-6 [&>*]:break-inside-avoid">
          {ROLL.map((r, i) =>
            r.kind === 'photo' ? (
              <Polaroid
                key={r.src}
                src={r.src}
                alt={r.alt}
                caption={r.caption}
                rotate={[-3, 2, -1.5, 3, -2.5, 1.5][i % 6]}
                aspect={r.aspect}
                pos={r.pos}
              />
            ) : (
              <Sticky key={r.text} rotate={[2, -3, 1.5][i % 3]} color={r.color}>
                {r.big && <p className={`${display} text-[2.4rem] leading-none font-bold tracking-[-0.03em]`}>{r.big}</p>}
                <p className={`${hand} mt-1 text-[22px] leading-tight`}>{r.text}</p>
              </Sticky>
            ),
          )}
        </div>
      </section>

      <Squiggle />
      {/* ============ contact ============ */}
      <section className="relative px-6 pt-16 pb-32 md:px-14">
        <div className="mx-auto grid max-w-[92rem] items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className={`${hand} text-[clamp(2rem,3.4vw,3rem)] leading-tight`}>
              thanks for reading this far!
              <br />
              if you want to talk about any of it, write to me :)
            </p>
          </div>
          <a href={`mailto:${EMAIL}`} className="group block md:col-span-5">
            <Sticky rotate={3} className="transition-transform duration-300 group-hover:rotate-0">
              <span className={`${display} block text-[clamp(3rem,6vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.05em]`}>
                say hi <span style={{ color: ACCENT }}>→</span>
              </span>
              <span className={`${hand} mt-4 block text-[28px] underline underline-offset-4`}>{EMAIL}</span>
            </Sticky>
          </a>
        </div>
        <div className="f-fly absolute right-[8%] bottom-6 hidden h-20 w-24 md:block" aria-hidden>
          <Bee />
        </div>
        <Doodle kind="heart" className="bottom-10 left-[38%] hidden h-10 w-10 md:block" color={ACCENT} />
      </section>
    </div>
  )
}
