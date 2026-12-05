'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { EMAIL, MUSIC_INTRO, PROJECTS, SITE_NAV, SWIM_MEDAL_TOTAL } from '@/app/data'
import { Bee, Eyes, Keyboard } from '@/components/concept-e'

/**
 * Preview-only concept F: "scrapbook". Four projects told as scenes, each with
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
    <p className={`${mono} text-[12px] uppercase tracking-[0.14em]`} style={{ color: light ? '#ffffffaa' : SOFT }}>
      <span style={{ color: ACCENT }}>{n}</span> · {children}
    </p>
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

/* ---------------- page ---------------- */

export function ConceptF() {
  return (
    <div className="overflow-x-clip" style={{ background: BG, color: INK }}>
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
      <header className="relative mx-auto max-w-[92rem] px-6 pt-8 pb-28 md:min-h-[92vh] md:px-14 md:pt-16">
        {/* photos around the name */}
        <Polaroid
          src="/media/music/violin-portrait.jpg"
          alt="Alan playing violin on stage"
          caption="on stage"
          rotate={-7}
          aspect="aspect-[4/5]"
          className="absolute top-2 right-[6%] z-10 hidden w-[190px] lg:block"
        />
        <Polaroid
          src="/media/swim/team.jpg"
          alt="Alan with the school swim team"
          caption="swim team"
          rotate={5}
          className="absolute right-[24%] bottom-10 z-10 hidden w-[220px] lg:block"
        />
        <Polaroid
          src="/media/vex/worlds-team.jpeg"
          alt="Team 15520X at the VEX World Championship"
          caption="VEX Worlds"
          rotate={-3}
          className="absolute right-[2%] bottom-24 z-10 hidden w-[240px] lg:block"
        />

        <h1 className={`${display} relative z-20 text-[clamp(4.5rem,14vw,13.5rem)] leading-[0.84] font-bold tracking-[-0.06em]`}>
          <span className="flex items-center gap-[0.15em]">
            <Eyes />
            alan
          </span>
          <span className="block pl-[0.6em]">shen</span>
        </h1>

        <p className={`${display} relative z-20 mt-10 max-w-[22ch] text-[clamp(1.8rem,3.2vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em]`}>
          I build <Mark>education software</Mark>, contribute to research on <Mark>AI and language learning</Mark>, and write and perform{' '}
          <Mark>music</Mark>.
        </p>
        <p className={`${hand} relative z-20 mt-4 rotate-[-2deg] text-[30px]`} style={{ color: ACCENT }}>
          (also: swimming, robotics, and Sanda)
        </p>
        <p className={`${mono} relative z-20 mt-10 text-[13px]`} style={{ color: SOFT }}>
          IB Diploma · Institut Le Rosey · Rolle, Switzerland
        </p>
      </header>

      {/* ============ scene 1: Scribe ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 py-24 md:px-14 md:py-36">
        <SceneTag n="01">Scribe · study app · co-founder</SceneTag>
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
      <section className="relative mt-16 text-white" style={{ background: INK }}>
        <div className="mx-auto max-w-[92rem] px-6 py-24 md:px-14 md:py-32">
          <SceneTag n="02" light>
            Studious · for teachers · since 2023
          </SceneTag>
          <h2 className={`${display} mt-6 max-w-[14ch] text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] font-bold tracking-[-0.05em]`}>
            A teacher in Romania is <span style={{ color: ACCENT }}>testing it</span> right now.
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

      {/* ============ scene 3: Beehave ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 py-24 md:px-14 md:py-36">
        <SceneTag n="03">Beehave · macOS · built solo</SceneTag>
        <div className="relative mt-10 grid items-center gap-12 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <div className="f-fly absolute -top-20 left-[38%] h-24 w-28 md:-top-28 md:h-32 md:w-40" aria-hidden>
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
      <section className="relative overflow-hidden py-24 md:py-36" style={{ background: '#FBF6EC' }}>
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
          <SceneTag n="04">Duet · iOS · for music practice</SceneTag>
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
            also built →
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

      {/* ============ music ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 py-24 md:px-14 md:py-36">
        <SceneTag n="05">music · have a go</SceneTag>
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

      {/* ============ off-screen ============ */}
      <section className="relative mx-auto max-w-[92rem] px-6 pb-24 md:px-14 md:pb-36">
        <SceneTag n="06">off-screen</SceneTag>
        <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-6">
          <div>
            <Polaroid src="/media/swim/team.jpg" alt="The school swim team" caption={`${SWIM_MEDAL_TOTAL} medals`} rotate={-3} />
            <Body className="mt-6 text-[16px]">School swim team: three-time team MVP and one school record.</Body>
          </div>
          <div className="sm:mt-12">
            <Polaroid src="/media/vex/worlds-arena.jpeg" alt="The VEX World Championship arena" caption="VEX Worlds" rotate={2.5} />
            <Body className="mt-6 text-[16px]">Team 15520X: Excellence Award at Alpine Robo Games, then the World Championship.</Body>
          </div>
          <div>
            <figure className="bg-white p-3 pb-2 shadow-[0_14px_40px_rgba(26,24,20,0.18)]" style={{ transform: 'rotate(-1.5deg)' }}>
              <div className={`${display} grid aspect-[4/3] place-items-center text-[6rem] font-bold text-white`} style={{ background: ACCENT }}>
                散打
              </div>
              <figcaption className={`${hand} mt-1.5 text-center text-[22px]`}>Sanda</figcaption>
            </figure>
            <Body className="mt-6 text-[16px]">I practise Sanda, a Chinese martial art.</Body>
          </div>
        </div>
      </section>

      {/* ============ contact ============ */}
      <section className="relative overflow-hidden px-6 pt-10 pb-28 md:px-14">
        <a href={`mailto:${EMAIL}`} className="group mx-auto block max-w-[92rem]">
          <span className={`${hand} block text-[clamp(1.6rem,3vw,2.4rem)]`} style={{ color: ACCENT }}>
            that’s the tour. thanks for reading!
          </span>
          <span className={`${display} mt-2 block text-[clamp(4rem,13vw,12rem)] leading-[0.85] font-bold tracking-[-0.06em] transition-transform duration-300 group-hover:translate-x-3`}>
            say hello <span style={{ color: ACCENT }}>→</span>
          </span>
          <span className="mt-6 block text-[clamp(1.1rem,2vw,1.6rem)] underline underline-offset-4">{EMAIL}</span>
        </a>
        <div className="f-fly absolute right-[10%] bottom-24 hidden h-24 w-28 md:block" aria-hidden>
          <Bee />
        </div>
      </section>
    </div>
  )
}
