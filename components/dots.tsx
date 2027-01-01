'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { EMAIL, LINES, MUSIC_INTRO, MUSIC_RELEASES, NAME, PROJECTS, PUBLICATIONS, SOCIAL_LINKS, SWIM_MEDAL_TOTAL, VOLUNTEERING } from '@/app/data'
import { Drift, Line } from './beats'
import { Masonry, type Tile } from './masonry'
import { Media } from './media'
import { BANDS, DotField, type Source } from './dots-field'

const SONG = MUSIC_RELEASES[0]
const M = '/media'

type Go = { label: string; href: string }
const goes = (id: string): Go[] => [
  { label: 'Read more', href: `/work#${id}` },
  { label: 'Visit', href: PROJECTS.find((p) => p.id === id)!.link },
]

/** The opening, scrubbed by the scroll: his name, then figures that go from a silhouette of dots to the photo. */
const OPENING: (Omit<Source, 'img'> & { id: string; src?: string; say?: string })[] = [
  { id: 'top', kind: 'blank' },
  { id: 'a1', kind: 'figure', scrub: true, stand: 0.74, src: `${M}/dots/stage.webp`, move: 0, say: LINES.code },
  { id: 'a2', kind: 'figure', scrub: true, stand: 0.27, src: `${M}/cutouts/soloist.png`, move: 1, say: LINES.systems },
]

/** Each award on one line, with how it ended. */
const HONOURS: [title: string, note: string, result: string][] = [
  ['HackHarvard 2025 China', 'Best Overall Hack, with Scribe', '1st'],
  ['AI pitch competition', 'Stanford Center at Peking University', '1st'],
  ['School entrepreneurship competition', 'Sponsored by LGT', '1st'],
  ['SGIS Math Competition 2025', 'Swiss Group of International Schools', '2nd'],
  ['HackMIT China 2026', 'Education Track, and the Outstanding Impact Award', '3rd'],
  ['Empower 3.0 Hacks', 'Coding track, 2025', '3rd'],
  ['USACO', '1000 / 1000 in the Silver contest', 'Gold'],
  ['Alpine Robo Games 2026', 'VEX Robotics, qualified for the World Championship', 'Excellence'],
  ['HackHarvard 2025', 'Compile the Decade', 'Invited'],
]

const PARTS = ['Education', 'Experience', 'Research', 'Projects', 'Activities', 'Awards', 'Contact']

const SCHOOL = [
  ['Programme', 'IB Diploma, expected June 2027'],
  ['Higher level', 'Math AA, Physics, Computer Science'],
  ['Summer 2026', 'Penn ESAP, AI track'],
  ['Where', 'Rolle, Switzerland'],
]

const SERVICE: Record<string, string> = {
  'vol-casa': 'Helped build homes with ten classmates near Oradea, Romania, and played violin at a local school and orphanages.',
  'vol-lostfood': 'Led four students in building an Earth Day web game about food waste.',
  'vol-chemin': 'Helped raise CHF 2,500 for children in Dharia, India.',
}

const outcome = (id: string) => {
  const o = PROJECTS.find((p) => p.id === id)!.outcome!.replaceAll(' · ', ', ')
  return o[0].toUpperCase() + o.slice(1)
}

/** The projects, each drawn by the dots while its name is lit in the list. */
type Work = { name: string; what: string; role?: string; go: Go[]; src?: string; alt?: string; film?: string; code?: string }
const WORK: Work[] = [
  {
    name: 'Notate', role: 'AI music composition tool, June 2026 – Present', go: goes('project-notate'),
    what: 'A 44.3M-parameter Transformer, trained on two NVIDIA H100 GPUs, that lets musicians trade four-bar phrases with it in a browser.',
    src: `${M}/music-technology/wenda/blossoms.webp`, film: `${M}/music-technology/wenda/performance.mp4#t=100`, alt: 'Butterflies in Love with Flowers, a piece in which Notate answers the performer',
  },
  {
    name: 'Compiler', go: [{ label: 'Visit', href: 'https://github.com/alanshen27/brainfuck' }],
    what: 'An optimizing compiler and interpreter in C++ and C, built around a shared abstract syntax tree.',
    // a whole program in the language it compiles: it repeats whatever is typed
    code: ',[.,]',
  },
  { name: 'Foundry', what: outcome('project-foundry'), go: goes('project-foundry'), src: `${M}/dots/foundry.webp`, alt: 'A keypad in Foundry’s CAD view' },
  { name: 'Nomad', what: outcome('project-nomad'), go: goes('project-nomad'), src: `${M}/dots/nomad.webp`, alt: 'Courses and classmates in Nomad' },
  { name: 'Hive', what: outcome('project4'), go: goes('project4'), src: `${M}/dots/hive.webp`, alt: 'Study groups in Hive' },
  { name: 'Synapse', what: outcome('project3'), go: goes('project3'), src: `${M}/dots/synapse.webp`, alt: 'The mood map in Synapse' },
]

const WALL: Tile[][] = [
  [
    { src: `${M}/loops/driver.jpg`, video: `${M}/vex/driver.mp4`, alt: 'The VEX robot driving across the field', caption: 'driver control, VEX team 15520X', ratio: 'aspect-[16/10]' },
    { src: `${M}/swim/team.jpg`, alt: 'The Le Rosey swim team on deck', caption: 'the Le Rosey swim team', ratio: 'aspect-[1290/941]' },
    { src: `${M}/swim/lake-medals.webp`, alt: 'The team with medals after the 2026 MLS open water relay', caption: 'after the 2026 MLS open water relay', ratio: 'aspect-[4/3]', grow: true },
  ],
  [
    { src: `${M}/loops/reel.jpg`, video: `${M}/swim/reel.mp4`, alt: 'Alan training in an indoor pool in China', caption: 'training in China', ratio: 'aspect-[4/5]' },
    { src: `${M}/vex/worlds-arena.jpeg`, alt: 'The arena at the VEX Robotics World Championship', caption: 'the VEX World Championship arena', ratio: 'aspect-[4/3]', grow: true },
  ],
  [
    { src: `${M}/vex/team.png`, alt: 'VEX team 15520X with their robot', caption: 'team 15520X', ratio: 'aspect-square' },
    { src: `${M}/loops/freestyle.jpg`, video: `${M}/loops/freestyle.mp4`, alt: 'Alan swimming freestyle', caption: 'freestyle', ratio: 'aspect-[16/9]' },
    { src: `${M}/swim/medals-rooftop.png`, alt: 'The swim team with their medals on a rooftop', caption: 'with the swim team', ratio: 'aspect-[4/3]' },
  ],
]

function Goes({ go }: { go: Go[] }) {
  return (
    <p className="k-go">
      {go.filter((g) => g.href).map((g) =>
        g.href.startsWith('/') ? (
          <Link key={g.href} href={g.href}>{g.label}</Link>
        ) : (
          <a key={g.href} href={g.href} target="_blank" rel="noopener noreferrer">{g.label}</a>
        ),
      )}
    </p>
  )
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-')

/** A section of the resume: its name and an index of its entries stay on the left while the entries go by. */
function Part({ name, index = [], entry, children }: { name: string; index?: string[]; entry?: string; children: ReactNode }) {
  return (
    <section id={name.toLowerCase()} data-part={name} data-scene className="k-part">
      <div className="k-side">
        <h2>{name}</h2>
        {index.length > 1 && (
          <ul>
            {index.map((n) => (
              <li key={n}><a href={`#${slug(n)}`} aria-current={n === entry ? 'true' : undefined}>{n}</a></li>
            ))}
          </ul>
        )}
      </div>
      <div className="k-entries">{children}</div>
    </section>
  )
}

type EntryProps = { name: string; when?: string; role?: string; what?: string; stat?: string; of?: string; go?: Go[]; children?: ReactNode }

function Entry({ name, when, role, what, stat, of, go, children }: EntryProps) {
  return (
    <article id={slug(name)} data-entry={name} className="k-entry">
      <header>
        <h3>{name}</h3>
        {when && <p className="k-when">{when}</p>}
        {role && <p className="k-role">{role}</p>}
      </header>
      {what && <p className="k-what">{what}</p>}
      {stat && <p className="k-stat"><b>{stat}</b>{of && <span>{of}</span>}</p>}
      {go && <Goes go={go} />}
      {children}
    </article>
  )
}

/** A picture or a clip at its own proportions. */
function Shot({ src, film, alt = '', ar }: { src: string; film?: string; alt?: string; ar: number }) {
  return (
    <div className="k-shot" style={{ '--ar': ar } as CSSProperties}>
      <Image src={src} alt={alt} fill sizes="(min-width: 768px) 68vw, 100vw" />
      {film && <video src={film} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />}
    </div>
  )
}

/** An app in a window over the wallpaper of Notate's film, as every app on the page is. */
function App({ src, film, alt = '' }: { src: string; film?: string; alt?: string }) {
  return (
    <div className="k-shot k-app">
      <Image src={`${M}/dots/frame.webp`} alt="" fill sizes="(min-width: 768px) 68vw, 100vw" />
      <div>
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 60vw, 90vw" />
        {film && <video src={film} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />}
      </div>
    </div>
  )
}

export function Dots() {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const ear = useRef<{ node: AnalyserNode; ctx: AudioContext } | null>(null)
  const [playing, setPlaying] = useState(false)
  const [part, setPart] = useState('')
  const [entry, setEntry] = useState('')
  const [work, setWork] = useState('')
  const [begun, setBegun] = useState(false)

  const toggle = useCallback(() => {
    const a = audio.current!
    if (!a.paused) return a.pause()
    if (!ear.current) {
      const ctx = new AudioContext()
      const node = ctx.createAnalyser()
      node.fftSize = 2048
      node.smoothingTimeConstant = 0.72
      ctx.createMediaElementSource(a).connect(node)
      node.connect(ctx.destination)
      ear.current = { node, ctx }
    }
    void ear.current.ctx.resume()
    a.play().catch(() => setPlaying(false))
  }, [])

  // which section is on the screen, and the clips in view: these work with or without the dots
  useEffect(() => {
    const el = root.current!
    const parts = [...el.querySelectorAll<HTMLElement>('[data-part]')]
    const entries = [...el.querySelectorAll<HTMLElement>('[data-entry]')]
    const works = [...el.querySelectorAll<HTMLElement>('.k-work')]
    const last = (all: HTMLElement[], line = 0.5) => all.filter((s) => s.getBoundingClientRect().top < innerHeight * line).pop()
    const onScroll = () => {
      setBegun(scrollY > innerHeight * 0.4)
      setPart(last(parts)?.dataset.part ?? '')
      setWork(last(works, 0.55)?.id ?? '')
      setEntry(last(entries, 0.72)?.dataset.entry ?? '')
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = new IntersectionObserver((all) => {
      for (const { target, isIntersecting } of all) {
        const film = target as HTMLVideoElement
        if (isIntersecting && !still) void film.play().catch(() => {})
        else film.pause()
      }
    }, { rootMargin: '15% 0px' })
    el.querySelectorAll('video').forEach((v) => seen.observe(v))
    // the pictures in the page come up as dots that grow until they meet
    const grow = new IntersectionObserver((all) => {
      for (const { target, isIntersecting } of all) {
        if (!isIntersecting) continue
        target.classList.add('k-grown')
        grow.unobserve(target)
      }
    }, { threshold: 0.25 })
    if (!still) el.querySelectorAll('.k-shot, figure > div').forEach((f) => {
      f.classList.add('k-sown')
      grow.observe(f)
    })
    return () => {
      removeEventListener('scroll', onScroll)
      seen.disconnect()
      grow.disconnect()
    }
  }, [])

  useEffect(() => {
    const el = root.current!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let field: DotField
    try {
      field = new DotField(canvas.current!, still)
    } catch {
      return // the pictures themselves stay on show
    }
    el.classList.add('k-on')

    const scenes = [...el.querySelectorAll<HTMLElement>('[data-scene]')]
    const run = OPENING.map((s, i): Source => ({ ...s, img: scenes[i].querySelector('img') }))
    const songAt = scenes.findIndex((s) => s.id === 'song')
    const endAt = scenes.length - 1
    const song: Source = { kind: 'spectrum' }
    const workAt = scenes.findIndex((s) => s.classList.contains('k-work'))
    const works = WORK.map((w, i): Source => ({
      kind: 'screen', scrub: !w.code, word: w.code, move: ([0, 2, 1] as const)[i % 3],
      img: scenes[workAt + i].querySelector('img'), film: scenes[workAt + i].querySelector('video'),
    }))
    // him, then the ending, so that the dots of one become the other
    const prizeAt = endAt - 1
    const prizes: Source[] = [
      { kind: 'figure', scrub: true, low: true, stand: 0.23, img: scenes[prizeAt].querySelector('img') },
      { kind: 'figure', reveal: true, move: 1, img: scenes[endAt].querySelector('img') },
    ]
    let now = -1
    let hidden = 0 // when the sheet of dots went out of sight

    const choose = () => {
      const mid = innerHeight * 0.55
      const at = scenes.map((s) => s.getBoundingClientRect())
      let i = 0
      at.forEach((b, n) => { if (b.top <= mid && (n !== songAt || b.bottom > mid)) i = n })
      const u = (mid - at[i].top) / at[i].height
      const through = Math.min(0.999, Math.max(0, u))
      if (i < run.length) field.follow(run, i + through)
      const working = i >= workAt && i < workAt + works.length
      if (working) field.follow(works, i - workAt + through)
      if (i >= prizeAt) field.follow(prizes, i - prizeAt + through)
      if (i === now) return
      now = i
      scenes.forEach((s, n) => s.classList.toggle('k-here', n === i))
      const dots = i < run.length || i === songAt || working || i >= prizeAt
      el.classList.toggle('k-plain', !dots)
      if (i === songAt) field.show(song)
      hidden = dots ? 0 : hidden || performance.now()
    }

    const bins = new Uint8Array(1024)
    let raf = 0
    let was = performance.now()
    let calm = 0
    let lastBeat = 0
    let mean = 0
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - was) / 1000)
      was = t
      const on = ear.current && !audio.current!.paused
      if (on) {
        ear.current!.node.getByteFrequencyData(bins)
        // bands widen as they rise, as notes do
        for (let i = 0; i < BANDS; i++) {
          const lo = Math.floor(2 * 1.17 ** i)
          const hi = Math.max(lo + 1, Math.floor(2 * 1.17 ** (i + 1)))
          let sum = 0
          for (let k = lo; k < hi; k++) sum += bins[k] ?? 0
          const v = Math.pow(sum / (hi - lo) / 255, 2) * (1 + i * 0.03)
          field.spec[i] += (v - field.spec[i]) * 0.45
        }
        const low = (bins[2] + bins[3] + bins[4] + bins[5]) / 1020
        mean += (low - mean) * 0.03
        const hit = Math.max(0, Math.min(1, (low - mean) * 5))
        field.bass += (hit - field.bass) * (hit > field.bass ? 0.7 : 0.12)
        if (hit > 0.45 && t - lastBeat > 330) {
          lastBeat = t
          field.ring()
        }
      } else {
        field.bass *= 0.92
        for (let i = 0; i < BANDS; i++) {
          const v = still ? 0.3 : 0.22 + 0.14 * Math.sin(t / 700 + i * 0.55) + 0.1 * Math.sin(t / 430 - i * 0.9)
          field.spec[i] += (v - field.spec[i]) * 0.08
        }
        // a slow pulse while nothing is playing
        if (t - calm > 5200) {
          calm = t
          if (now === 0 || now === songAt) field.ring()
        }
      }
      el.style.setProperty('--hit', field.bass.toFixed(3))
      if (!hidden || t - hidden < 700) field.draw(t / 1000, dt)
      raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') field.point(e.clientX, e.clientY, true)
    }
    const onLeave = () => field.point(0, 0, false)
    const onTap = (e: PointerEvent) => field.ring(e.clientX, e.clientY)
    const onSize = () => {
      field.resize()
      choose()
    }
    const onHide = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        was = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    choose()
    raf = requestAnimationFrame(frame)
    addEventListener('scroll', choose, { passive: true })
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerdown', onTap, { passive: true })
    addEventListener('resize', onSize)
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', choose)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onTap)
      removeEventListener('resize', onSize)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onHide)
      el.classList.remove('k-on')
    }
  }, [])

  useEffect(() => () => void ear.current?.ctx.close(), [])

  const play = playing ? 'Pause' : 'Play'

  return (
    <div ref={root} className="k">
      <style>{CSS}</style>
      <canvas ref={canvas} aria-hidden className="k-field" />
      <audio ref={audio} src={SONG.audio} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />

      <div className={`k-bar ${part ? 'k-solid' : ''}`}>
        <a href="#top" className={`k-name ${begun ? '' : 'k-off'}`}>{NAME}</a>
        <nav className={`k-parts ${begun ? '' : 'k-off'}`} aria-label="Sections">
          {PARTS.map((p) => (
            <a key={p} href={`#${p.toLowerCase()}`} aria-current={p === part ? 'true' : undefined}>{p}</a>
          ))}
        </nav>
        <button type="button" onClick={toggle} className="k-play" aria-pressed={playing} aria-label={`${play} ${SONG.title}`}>
          <i aria-hidden />
          {play} {SONG.title}
        </button>
      </div>

      {OPENING.map((s, i) => (
        <section key={s.id} id={s.id} data-scene className={`k-scene ${s.scrub ? 'k-long' : ''}`}>
          <div className="k-stage" style={{ '--stand': s.stand } as CSSProperties}>
            {s.src && <Image src={s.src} alt={NAME} fill sizes="(min-width: 768px) 50vw, 100vw" loading={i < 4 ? 'eager' : 'lazy'} />}
            {s.id === 'top' && (
              <div className="k-text">
                <h1>{NAME}</h1>
                <p>Student at Institut Le Rosey, Switzerland</p>
              </div>
            )}
            {s.say && <p className={`k-text k-say ${s.stand! < 0.5 ? 'k-beside' : ''}`}>{s.say}</p>}
          </div>
        </section>
      ))}

      <section id="education" data-part="Education" data-scene className="k-education">
        <h2>Education</h2>
        <h3 className="display">Institut Le Rosey</h3>
        <dl>
          {SCHOOL.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </section>

      <Part name="Experience" entry={entry} index={['Duet', 'Scribe', 'Studious', 'Luduan.ai']}>
        <Entry name="Duet" when="2026 – Present" role="Founder & Developer" what="A piano and violin practice coach that listens while a child plays. Raised GPT-Audio’s error detection rate from 8.5% to 83.0% across 47 known errors." go={goes('project-duet')}>
          <App src={`${M}/projects/duet/practice.jpg`} film={`${M}/projects/duet/practice.mp4`} />
        </Entry>
        <Entry name="Scribe" when="2025 – Present" role="Lead Developer" what="A study app that turns notes into practice questions, interactive diagrams and guided summaries." stat="8,000+" of="users in 27 countries" go={goes('project2')}>
          <App src={`${M}/projects/scribe/simulator-full.jpg`} />
        </Entry>
        <Entry name="Studious" when="September 2023 – Present" role="Lead Developer, team of seven" what="A learning management system that lets teachers set limits on AI assistance for each assignment." go={goes('project1')}>
          <App src={`${M}/projects/studious/newton-black-hole.jpg`} film={`${M}/projects/studious/newton-black-hole.mp4`} />
        </Entry>
        <Entry name="Luduan.ai" when="2025 – 2026" role="Frontend Engineering Intern" what="Rebuilt 25 pages and 39 components for a learning platform serving 30+ U.S. institutions." go={[{ label: 'Visit', href: 'https://luduan.ai' }]} />
      </Part>

      <section id="research" data-part="Research" data-scene className="k-research">
        <h2 className="display">Research</h2>
        <div>
          <header>
            <h3>Pomona College</h3>
            <p>Research Assistant to Prof. Feng Xiao, 2024 – 2026</p>
          </header>
          <p className="k-lead">Fine-tuned and evaluated AI models on multiple GPUs to assess second-language pragmatics.</p>
          {PUBLICATIONS.map((p) => (
            <Line key={p.id} title={p.title} detail={`${p.authors} ${p.venue}`} right={`${p.status}, ${p.date}`} />
          ))}
        </div>
      </section>

      <section id="projects" data-part="Projects" className="k-projects">
        <div className="k-index">
          <h2>Projects</h2>
          <ul>
            {WORK.map((w) => (
              <li key={w.name}><a href={`#${slug(w.name)}`} aria-current={slug(w.name) === work ? 'true' : undefined} className="display">{w.name}</a></li>
            ))}
          </ul>
        </div>
        {WORK.map((w) => (
          <article key={w.name} id={slug(w.name)} data-scene className="k-scene k-work">
            <div className="k-stage">
              {w.src && <Image src={w.src} alt={w.alt!} fill sizes="(min-width: 768px) 60vw, 100vw" />}
              {w.film && <video src={w.film} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />}
              <div className="k-text">
                <h3 className="display">{w.name}</h3>
                {w.role && <p className="k-role">{w.role}</p>}
                <p className="k-what">{w.what}</p>
                <Goes go={w.go} />
              </div>
            </div>
          </article>
        ))}
      </section>

      <section id="activities" data-part="Activities" data-scene className="k-activities">
        <Drift text="build — compete — research — play —" className="py-6 md:py-10" />
        <h2 className="k-sr">Activities</h2>

        <div className="k-music">
          <h3>Music</h3>
          <p className="display-soft max-w-[24ch] text-[clamp(2rem,4.4vw,4.5rem)]">{MUSIC_INTRO}</p>
        </div>
        <Media src={`${M}/site/banner.jpg`} alt="Alan Shen performing violin on stage" ratio="aspect-[4/5] md:aspect-[21/9]" position="35% center" travel={0.16} sizes="100vw" />
        <div className="k-three">
          <Media src={`${M}/music/violin-performance.png`} alt="Alan playing violin on a dark stage" caption="solo" ratio="aspect-[4/5]" position="35% center" sizes="33vw" />
          <Media src={`${M}/music/orchestra-ensemble.jpg`} alt="Alan with the orchestra ensemble" caption="orchestra" ratio="aspect-[4/5]" sizes="33vw" />
          <Media src={`${M}/music/violin-group.png`} alt="Close-up of Alan playing violin" caption="playing violin" ratio="aspect-[4/5]" position="13% center" zoom={1.2} sizes="33vw" />
        </div>
        <div id="song" data-scene className="k-song">
          <div>
            <h4 className="display">{SONG.title}</h4>
            <p className="k-role">Single, written and performed as {SONG.artist}</p>
            <button type="button" onClick={toggle} className="k-start">{play}</button>
            <Goes go={SONG.links.slice(0, 2).map((l) => ({ label: l.label, href: l.href }))} />
          </div>
        </div>
        <div className="k-ink">
          <Shot src={`${M}/dots/inkform.jpg`} film={`${M}/dots/inkform.mp4`} alt="Inkform in performance" ar={1.54} />
          <div>
            <h4>Inkform</h4>
            <p className="k-role">Music and technology</p>
            <Goes go={[{ label: 'Read more', href: '/music-technology' }]} />
          </div>
        </div>

        <div className="k-sport">
          <div>
            <h3>Robotics</h3>
            <p className="k-role">Engineer and programmer, VEX team 15520X, September 2025 – Present</p>
            <p className="k-what">Excellence Award at Alpine Robo Games 2026, qualifying for the World Championship.</p>
          </div>
          <div>
            <h3>Swimming</h3>
            <p className="k-role">Le Rosey swim team, September 2023 – Present</p>
            <p className="k-what">{SWIM_MEDAL_TOTAL} medals, team MVP three times and one school record.</p>
          </div>
        </div>
        <Masonry columns={WALL} />

        <div className="k-service">
          <h3>Service</h3>
          <Media src={`${M}/service/romania-housing.png`} alt="Volunteers wearing hard hats at a housing construction site near Oradea, Romania" caption="with the housing volunteers near Oradea, Romania, 2025" ratio="aspect-[16/9] md:aspect-[21/8]" sizes="100vw" />
          <div className="mt-8">
            {VOLUNTEERING.map((v) => (
              <Line key={v.id} date={`${v.start} – ${v.end}`} title={v.organization} detail={SERVICE[v.id]} />
            ))}
          </div>
        </div>
      </section>

      <section id="awards" data-part="Awards" className="k-awards">
        <div data-scene className="k-scene k-long">
          <div className="k-stage" style={{ '--stand': 0.03 } as CSSProperties}>
            <Image src={`${M}/dots/win.webp`} alt="Alan with his HackHarvard China medal and certificate" fill sizes="(min-width: 768px) 50vw, 100vw" />
            <div className="k-text">
              <h2>Awards</h2>
              <ul>
                {HONOURS.map(([title, note, result]) => (
                  <li key={title}><span>{title}<small>{note}</small></span><i aria-hidden /><b>{result}</b></li>
                ))}
              </ul>
              <Goes go={[{ label: 'Full record', href: '/path' }]} />
            </div>
          </div>
        </div>
      </section>

      <section id="contact" data-part="Contact" data-scene className="k-scene k-end">
        <div className="k-stage">
          <Image src={`${M}/cutouts/violinist.png`} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" />
          <div className="k-text">
            <h2 className="k-sr">Contact</h2>
            <a href={`mailto:${EMAIL}`} className="display k-last">Say hello.</a>
            <p className="k-go">
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              {SOCIAL_LINKS.slice(0, 2).map((l) => (
                <a key={l.label} href={l.link} target="_blank" rel="noopener noreferrer">{l.label}</a>
              ))}
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

const CSS = `
.k { --red: #ff2a1f; --color-bg: #000; --color-bg-elevated: #141414; --color-ink: #f4f4f4; --color-ink-soft: #c6c6c6; --color-ink-faint: #a8a8a8; --color-line: #3c3c3c; --color-mist: #111; --gut: max(20px, 3.2vw); position: relative; z-index: 0; background: #000; color: #f4f4f4; font-family: var(--font-isans), system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  /* the old site's small labels, a little larger here */
.k .label { font-size: 1rem; }
.k ::selection { background: var(--red); color: #fff; }
.k a, .k button { color: inherit; }
.k :focus-visible { outline: 2px solid var(--red); outline-offset: 5px; border-radius: 4px; }
.k-field { position: fixed; inset: 0; width: 100%; height: 100%; height: 100lvh; z-index: 0; pointer-events: none; opacity: 0; transition: opacity .6s; }
.k-on .k-field { opacity: 1; }
.k-on.k-plain .k-field { opacity: 0; }

.k-bar { position: fixed; z-index: 5; inset: 0 0 auto; padding: max(12px, 1.7svh) var(--gut); display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; font-size: 1rem; font-weight: 500; }
/* a hair short of solid: behind a solid bar Chromium stops repainting as tall a strip at the foot of the canvas */
.k-bar.k-solid { background: #000000fc; }
.k-bar a, .k-play { padding: .5rem 0; }
.k-name, .k-parts { transition: opacity .3s, visibility .3s; }
.k-off { opacity: 0; visibility: hidden; }
.k-parts { display: flex; gap: 1.7rem; }
.k-parts a { opacity: .65; transition: opacity .3s; }
.k-parts a:hover, .k-parts a[aria-current] { opacity: 1; }
.k-parts a[aria-current] { box-shadow: inset 0 -2px var(--red); }
.k-play { display: flex; align-items: center; gap: .7rem; cursor: pointer; }
.k-play i { width: 11px; height: 11px; border-radius: 50%; background: var(--red); transform: scale(calc(1 + var(--hit, 0) * 1.3)); }

/* the opening and the ending: words over the dots. The cutouts only feed the dots, and stand here if a browser cannot draw them */
.k-scene { position: relative; height: 150svh; }
.k-long { height: 230svh; }
.k-end { height: 200svh; }
.k-stage { position: sticky; top: 0; height: 100svh; overflow: hidden; }
.k-stage img { object-fit: contain; object-position: calc(var(--stand, .8) * 100%) 100%; padding-top: 8svh; }
.k-on .k-stage img { visibility: hidden; }
.k-text { position: absolute; left: var(--gut); right: var(--gut); bottom: max(5svh, 28px); }
.k-on .k-text { position: fixed; opacity: 0; visibility: hidden; transition: opacity .25s, visibility .25s; }
.k-on .k-here .k-text { opacity: 1; visibility: visible; transition: opacity .6s .25s, visibility 0s .25s; }
.k-side h2, .k-stat b, .k-activities > div:first-child .display { font-family: var(--font-doto), monospace; font-weight: 900; font-variation-settings: 'ROND' 100; letter-spacing: -.045em; line-height: .9; }
.k h1 { font-size: clamp(3.2rem, 6.4vw, 7.4rem); font-weight: 600; letter-spacing: -.05em; line-height: .95; }
.k h1 + p { margin-top: 1rem; font-size: clamp(1.05rem, 1.3vw, 1.35rem); color: #d8d8d8; }
.k .k-say { right: auto; width: 47vw; font-size: clamp(2rem, 4.1vw, 5rem); font-weight: 500; line-height: 1.04; letter-spacing: -.035em; text-wrap: balance; }
.k .k-beside { left: 55vw; width: 41vw; }
.k .k-last { display: block; line-height: 1.06; font-size: min(18vw, 40svh); margin-left: -.03em; transition: color .3s; }
.k-last:hover { color: var(--red) !important; }
.k-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* the sections: each has its own face */
.k > section:not(.k-scene) { position: relative; scroll-margin-top: 3.4rem; }
.k-education, .k-service { background: #000; }
.k h3, .k h4 { font-weight: 600; letter-spacing: -.035em; line-height: 1.05; text-wrap: balance; }
.k h3.display, .k h4.display { font-weight: 500; letter-spacing: -.045em; line-height: .86; }

.k-education { padding: 6rem var(--gut) 22svh; }
.k-education h2, .k-index h2 { font-size: clamp(1.3rem, 1.8vw, 2rem); font-weight: 500; letter-spacing: -.02em; color: var(--red); }
.k-education h3 { margin: 1.2rem 0 0 -.04em; font-size: clamp(3.9rem, 13.6vw, 16rem); }
.k-education dl { margin-top: 5svh; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem 2rem; }
.k-education dt { color: #a8a8a8; }
.k-education dd { margin-top: .2rem; font-size: clamp(1.1rem, 1.4vw, 1.5rem); line-height: 1.3; }

.k-research { --color-ink: #0e0e0d; --color-ink-soft: #45453f; --color-ink-faint: #63635d; --color-line: #c9c9c2; background: #f4f4f1; color: #0e0e0d; padding: 7rem var(--gut) 16svh; display: grid; grid-template-columns: 5fr 7fr; gap: 3rem; }
.k-research h2 { font-size: clamp(4rem, 9.4vw, 11rem); margin-left: -.04em; }
.k-research h3 { font-size: clamp(1.5rem, 2vw, 2.3rem); }
.k-research header p { margin-top: .3rem; font-size: 1.15rem; }
.k-lead { margin: 2rem 0 4rem; font-size: clamp(1.6rem, 2.7vw, 3.1rem); line-height: 1.12; letter-spacing: -.03em; }

/* the names stay put while the dots draw one project after another beside them */
.k > section.k-projects { scroll-margin-top: -75svh; }
.k-index { position: sticky; z-index: 1; top: 0; height: 100svh; margin-bottom: -100svh; padding: 13svh var(--gut) 0; pointer-events: none; }
.k-index ul { margin-top: 2.2svh; }
.k-index a { display: inline-block; pointer-events: auto; font-size: min(5.2vw, 8.6svh); font-weight: 500; letter-spacing: -.045em; line-height: 1.04; margin-left: -.03em; opacity: .38; transition: opacity .3s; }
.k-index a:hover, .k-index a[aria-current] { opacity: 1; }
.k-work { height: 130svh; scroll-margin-top: -42svh; }
.k-index + .k-work { height: 170svh; scroll-margin-top: -75svh; }
.k-work .k-stage img { object-position: 100% 50%; padding: 12svh var(--gut) 8svh 39vw; }
.k-work video { position: absolute; top: 0; left: 0; width: 1px; height: 1px; opacity: 0; }
.k-work .k-text { right: auto; width: 31vw; z-index: 2; }
.k-work .k-text h3 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.k-work .k-what { font-size: clamp(1.05rem, 1.35vw, 1.5rem); text-wrap: pretty; }
/* these follow a picture drawn by the dots, and cover it as they come up */
.k-activities > .k-sr + .k-music, .k-activities > div:first-child { background: #000; }

.k-music { padding: 12svh var(--gut) 9svh; }
.k-music h3, .k-sport h3, .k-service h3 { font-size: clamp(2.2rem, 4vw, 4.6rem); }
.k-music h3 { margin-bottom: 1.6rem; }
.k-three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 12px var(--gut) 0; background: #000; }
.k-song { height: 118svh; display: flex; align-items: end; }
/* the dots stand behind the page, so words that pass over them carry their own black */
.k-song > div { flex: 1; padding: 14svh var(--gut) 0; background: linear-gradient(#0000, #000 14svh); }
.k .k-song h4 { line-height: 1.06; font-size: clamp(4rem, 11vw, 13rem); margin-left: -.04em; }
.k-ink { background: #000; padding: 20svh var(--gut) 0; display: grid; grid-template-columns: 62vw 1fr; gap: 3vw; align-items: center; }
.k-ink h4 { font-size: clamp(2rem, 3.4vw, 4rem); }
.k-sport { padding: 24svh var(--gut) 7svh; display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }
.k-sport + div { padding: 0 var(--gut); }
.k-service { padding: 22svh var(--gut) 20svh; }
.k-service h3 { margin-bottom: 1.8rem; text-align: right; }

.k > section.k-awards { scroll-margin-top: -45svh; }
.k-awards .k-text { left: 47vw; bottom: auto; top: 50%; transform: translateY(-47%); }
.k-awards h2 { font-size: clamp(1.3rem, 1.8vw, 2rem); font-weight: 500; letter-spacing: -.02em; color: var(--red); margin-bottom: 1.6svh; }
.k-awards li { display: flex; align-items: baseline; gap: .9rem; padding: min(.95svh, .7rem) 0; font-size: clamp(1.05rem, min(1.5vw, 2.7svh), 1.8rem); font-weight: 500; line-height: 1.25; letter-spacing: -.02em; }
.k-awards small { display: block; font-size: clamp(.95rem, min(1.05vw, 1.9svh), 1.2rem); font-weight: 400; letter-spacing: 0; color: #b4b4b4; }
.k-awards li i { flex: 1; min-width: 1.5rem; height: 5px; background: radial-gradient(circle, #8a8a8a 1.2px, #0000 1.7px) 0 0 / 8px 5px repeat-x; }
.k-awards b { font-weight: 600; }

/* dots in the page itself: the rules, and the pictures as they arrive */
.k .border-line { border-top: 0; background: radial-gradient(circle, var(--color-ink-faint) 1.2px, #0000 1.7px) 0 0 / 8px 5px repeat-x; }
@property --grow { syntax: '<length>'; inherits: false; initial-value: 11px; }
.k-sown { --grow: 1px; -webkit-mask: radial-gradient(circle, #000 var(--grow), #0000 calc(var(--grow) + .7px)) 50% 50% / 11px 11px; mask: radial-gradient(circle, #000 var(--grow), #0000 calc(var(--grow) + .7px)) 50% 50% / 11px 11px; }
.k-grown { --grow: 9px; transition: --grow 1.5s cubic-bezier(.45, 0, .3, 1); }

/* the resume */
.k-part { position: relative; display: grid; grid-template-columns: 27vw minmax(0, 1fr); padding: 0 var(--gut) 24svh; scroll-margin-top: 4.5rem; }
.k-part::before { content: ''; grid-column: 1 / -1; height: 5px; background: radial-gradient(circle, #a8a8a8 1.2px, #0000 1.7px) 0 0 / 8px 5px repeat-x; margin-bottom: 4.5svh; }
.k-side { z-index: 1; position: sticky; top: calc(4.5rem + 4.5svh); align-self: start; }
.k-side h2 { font-size: 3.7vw; }
.k-side ul { margin-top: 1.5rem; display: grid; gap: .1rem; justify-items: start; font-size: 1.1rem; }
.k-side a { display: block; padding: .3rem 0; opacity: .6; transition: opacity .3s; }
.k-side a:hover, .k-side a[aria-current] { opacity: 1; }
.k-side a[aria-current] { box-shadow: inset 0 -2px var(--red); }
.k-entry { scroll-margin-top: calc(4.5rem + 4.5svh); }
.k-entries { display: grid; gap: 17svh; }
.k-entry header { display: grid; grid-template-columns: 1fr auto; align-items: baseline; column-gap: 2rem; }
.k-part h3 { font-size: clamp(1.9rem, 3.3vw, 3.9rem); font-weight: 600; line-height: 1.05; letter-spacing: -.035em; text-wrap: balance; }
.k-when, .k-role { font-size: clamp(1.05rem, 1.3vw, 1.4rem); line-height: 1.4; }
.k-role { margin-top: .5rem; grid-column: 1 / -1; }
.k-what { margin-top: .9rem; max-width: 44ch; font-size: clamp(1.15rem, 1.55vw, 1.7rem); line-height: 1.35; color: #d8d8d8; }
.k-stat { margin-top: 2.2rem; display: flex; flex-wrap: wrap; align-items: baseline; gap: .5rem 1.2rem; font-size: clamp(1.05rem, 1.3vw, 1.4rem); }
.k-stat b { font-size: clamp(3.2rem, 6.2vw, 7.4rem); white-space: nowrap; }
.k-go { margin-top: 1rem; display: flex; flex-wrap: wrap; gap: .3rem 1.5rem; font-size: 1.05rem; }
.k-go a { padding: .45rem 0; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .35em; text-decoration-color: #ffffff70; transition: text-decoration-color .2s; }
.k-go a:hover { text-decoration-color: var(--red); }
.k-shot { position: relative; aspect-ratio: var(--ar); overflow: hidden; }
.k-app { --ar: 1612 / 1080; }
.k-app > div { position: absolute; left: 5.58%; top: 8.43%; width: 88.83%; height: 83.24%; border-radius: .75% / 1.2%; overflow: hidden; }
.k-entry .k-shot { margin-top: 2.2rem; }
.k-shot img, .k-shot video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.k-start { margin-top: 1.4rem; min-width: 8.5rem; padding: .85rem 1.8rem; border-radius: 99px; background: var(--red); color: #fff !important; font-size: 1.15rem; font-weight: 600; cursor: pointer; transform: scale(calc(1 + var(--hit, 0) * .05)); }

@media (max-width: 767px) {
  .k-bar { font-size: .95rem; flex-wrap: wrap; row-gap: 0; }
  .k-parts { order: 3; width: 100%; }
  .k-parts:not(:has([aria-current])), .k-parts a:not([aria-current]) { display: none; }
  .k-part { display: block; padding-bottom: 16svh; scroll-margin-top: 6rem; }
  .k-side { position: static; margin-bottom: 5svh; }
  .k-side ul { display: none; }
  .k-side h2 { font-size: 13.5vw; }
  .k-entries { gap: 12svh; }
  .k-entry header { grid-template-columns: 1fr; }
  .k-when { order: 3; }
  .k .k-say { left: var(--gut); right: var(--gut); width: auto; top: 10svh; bottom: auto; font-size: min(8.2vw, 4.2svh); }
  .k-education dl { grid-template-columns: 1fr 1fr; }
  .k-research, .k-ink, .k-sport { grid-template-columns: minmax(0, 1fr); }
  .k-research h2 { font-size: 21vw; }
  .k-sport { gap: 2.5rem; }
  /* the menu bar already says which section this is */
  .k-index, .k-awards h2 { position: absolute; width: 1px; height: 1px; margin: 0; padding: 0; overflow: hidden; clip-path: inset(50%); }
  .k-index ul { display: none; }
  .k-work .k-stage img { object-position: 50% 30%; padding: 12svh 5vw 40svh; }
  .k-work .k-text { right: var(--gut); width: auto; }
  .k-work .k-text h3 { position: static; width: auto; height: auto; clip-path: none; overflow: visible; font-size: 15vw; margin-bottom: 1rem; }
  .k-awards .k-text { left: var(--gut); top: 11.5svh; transform: none; }
  .k-awards li { padding: .42svh 0; font-size: clamp(.95rem, 2.1svh, 1.15rem); gap: .6rem; }
  .k-awards small { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .k-on .k-text, .k-on .k-here .k-text, .k-field { transition: none; }
  .k-play i, .k-start { transform: none; }
}
`
