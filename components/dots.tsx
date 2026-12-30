'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { EMAIL, MUSIC_RELEASES, NAME, PROJECTS, SOCIAL_LINKS, SWIM_MEDAL_TOTAL } from '@/app/data'
import { BANDS, DotField, ramp, type Source } from './dots-field'

const project = (id: string) => PROJECTS.find((p) => p.id === id)!
const SONG = MUSIC_RELEASES[0]

type Go = { label: string; href: string }
type Scene = {
  id: string
  /** the part of the resume it belongs to */
  part?: string
  /** what is on the screen: dots, a photo or app shown plainly, or a big word */
  kind: Source['kind'] | 'photo' | 'word'
  img?: string
  film?: string
  word?: string
  /** width over height, for a picture that does not fill the screen, and the side it stands on */
  ar?: number
  lay?: 'left' | 'right' | 'under'
  scrub?: boolean
  stand?: number
  bright?: boolean
  move?: 0 | 1 | 2
  /** the line of the story told here */
  say?: string
  /** the resume entry: what, as whom and when, and one result */
  name?: string
  role?: string
  fact?: string
  go?: Go[]
}

const goes = (id: string): Go[] => [
  { label: 'Read more', href: `/work#${id}` },
  { label: 'Visit', href: project(id).link },
]

// The story is practice: what people see on stage, then the work behind it, in the order of his resume.
const SCENES: Scene[] = [
  { id: 'top', kind: 'blank', say: NAME },
  { id: 'a1', kind: 'figure', scrub: true, stand: 0.62, img: '/media/dots/stage.webp', move: 0, say: 'This is the part people see.' },
  { id: 'a2', kind: 'figure', scrub: true, stand: 0.46, img: '/media/cutouts/soloist.png', move: 1 },
  { id: 'a3', kind: 'figure', scrub: true, stand: 0.6, img: '/media/dots/blazer.webp', move: 2 },
  { id: 'a4', kind: 'figure', scrub: true, bright: true, stand: 0.45, img: '/media/cutouts/win.png', move: 0 },
  { id: 'practice', kind: 'blank', move: 1, say: 'The rest is practice.' },

  { id: 'education', part: 'Education', kind: 'photo', lay: 'right', ar: 0.667, img: '/media/portrait/award-ceremony.png', say: 'Institut Le Rosey', role: 'International Baccalaureate Diploma Programme, expected June 2027', fact: 'Math AA HL, Physics HL, Computer Science HL' },

  { id: 'duet', part: 'Experience', kind: 'photo', lay: 'left', ar: 1.6, img: '/media/projects/duet/practice.jpg', film: '/media/projects/duet/practice.mp4', say: 'Duet sits with a child while they practise.', name: 'Duet', role: 'Founder & Developer, 2026 – Present', fact: 'Raised GPT-Audio’s error detection rate from 8.5% to 83.0% across 47 known errors', go: goes('project-duet') },
  { id: 'scribe', part: 'Experience', kind: 'photo', lay: 'under', ar: 1.6, img: '/media/projects/scribe/simulator-full.jpg', say: 'We wanted more ways to practise. So we built Scribe.', name: 'Scribe', role: 'Lead Developer, 2025 – Present', fact: '8,000+ users in 27 countries', go: goes('project2') },
  { id: 'studious', part: 'Experience', kind: 'photo', lay: 'right', ar: 1.6, img: '/media/projects/studious/newton-black-hole.jpg', film: '/media/projects/studious/newton-black-hole.mp4', say: 'Studious lets teachers set the limits on AI.', name: 'Studious', role: 'Lead Developer, September 2023 – Present', fact: 'Led a seven-person team', go: goes('project1') },
  { id: 'luduan', part: 'Experience', kind: 'word', lay: 'left', ar: 1.6, word: '30+', say: 'I rebuilt 25 pages for a platform serving 30+ U.S. institutions.', name: 'Luduan.ai', role: 'Frontend Engineering Intern, 2025 – 2026', go: [{ label: 'Visit', href: 'https://luduan.ai' }] },

  { id: 'research', part: 'Research', kind: 'waves', say: 'I also contribute to research on AI and language learning.', name: 'Pomona College', role: 'Research Assistant to Prof. Feng Xiao, 2024 – 2026', fact: 'Presented at CALICO 2025. Co-authored a forthcoming Cambridge University Press chapter' },

  { id: 'notate', part: 'Projects', kind: 'photo', lay: 'right', ar: 1.493, img: '/media/music-technology/wenda/blossoms.webp', film: '/media/music-technology/wenda/performance.mp4#t=40', say: 'Notate trades four-bar phrases with a musician.', name: 'Notate', role: 'Developer, June 2026 – Present', fact: 'A 44.3M-parameter Transformer, trained on two NVIDIA H100 GPUs', go: goes('project-notate') },
  { id: 'compiler', part: 'Projects', kind: 'word', lay: 'left', ar: 1.6, word: '++[>+<-]', say: 'I wrote a compiler, too.', name: 'Optimizing Compiler & Interpreter', role: 'C++ / C', fact: 'A recursive parser, interpreter and C code generator around a shared syntax tree', go: [{ label: 'Source code', href: 'https://github.com/alanshen27/brainfuck' }] },

  { id: 'soloist', part: 'Activities', kind: 'photo', img: '/media/music/orchestra-hall.jpg', say: 'Sometimes practice ends up here.', name: 'Violin and piano', role: 'ABRSM Grade 8 in both', fact: 'Selected three times as a soloist from approximately 200 students' },
  { id: 'inkform', part: 'Activities', kind: 'photo', lay: 'left', ar: 1.54, img: '/media/dots/inkform.jpg', film: '/media/dots/inkform.mp4', say: 'Sometimes it becomes something new.', name: 'Inkform', go: [{ label: 'Music & technology', href: '/music-technology' }] },
  { id: 'song', part: 'Activities', kind: 'spectrum', say: 'Sometimes it’s a song.', name: SONG.title, go: SONG.links.slice(0, 2).map((l) => ({ label: l.label, href: l.href })) },
  { id: 'robot', part: 'Activities', kind: 'photo', lay: 'right', ar: 1.778, img: '/media/loops/driver.jpg', film: '/media/vex/driver.mp4', say: 'Robots need practice too.', name: 'VEX Robotics, team 15520X', role: 'Engineer & Programmer, September 2025 – Present' },
  { id: 'worlds', part: 'Activities', kind: 'photo', img: '/media/vex/worlds-arena.jpeg', say: 'Ours went to Worlds.', role: 'Qualified with the Excellence Award at Alpine Robo Games 2026' },
  { id: 'swim', part: 'Activities', kind: 'photo', lay: 'under', ar: 1.778, img: '/media/loops/freestyle.jpg', film: '/media/loops/freestyle.mp4', say: `${SWIM_MEDAL_TOTAL} medals in the pool.`, name: 'Swimming', role: 'September 2023 – Present', fact: 'Three-time team MVP' },
  { id: 'service', part: 'Activities', kind: 'photo', lay: 'left', ar: 1.778, img: '/media/service/romania-housing.png', say: 'Ten classmates and I helped build homes in Romania.', name: 'Casa Draga Casa', role: 'Student volunteer, March – June 2025' },
]
const PARTS = [
  ...SCENES.filter((s, i) => s.part && s.part !== SCENES[i - 1].part).map((s) => ({ part: s.part, id: s.id })),
  { part: 'Awards', id: 'awards' },
  { part: 'Contact', id: 'contact' },
]
/** the opening runs on the scroll alone, up to and including `practice` */
const RUN = SCENES.findIndex((s) => s.part)

const AWARDS: { name: string; place: string; big: string; photo?: string }[] = [
  { name: 'USACO Gold', place: 'Advanced with a perfect 1,000/1,000 in Silver, 2026', big: 'Gold' },
  { name: 'HackMIT China', place: '3rd in Education and the Outstanding Impact Award for Nomad, 2026', big: '3rd' },
  { name: 'Empower 3.0 Hackathon', place: '3rd in the Coding track for Hive, 2025', big: '3rd' },
  { name: 'HackHarvard China', place: '1st overall for Scribe, 2025', big: '1st', photo: '/media/hackathons/hackharvard-china-team.jpg' },
]

const SIZES = '100vw'
const HALF = '(min-width: 768px) 50vw, 100vw'

function Goes({ go }: { go?: Go[] }) {
  if (!go) return null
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

export function Dots() {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const ear = useRef<{ node: AnalyserNode; ctx: AudioContext } | null>(null)
  const [playing, setPlaying] = useState(false)
  const [scene, setScene] = useState(0)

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

  useEffect(() => {
    const el = root.current!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let field: DotField
    try {
      field = new DotField(canvas.current!, still)
    } catch {
      return // the pictures themselves stay on show behind the words
    }
    el.classList.add('k-on')

    const scenes = [...el.querySelectorAll<HTMLElement>('[data-scene]')]
    const rows = [...el.querySelectorAll<HTMLElement>('[data-row]')]
    const films = scenes.map((e) => e.querySelector('video'))
    const pics = scenes.map((e) => e.querySelector('img'))
    // the field only draws the dot scenes; the ending is the last of them
    const sources = scenes.map((_, i): Source | null => {
      const s = SCENES[i]
      if (i === scenes.length - 1) return { kind: 'figure', reveal: true, move: 0, img: pics[i] }
      if (!s || s.kind === 'photo' || s.kind === 'word') return null
      return { kind: s.kind, move: s.move, scrub: s.scrub, stand: s.stand, bright: s.bright, img: pics[i] }
    })
    const run = sources.slice(0, RUN) as Source[]
    const recordAt = SCENES.length
    let now = -1
    let hovered = -1
    let hidden = 0 // when the sheet of dots went out of sight

    const choose = () => {
      const mid = innerHeight * 0.55
      let i = 0
      scenes.forEach((s, n) => { if (s.getBoundingClientRect().top <= mid) i = n })
      if (i === recordAt) {
        let row = hovered
        if (row < 0) {
          let best = Infinity
          rows.forEach((r, n) => {
            const b = r.getBoundingClientRect()
            const d = Math.abs(b.top + b.height / 2 - innerHeight * (innerWidth < 768 ? 0.66 : 0.5))
            if (d < best) [best, row] = [d, n]
          })
        }
        rows.forEach((r, n) => r.classList.toggle('k-here', n === row))
      }
      const box = scenes[i].getBoundingClientRect()
      const u = (mid - box.top) / box.height
      if (i < RUN) field.follow(run, i + Math.min(0.999, Math.max(0, u)))
      if (i === scenes.length - 1) field.scrub = ramp(u, 0.34, 0.68)
      if (i === now) return
      now = i
      setScene(i)
      scenes.forEach((s, n) => {
        s.classList.toggle('k-here', n === i)
        // the next few pictures are fetched before they are needed
        const pic = pics[n]
        if (pic && n >= i - 1 && n <= i + 3) pic.loading = 'eager'
        const film = films[n]
        if (!film) return
        if (n === i + 1) film.preload = 'auto'
        if (n === i && !still) void film.play().catch(() => {})
        else film.pause()
      })
      const to = sources[i]
      el.classList.toggle('k-plain', !to)
      if (to) {
        if (i >= RUN) field.show(to, hidden > 0)
        hidden = 0
      } else hidden ||= performance.now()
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
          if (now === 0 || SCENES[now]?.id === 'practice' || SCENES[now]?.kind === 'spectrum') field.ring()
        }
      }
      el.style.setProperty('--hit', field.bass.toFixed(3))
      if (!hidden || t - hidden < 700) field.draw(t / 1000, dt)
      raf = requestAnimationFrame(frame)
    }

    const onScroll = () => {
      hovered = -1
      choose()
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      field.point(e.clientX, e.clientY, true)
      const row = (e.target as Element).closest?.('[data-row]')
      const n = row ? rows.indexOf(row as HTMLElement) : -1
      if (n >= 0 && n !== hovered) {
        hovered = n
        choose()
      }
    }
    // a link reached by keyboard brings its part of the page with it
    const onFocus = (e: FocusEvent) => {
      const s = (e.target as Element).closest<HTMLElement>('.k-scene')
      if (s && !s.classList.contains('k-here')) s.scrollIntoView()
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
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerdown', onTap, { passive: true })
    addEventListener('resize', onSize)
    el.addEventListener('focusin', onFocus)
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onTap)
      removeEventListener('resize', onSize)
      el.removeEventListener('focusin', onFocus)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onHide)
      el.classList.remove('k-on')
    }
  }, [])

  useEffect(() => () => void ear.current?.ctx.close(), [])

  const play = playing ? 'Pause' : 'Play'
  const here = scene < SCENES.length ? SCENES[scene].part : scene === SCENES.length ? 'Awards' : 'Contact'

  return (
    <div ref={root} className="k">
      <style>{CSS}</style>
      <canvas ref={canvas} aria-hidden className="k-field" />
      <audio ref={audio} src={SONG.audio} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />

      <a href="#top" className={`k-name ${scene ? '' : 'k-off'}`} tabIndex={scene ? 0 : -1}>{NAME}</a>
      <button type="button" onClick={toggle} className="k-play" aria-pressed={playing} aria-label={`${play} ${SONG.title}`}>
        <i aria-hidden />
        {play} {SONG.title}
      </button>
      <nav className={`k-parts ${scene ? '' : 'k-off'}`} aria-label="Sections">
        {PARTS.map((p) => (
          <a key={p.id} href={`#${p.id}`} aria-current={p.part === here ? 'true' : undefined}>{p.part}</a>
        ))}
      </nav>

      {SCENES.map((s, i) => {
        const H = i ? 'h2' : 'h1'
        return (
          <section key={s.id} id={s.id} data-scene className={`k-scene ${s.scrub ? 'k-long' : ''}`}>
            <div className={`k-stage ${s.lay ? `k-at k-${s.lay}` : ''}`} style={{ '--ar': s.ar } as CSSProperties}>
              {s.word && <div className="k-pic k-word" aria-hidden>{s.word}</div>}
              {s.img && (
                <div className={`k-pic k-${s.kind}`}>
                  <Image src={s.img} alt={s.scrub ? NAME : ''} fill sizes={s.kind === 'photo' && !s.lay ? SIZES : HALF} loading={i < 3 ? 'eager' : 'lazy'} />
                  {s.film && <video src={s.film} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />}
                </div>
              )}
              {s.say && (
                <div className={`k-text ${s.kind === 'blank' ? 'k-open' : ''}`}>
                  <H className={i ? 'k-say' : 'k-big'}>{s.say}</H>
                  {(s.name || s.role) && <p className="k-entry">{s.name && <b>{s.name}</b>}{s.role && <span>{s.role}</span>}</p>}
                  {s.fact && <p className="k-fact">{s.fact}</p>}
                  {s.id === 'song' && <button type="button" onClick={toggle} className="k-start">{play}</button>}
                  <Goes go={s.go} />
                </div>
              )}
            </div>
          </section>
        )
      })}

      <section id="awards" data-scene className="k-record">
        <h2 className="k-sr">Awards</h2>
        <ul>
          {AWARDS.map((r) => (
            <li key={r.name} data-row>
              <div className="k-shot" aria-hidden>
                {r.photo ? <Image src={r.photo} alt="" fill sizes={HALF} /> : r.big}
              </div>
              <span>{r.name}</span>
              <small>{r.place}</small>
            </li>
          ))}
        </ul>
        <Goes go={[{ label: 'Full record', href: '/path' }]} />
      </section>

      <section id="contact" data-scene className="k-scene k-end">
        <div className="k-stage">
          <div className="k-pic k-figure">
            <Image src="/media/cutouts/violinist.png" alt="" fill sizes={HALF} />
          </div>
          <div className="k-text">
            <h2 className="k-big k-last">{NAME}</h2>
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
.k-field { position: fixed; inset: 0; width: 100%; height: 100%; height: 100lvh; z-index: 0; pointer-events: none; opacity: 0; }
.k-on .k-field { opacity: 1; }
.k-scene { position: relative; height: 150svh; }
.k-stage { position: sticky; top: 0; height: 100svh; overflow: hidden; }
.k-long { height: 230svh; }
.k-end { height: 200svh; }

/* photos and apps cross-fade beside the words; the cutouts only feed the dots, and stand here if a browser cannot draw them */
.k-stage { --w: min(54vw, 66svh * var(--ar)); }
.k-pic { position: absolute; inset: 0; background: #000; }
.k-pic img, .k-pic video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.k-stage:not(.k-at) > .k-photo::after { content: ''; position: absolute; inset: 0; background: linear-gradient(#000c, #0007 10%, #0000 22%, #0000 45%, #000c 78%, #000 100%); }
.k-figure img { object-fit: contain; object-position: 80% 50%; }
.k-at > .k-pic { inset: 50% auto auto; width: var(--w); aspect-ratio: var(--ar); transform: translateY(-50%); }
.k-word { display: grid; place-items: center; font-family: var(--font-doto), monospace; font-weight: 900; font-variation-settings: 'ROND' 100; font-size: clamp(4rem, 10.5vw, 13rem); letter-spacing: -.04em; white-space: nowrap; }
.k-on .k-pic, .k-on .k-text { position: fixed; }
.k-on .k-pic { opacity: 0; transition: opacity .7s ease; pointer-events: none; }
.k-on .k-here .k-pic { opacity: 1; }
.k-on .k-pic.k-figure { visibility: hidden; }
.k-field { transition: opacity .6s; }
.k-plain .k-field { opacity: 0; }

.k-text { position: absolute; left: var(--gut); right: var(--gut); bottom: max(5.5svh, 28px); }
.k-on .k-text { opacity: 0; pointer-events: none; transition: opacity .25s; }
.k-on .k-here .k-text { opacity: 1; pointer-events: auto; transition: opacity .6s .25s; }
.k-big { font-family: var(--font-doto), monospace; font-weight: 900; font-variation-settings: 'ROND' 100; font-size: clamp(2.7rem, 5.2vw, 6rem); line-height: .85; letter-spacing: -.045em; }
.k-last { font-size: min(15.5vw, 38svh); margin-left: -.03em; }
.k-say { font-size: clamp(2.1rem, 4.4vw, 5rem); font-weight: 600; line-height: 1.02; letter-spacing: -.035em; max-width: 17ch; text-wrap: balance; }
.k-open { inset: 0; display: grid; place-items: center; text-align: center; }
.k-entry { margin-top: 1.1rem; font-size: clamp(1.1rem, 1.4vw, 1.5rem); line-height: 1.35; }
.k-entry b { font-weight: 600; }
.k-entry b + span { margin-left: .8em; }
.k-fact { margin-top: .4rem; max-width: 60ch; font-size: clamp(1.05rem, 1.3vw, 1.35rem); line-height: 1.35; color: #d8d8d8; }
.k-go { margin-top: .8rem; display: flex; flex-wrap: wrap; gap: .3rem 1.5rem; font-size: 1.05rem; }
.k-go a { padding: .45rem 0; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .35em; text-decoration-color: #ffffff70; transition: text-decoration-color .2s; }
.k-go a:hover { text-decoration-color: var(--red); }

.k-name, .k-play { position: fixed; z-index: 5; top: max(18px, 2.4svh); font-size: 1rem; font-weight: 500; padding: .5rem 0; }
.k-name { left: var(--gut); transition: opacity .3s; }
.k-on .k-off { opacity: 0; pointer-events: none; }
.k-play { right: var(--gut); display: flex; align-items: center; gap: .7rem; cursor: pointer; }
.k-play i { width: 11px; height: 11px; border-radius: 50%; background: var(--red); transform: scale(calc(1 + var(--hit, 0) * 1.3)); }
.k-start { margin-top: 1.4rem; min-width: 8.5rem; padding: .85rem 1.8rem; border-radius: 99px; background: var(--red); color: #fff !important; font-size: 1.15rem; font-weight: 600; cursor: pointer; transform: scale(calc(1 + var(--hit, 0) * .05)); }
.k-parts { position: fixed; z-index: 5; top: max(18px, 2.4svh); left: 50%; transform: translateX(-50%); display: flex; gap: 1.7rem; font-size: 1rem; font-weight: 500; transition: opacity .3s; }
.k-parts a { padding: .5rem 0; opacity: .62; transition: opacity .3s; }
.k-parts a:hover, .k-parts a[aria-current] { opacity: 1; }
.k-parts a[aria-current] { box-shadow: inset 0 -2px var(--red); }

.k-record { position: relative; padding: 42svh var(--gut); }
.k-record li { padding: 1.5svh 0; }
.k-record li > span, .k-record small { max-width: 44vw; }
.k-record li > span { display: block; font-size: clamp(1.7rem, 3.1vw, 3.4rem); font-weight: 600; line-height: 1.06; letter-spacing: -.03em; text-wrap: balance; }
.k-record small { display: block; margin-top: .35rem; font-size: 1.05rem; }
.k-shot { display: none; }
.k-on .k-shot { position: fixed; right: var(--gut); top: 50%; width: 42vw; aspect-ratio: 3 / 2; transform: translateY(-50%); overflow: hidden; opacity: 0; transition: opacity .45s; display: grid; place-items: center; font-family: var(--font-doto), monospace; font-weight: 900; font-variation-settings: 'ROND' 100; font-size: 14vw; letter-spacing: -.05em; pointer-events: none; }
.k-on .k-shot img { object-fit: cover; }
.k-on .k-here > ul .k-here .k-shot { opacity: 1; }
.k-on .k-record li > span, .k-on .k-record small { opacity: .34; transition: opacity .35s; }
.k-on .k-record .k-here > span, .k-on .k-record .k-here > small { opacity: 1; }
.k-on .k-record li small { visibility: hidden; }
.k-on .k-record li.k-here small { visibility: visible; }
.k-record .k-go { margin-top: 5svh; }
.k-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (min-width: 768px) {
  .k-right > .k-pic { right: var(--gut); }
  .k-left > .k-pic { left: var(--gut); }
  .k-under { --w: min(84vw, 50svh * var(--ar)); }
  .k-under > .k-pic { top: 13svh; left: var(--gut); transform: none; }
  .k-right > .k-text, .k-left > .k-text { top: 50%; bottom: auto; transform: translateY(-50%); }
  .k-right > .k-text { right: calc(var(--gut) + var(--w) + 4vw); }
  .k-left > .k-text { left: calc(var(--gut) + var(--w) + 4vw); }
  .k-right .k-say, .k-left .k-say { font-size: clamp(1.9rem, 3.1vw, 3.6rem); }
  .k-under .k-say { font-size: clamp(1.9rem, 3.1vw, 3.6rem); max-width: 30ch; }
  .k-right .k-entry span, .k-left .k-entry span { display: block; margin-left: 0; }
}
@media (max-width: 767px) {
  .k-play { font-size: .95rem; }
  .k-parts { top: calc(max(18px, 2.4svh) + 2.3rem); left: var(--gut); transform: none; }
  .k-parts a:not([aria-current]) { display: none; }
  .k-stage { --w: min(100vw, 44svh * var(--ar)); }
  .k-at > .k-pic { top: 17svh; transform: none; }
  .k-right > .k-pic { right: 0; }
  .k-word { font-size: 21vw; }
  .k-entry span { display: block; margin-left: 0 !important; }
  .k-figure + .k-text:not(:has(.k-last)) { top: 10svh; bottom: auto; }
  .k-figure + .k-text .k-say { font-size: 1.8rem; max-width: none; }
  .k-open .k-big { font-size: 3rem; }
  .k-on .k-record { padding-block: 52svh 30svh; }
  .k-on .k-record li { min-height: 36svh; display: grid; align-content: center; }
  .k-record li > span, .k-record small { max-width: none; }
  .k-on .k-record li > span, .k-on .k-record small { opacity: 0; }
  .k-on .k-shot { right: 0; left: 0; top: 13svh; width: 100vw; transform: none; font-size: 34vw; }
}
@media (prefers-reduced-motion: reduce) {
  .k-on .k-text, .k-on .k-here .k-text, .k-on .k-pic, .k-field { transition: none; }
  .k-play i, .k-start { transform: none; }
}
`
