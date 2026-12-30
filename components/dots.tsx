'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { EMAIL, MUSIC_RELEASES, NAME, PROJECTS, SOCIAL_LINKS, SWIM_MEDAL_TOTAL } from '@/app/data'
import { BANDS, DotField, ramp, type Source } from './dots-field'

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
  { id: 'a1', kind: 'figure', scrub: true, stand: 0.62, src: `${M}/dots/stage.webp`, move: 0, say: 'This is the part people see.' },
  { id: 'a2', kind: 'figure', scrub: true, stand: 0.46, src: `${M}/cutouts/soloist.png`, move: 1 },
  { id: 'a3', kind: 'figure', scrub: true, stand: 0.6, src: `${M}/dots/blazer.webp`, move: 2 },
  { id: 'a4', kind: 'figure', scrub: true, bright: true, stand: 0.45, src: `${M}/cutouts/win.png`, move: 0 },
  { id: 'practice', kind: 'blank', move: 1, say: 'The rest is practice.' },
]

const PARTS = ['Education', 'Experience', 'Research', 'Projects', 'Activities', 'Awards', 'Contact']

const AWARDS = [
  { name: 'USACO Gold', place: 'Perfect score of 1,000/1,000 in Silver', year: '2026' },
  { name: 'HackMIT China', place: '3rd in Education, Outstanding Impact Award, for Nomad', year: '2026' },
  { name: 'Empower 3.0 Hackathon', place: '3rd in the Coding track, for Hive', year: '2025' },
  { name: 'HackHarvard China', place: '1st overall, for Scribe', year: '2025' },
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

/** A picture or a clip at its own proportions; `w` is how much of the column it takes. */
function Shot({ src, film, alt = '', ar, w = 100 }: { src: string; film?: string; alt?: string; ar: number; w?: number }) {
  return (
    <div className="k-shot" style={{ '--ar': ar, '--w': `${w}%` } as CSSProperties}>
      <Image src={src} alt={alt} fill sizes={`(min-width: 768px) ${Math.round(w * 0.68)}vw, 100vw`} />
      {film && <video src={film} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />}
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
    const last = (all: HTMLElement[], line = 0.5) => all.filter((s) => s.getBoundingClientRect().top < innerHeight * line).pop()
    const onScroll = () => {
      setBegun(scrollY > innerHeight * 0.4)
      setPart(last(parts)?.dataset.part ?? '')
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
    return () => {
      removeEventListener('scroll', onScroll)
      seen.disconnect()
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
    const end: Source = { kind: 'figure', reveal: true, img: scenes[endAt].querySelector('img') }
    let now = -1
    let hidden = 0 // when the sheet of dots went out of sight

    const choose = () => {
      const mid = innerHeight * 0.55
      const at = scenes.map((s) => s.getBoundingClientRect())
      let i = 0
      at.forEach((b, n) => { if (b.top <= mid && (n !== songAt || b.bottom > mid)) i = n })
      const u = (mid - at[i].top) / at[i].height
      if (i < run.length) field.follow(run, i + Math.min(0.999, Math.max(0, u)))
      if (i === endAt) field.scrub = ramp(u, 0.34, 0.68)
      if (i === now) return
      now = i
      scenes.forEach((s, n) => s.classList.toggle('k-here', n === i))
      const dots = i < run.length || i === songAt || i === endAt
      el.classList.toggle('k-plain', !dots)
      if (i === songAt) field.show(song)
      if (i === endAt) field.show(end)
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
          if (now === 0 || now === OPENING.length - 1 || now === songAt) field.ring()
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
          <div className="k-stage">
            {s.src && <Image src={s.src} alt={NAME} fill sizes="(min-width: 768px) 50vw, 100vw" loading={i < 4 ? 'eager' : 'lazy'} />}
            {s.id === 'top' && (
              <div className="k-text k-open">
                <h1>{NAME}</h1>
                <p>Education software, AI research and music</p>
              </div>
            )}
            {s.say && <p className={`k-text k-say ${s.kind === 'blank' ? 'k-open' : ''}`}>{s.say}</p>}
          </div>
        </section>
      ))}

      <Part name="Education">
        <Entry name="Institut Le Rosey" when="Expected June 2027" role="International Baccalaureate Diploma Programme" what="Math AA HL, Physics HL, Computer Science HL" />
      </Part>

      <Part name="Experience" entry={entry} index={['Duet', 'Scribe', 'Studious', 'Luduan.ai']}>
        <Entry name="Duet" when="2026 – Present" role="Founder & Developer" what="A piano and violin practice coach that listens while a child plays." stat="8.5% → 83%" of="error detection rate, across 47 known errors" go={goes('project-duet')}>
          <Shot src={`${M}/projects/duet/practice.jpg`} film={`${M}/projects/duet/practice.mp4`} ar={1.6} />
        </Entry>
        <Entry name="Scribe" when="2025 – Present" role="Lead Developer" what="A study app that turns notes into practice questions, interactive diagrams and guided summaries." stat="8,000+" of="users in 27 countries" go={goes('project2')}>
          <Shot src={`${M}/projects/scribe/simulator-full.jpg`} ar={1.6} w={78} />
        </Entry>
        <Entry name="Studious" when="September 2023 – Present" role="Lead Developer, team of seven" what="A learning management system that lets teachers set limits on AI assistance for each assignment." go={goes('project1')}>
          <Shot src={`${M}/projects/studious/newton-black-hole.jpg`} film={`${M}/projects/studious/newton-black-hole.mp4`} ar={1.6} />
        </Entry>
        <Entry name="Luduan.ai" when="2025 – 2026" role="Frontend Engineering Intern" what="Rebuilt 25 pages and 39 components for a learning platform." stat="30+" of="U.S. institutions served" go={[{ label: 'Visit', href: 'https://luduan.ai' }]} />
      </Part>

      <Part name="Research">
        <Entry name="Pomona College" when="2024 – 2026" role="Research Assistant to Prof. Feng Xiao" what="Fine-tuned and evaluated AI models to assess second-language pragmatics. Presented at CALICO 2025 and co-authored a forthcoming Cambridge University Press chapter." />
      </Part>

      <Part name="Projects" entry={entry} index={['Notate', 'Compiler & Interpreter']}>
        <Entry name="Notate" when="June 2026 – Present" role="AI music composition tool" what="Lets musicians trade four-bar phrases with the model in a browser." stat="44.3M" of="parameters, trained on two NVIDIA H100 GPUs" go={goes('project-notate')}>
          <Shot src={`${M}/music-technology/wenda/blossoms.webp`} film={`${M}/music-technology/wenda/performance.mp4#t=40`} ar={1.493} w={78} />
        </Entry>
        <Entry name="Compiler & Interpreter" role="C++ / C" what="An optimizing compiler: a recursive parser, interpreter and C code generator around a shared abstract syntax tree." go={[{ label: 'Source code', href: 'https://github.com/alanshen27/brainfuck' }]} />
      </Part>

      <Part name="Activities" entry={entry} index={['Violin and piano', 'Songwriting', 'Inkform', 'VEX Robotics', 'Swimming', 'Casa Draga Casa']}>
        <Entry name="Violin and piano" role="ABRSM Grade 8 in both" what="Selected three times as an orchestra soloist from approximately 200 students.">
          <Shot src={`${M}/music/orchestra-hall.jpg`} alt="The orchestra in the concert hall" ar={1.5} />
        </Entry>
        <div id="song" data-scene className="k-song">
          <Entry name="Songwriting" role={`${SONG.title}, single`}>
            <button type="button" onClick={toggle} className="k-start">{play}</button>
            <Goes go={SONG.links.slice(0, 2).map((l) => ({ label: l.label, href: l.href }))} />
          </Entry>
        </div>
        <Entry name="Inkform" role="Music and technology" go={[{ label: 'Read more', href: '/music-technology' }]}>
          <Shot src={`${M}/dots/inkform.jpg`} film={`${M}/dots/inkform.mp4`} ar={1.54} w={78} />
        </Entry>
        <Entry name="VEX Robotics" when="September 2025 – Present" role="Engineer & Programmer, team 15520X" what="Excellence Award at Alpine Robo Games 2026, qualifying for the World Championship.">
          <div className="k-pair">
            <Shot src={`${M}/loops/driver.jpg`} film={`${M}/vex/driver.mp4`} alt="The robot on the field" ar={1.333} w={50} />
            <Shot src={`${M}/vex/worlds-arena.jpeg`} alt="The World Championship arena" ar={1.333} w={50} />
          </div>
        </Entry>
        <Entry name="Swimming" when="September 2023 – Present" role="Le Rosey swim team" stat={String(SWIM_MEDAL_TOTAL)} of="medals, and team MVP three times">
          <Shot src={`${M}/loops/freestyle.jpg`} film={`${M}/loops/freestyle.mp4`} ar={1.778} />
        </Entry>
        <Entry name="Casa Draga Casa" when="March – June 2025" role="Student volunteer" what="Helped build homes with ten classmates near Oradea, Romania.">
          <Shot src={`${M}/service/romania-housing.png`} alt="The volunteers on the building site" ar={1.778} w={78} />
        </Entry>
      </Part>

      <Part name="Awards">
        <ul className="k-awards">
          {AWARDS.map((a) => (
            <li key={a.name}>
              <h3>{a.name}</h3>
              <p className="k-when">{a.year}</p>
              <p className="k-role">{a.place}</p>
            </li>
          ))}
        </ul>
        <Shot src={`${M}/hackathons/hackharvard-china-team.jpg`} alt="The Scribe team on stage at HackHarvard China" ar={1.5} />
        <Goes go={[{ label: 'Full record', href: '/path' }]} />
      </Part>

      <section id="contact" data-part="Contact" data-scene className="k-scene k-end">
        <div className="k-stage">
          <Image src={`${M}/cutouts/violinist.png`} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" />
          <div className="k-text">
            <h2 className="k-last">{NAME}</h2>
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
.k { --red: #ff2a1f; --gut: max(20px, 3.2vw); position: relative; z-index: 0; background: #000; color: #f4f4f4; font-family: var(--font-isans), system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.k ::selection { background: var(--red); color: #fff; }
.k a, .k button { color: inherit; }
.k :focus-visible { outline: 2px solid var(--red); outline-offset: 5px; border-radius: 4px; }
.k-field { position: fixed; inset: 0; width: 100%; height: 100%; height: 100lvh; z-index: 0; pointer-events: none; opacity: 0; transition: opacity .6s; }
.k-on .k-field { opacity: 1; }
.k-on.k-plain .k-field { opacity: 0; }

.k-bar { position: fixed; z-index: 5; inset: 0 0 auto; padding: max(12px, 1.7svh) var(--gut); display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; font-size: 1rem; font-weight: 500; }
.k-bar.k-solid { background: #000; }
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
.k-stage img { object-fit: contain; object-position: 80% 50%; }
.k-on .k-stage img { visibility: hidden; }
.k-text { position: absolute; left: var(--gut); right: var(--gut); bottom: max(5.5svh, 28px); }
.k-on .k-text { position: fixed; opacity: 0; visibility: hidden; transition: opacity .25s, visibility .25s; }
.k-on .k-here .k-text { opacity: 1; visibility: visible; transition: opacity .6s .25s, visibility 0s .25s; }
.k-open { inset: 0; display: grid; place-content: center; text-align: center; }
.k h1, .k-last, .k-part h2, .k-stat b { font-family: var(--font-doto), monospace; font-weight: 900; font-variation-settings: 'ROND' 100; letter-spacing: -.045em; line-height: .9; }
.k h1 { font-size: clamp(3rem, 5.6vw, 6.5rem); }
.k-open p { margin-top: 1.3rem; font-size: clamp(1.05rem, 1.3vw, 1.35rem); color: #d8d8d8; }
.k-say { font-size: clamp(1.9rem, 4vw, 4.6rem); font-weight: 600; line-height: 1.04; letter-spacing: -.035em; }
.k-last { font-size: min(15.5vw, 38svh); margin-left: -.03em; }

/* the resume */
.k-part { position: relative; display: grid; grid-template-columns: 27vw minmax(0, 1fr); padding: 0 var(--gut) 24svh; scroll-margin-top: 4.5rem; }
.k-part::before { content: ''; grid-column: 1 / -1; height: 1px; background: #ffffff59; margin-bottom: 4.5svh; }
.k-side { z-index: 1; position: sticky; top: calc(4.5rem + 4.5svh); align-self: start; }
.k-part h2 { font-size: 3.7vw; }
.k-side ul { margin-top: 1.5rem; display: grid; gap: .1rem; justify-items: start; font-size: 1.1rem; }
.k-side a { display: block; padding: .3rem 0; opacity: .6; transition: opacity .3s; }
.k-side a:hover, .k-side a[aria-current] { opacity: 1; }
.k-side a[aria-current] { box-shadow: inset 0 -2px var(--red); }
.k-entry { scroll-margin-top: calc(4.5rem + 4.5svh); }
.k-entries { display: grid; gap: 17svh; }
.k-entry header, .k-awards li { display: grid; grid-template-columns: 1fr auto; align-items: baseline; column-gap: 2rem; }
.k-part h3 { font-size: clamp(1.9rem, 3.3vw, 3.9rem); font-weight: 600; line-height: 1.05; letter-spacing: -.035em; text-wrap: balance; }
.k-when, .k-role { font-size: clamp(1.05rem, 1.3vw, 1.4rem); line-height: 1.4; }
.k-role { margin-top: .5rem; grid-column: 1 / -1; }
.k-what { margin-top: .9rem; max-width: 44ch; font-size: clamp(1.15rem, 1.55vw, 1.7rem); line-height: 1.35; color: #d8d8d8; }
.k-stat { margin-top: 2.2rem; display: flex; flex-wrap: wrap; align-items: baseline; gap: .5rem 1.2rem; font-size: clamp(1.05rem, 1.3vw, 1.4rem); }
.k-stat b { font-size: clamp(3.2rem, 6.2vw, 7.4rem); white-space: nowrap; }
.k-go { margin-top: 1rem; display: flex; flex-wrap: wrap; gap: .3rem 1.5rem; font-size: 1.05rem; }
.k-go a { padding: .45rem 0; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .35em; text-decoration-color: #ffffff70; transition: text-decoration-color .2s; }
.k-go a:hover { text-decoration-color: var(--red); }
.k-shot { position: relative; width: var(--w); aspect-ratio: var(--ar); overflow: hidden; }
.k-entry .k-shot { margin-top: 2.2rem; }
.k-shot img, .k-shot video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.k-pair { display: flex; gap: 12px; }
.k-song { min-height: 92svh; display: flex; align-items: end; }
/* the dots stand behind the page, so words that pass over them carry their own black */
.k-song .k-entry { flex: 1; margin: 0 calc(var(--gut) * -1) 0 calc(-27vw - var(--gut)); padding: 12svh var(--gut) 0 calc(27vw + var(--gut)); background: linear-gradient(#0000, #000 12svh); }
.k-part:has(+ .k-end) { background: #000; }
.k-awards { display: grid; gap: 4.5svh; }
.k-start { margin-top: 1.4rem; min-width: 8.5rem; padding: .85rem 1.8rem; border-radius: 99px; background: var(--red); color: #fff !important; font-size: 1.15rem; font-weight: 600; cursor: pointer; transform: scale(calc(1 + var(--hit, 0) * .05)); }

@media (max-width: 767px) {
  .k-bar { font-size: .95rem; flex-wrap: wrap; row-gap: 0; }
  .k-parts { order: 3; width: 100%; }
  .k-parts:not(:has([aria-current])), .k-parts a:not([aria-current]) { display: none; }
  .k-part { display: block; padding-bottom: 16svh; scroll-margin-top: 6rem; }
  .k-side { position: static; margin-bottom: 5svh; }
  .k-side ul { display: none; }
  .k-part h2 { font-size: 13.5vw; }
  .k-entries { gap: 12svh; }
  .k-entry header, .k-awards li { grid-template-columns: 1fr; }
  .k-when { order: 3; }
  .k-shot { width: 100%; }
  .k-song .k-entry { margin-left: calc(var(--gut) * -1); padding-left: var(--gut); }
  .k-pair { display: grid; }
  .k-pair .k-shot + .k-shot { margin-top: 0; }
  .k-say:not(.k-open) { top: 10svh; bottom: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .k-on .k-text, .k-on .k-here .k-text, .k-field { transition: none; }
  .k-play i, .k-start { transform: none; }
}
`
