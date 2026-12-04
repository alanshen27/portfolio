'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import {
  AWARDS,
  EMAIL,
  HIGHLIGHTS,
  HOME_INTRO,
  MUSIC_INTRO,
  PROJECTS,
  SITE_NAV,
  type Project,
} from '@/app/data'
import { IMAGE_SIZES } from '@/app/image-sizes'

/** Preview-only: three home-page concepts for the portfolio refresh. */

const COVER: Record<string, string> = {
  project1: '/media/projects/studious/home.jpg',
  project2: '/media/projects/scribe/redesign-home.jpg',
  'project-beehave': '/media/projects/beehave/lockdown.jpg',
  'project-duet': '/media/projects/duet/waits.jpg',
  'project-foundry': '/media/projects/foundry/cad.jpg',
  'project-nomad': '/media/projects/nomad/plan.jpg',
  project3: '/media/projects/synapse/chat.jpg',
  project4: '/media/projects/hive/explore.jpg',
  'project-warmly': '/media/projects/warmly/landing.jpg',
  'project-shelfshot': '/media/projects/shelfshot/landing.jpg',
  'project-gearcheck': '/media/projects/gearcheck/dashboard.jpg',
}

const LINE: Record<string, string> = {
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

/* Order for the home page: the newest and largest first */
const ORDER = [
  'project2',
  'project-beehave',
  'project-duet',
  'project1',
  'project-warmly',
  'project-notate',
  'project-foundry',
  'project-nomad',
  'project-shelfshot',
  'project-gearcheck',
  'project3',
  'project4',
  'project-shell',
]
const LIST = ORDER.map((id) => PROJECTS.find((p) => p.id === id)!).filter(
  Boolean,
)
const sw = (p: Project) => p.swatch ?? { bg: '#E8EAF3', fg: '#14162B' }

const display = 'font-[family-name:var(--font-bricolage)]'

function Shot({
  src,
  alt,
  className = '',
  sizes = '50vw',
}: {
  src: string
  alt: string
  className?: string
  sizes?: string
}) {
  const [w, h] = IMAGE_SIZES[src] ?? [16, 10]
  return (
    <Image
      src={src}
      alt={alt}
      width={w}
      height={h}
      sizes={sizes}
      className={className}
    />
  )
}

function Nav({ dark = false }: { dark?: boolean }) {
  return (
    <nav
      aria-label="Primary"
      className={`mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-4 px-6 py-6 md:px-16 ${dark ? 'text-white' : ''}`}
    >
      <Link href="/" className="text-[17px] font-semibold">
        Alan Shen
      </Link>
      <div className="flex flex-wrap gap-x-7 gap-y-2 text-[16px]">
        {SITE_NAV.filter((n) => n.href !== '/').map((n) => (
          <Link key={n.href} href={n.href} className="hover:underline">
            {n.label}
          </Link>
        ))}
        <a href={`mailto:${EMAIL}`} className="hover:underline">
          email
        </a>
      </div>
    </nav>
  )
}

function Proof() {
  return (
    <section className="mx-auto grid max-w-[96rem] grid-cols-2 gap-x-6 gap-y-10 px-6 py-16 md:grid-cols-3 md:px-16 lg:grid-cols-6">
      {HIGHLIGHTS.map((h) => (
        <Link key={h.label} href={h.href} className="group block">
          <span
            className={`${display} block text-[clamp(1.6rem,2.4vw,2.4rem)] leading-none font-bold tracking-[-0.03em]`}
          >
            {h.value}
          </span>
          <span className="mt-2 block text-[15px] font-medium">{h.label}</span>
          <span className="mt-1 block text-[14px] leading-snug text-[#4A4D68] group-hover:text-[#14162B]">
            {h.detail}
          </span>
        </Link>
      ))}
    </section>
  )
}

function Music() {
  return (
    <section className="mx-auto max-w-[96rem] px-6 pb-16 md:px-16">
      <div className="grid overflow-hidden rounded-[28px] bg-[#14162B] text-white md:grid-cols-2">
        <div className="flex flex-col justify-between gap-8 p-8 md:p-12">
          <p
            className={`${display} max-w-[22ch] text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.1] font-semibold tracking-[-0.02em]`}
          >
            {MUSIC_INTRO}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
            <Link href="/music" className="underline underline-offset-4">
              Listen to the releases
            </Link>
            <Link
              href="/music-technology"
              className="underline underline-offset-4"
            >
              Music and technology portfolio
            </Link>
          </div>
        </div>
        <div className="relative min-h-[280px]">
          <Image
            src="/media/site/banner.jpg"
            alt="Alan Shen performing violin on stage"
            fill
            sizes="50vw"
            className="object-cover"
            style={{ objectPosition: '35% center' }}
          />
        </div>
      </div>
    </section>
  )
}

function Honours() {
  return (
    <section className="mx-auto grid max-w-[96rem] gap-8 px-6 py-16 md:grid-cols-12 md:px-16">
      <h2
        className={`${display} text-[32px] font-bold tracking-[-0.02em] md:col-span-4`}
      >
        Honours
      </h2>
      <ul className="md:col-span-8">
        {AWARDS.map((a) => (
          <li
            key={a.id}
            className="grid grid-cols-[5.5rem_1fr] gap-4 border-t border-[#DCDEEA] py-4"
          >
            <span className="text-[14px] text-[#6B6E88]">{a.date}</span>
            <span className="text-[16px] leading-snug">{a.title}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Contact({ bg = '#FFD23F' }: { bg?: string }) {
  return (
    <section className="mx-auto max-w-[96rem] px-6 pb-16 md:px-16">
      <a
        href={`mailto:${EMAIL}`}
        className="block rounded-[28px] p-8 md:p-14"
        style={{ background: bg }}
      >
        <span
          className={`${display} block text-[clamp(3rem,9vw,8rem)] leading-[0.95] font-bold tracking-[-0.04em]`}
        >
          Say hello.
        </span>
        <span className="mt-4 block text-[clamp(1.1rem,2vw,1.6rem)]">
          {EMAIL}
        </span>
      </a>
    </section>
  )
}

/* ---------------- A: colour shelf ---------------- */

function Tile({ p, big = false }: { p: Project; big?: boolean }) {
  const c = sw(p)
  const cover = COVER[p.id]
  return (
    <Link
      href={`/work#${p.id}`}
      className={`group flex flex-col overflow-hidden rounded-[28px] pt-7 pl-7 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${big ? 'min-h-[460px]' : 'min-h-[380px]'}`}
      style={{ background: c.bg, color: c.fg }}
    >
      <span
        className={`${display} block pr-7 font-bold tracking-[-0.03em] ${big ? 'text-[clamp(2.4rem,4vw,3.4rem)]' : 'text-[clamp(2rem,3vw,2.6rem)]'} leading-none`}
      >
        {p.name}
      </span>
      <span className="mt-3 block max-w-[32ch] pr-7 text-[17px] leading-snug">
        {LINE[p.id]}
      </span>
      {cover ? (
        <Shot
          src={cover}
          alt={`${p.name} screenshot`}
          className="mt-auto w-[115%] max-w-none translate-y-6 rounded-tl-[14px] shadow-[0_18px_50px_rgba(20,22,43,0.28)]"
        />
      ) : (
        <span className="mt-auto block pr-7 pb-7 text-[15px] opacity-85">
          {p.outcome}
        </span>
      )}
    </Link>
  )
}

export function ConceptA() {
  const [first, second, ...rest] = LIST
  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#14162B]">
      <Nav />
      <header className="mx-auto max-w-[96rem] px-6 pt-10 pb-12 md:px-16 md:pt-16">
        <h1
          className={`${display} max-w-[28ch] text-[clamp(2.2rem,4.4vw,4rem)] leading-[1.05] font-semibold tracking-[-0.025em]`}
        >
          {HOME_INTRO}
        </h1>
        <p className="mt-5 text-[18px] text-[#4A4D68]">
          Student at Institut Le Rosey, class of 2027
        </p>
      </header>
      <section className="mx-auto grid max-w-[96rem] gap-5 px-6 md:grid-cols-12 md:px-16">
        <div className="md:col-span-7">
          <Tile p={first} big />
        </div>
        <div className="md:col-span-5">
          <Tile p={second} big />
        </div>
        {rest.map((p) => (
          <div key={p.id} className="md:col-span-6 lg:col-span-4">
            <Tile p={p} />
          </div>
        ))}
      </section>
      <Proof />
      <Music />
      <Honours />
      <Contact />
    </div>
  )
}

/* ---------------- B: showreel ---------------- */

export function ConceptB() {
  const [cur, setCur] = useState(LIST[0].id)
  const p = LIST.find((x) => x.id === cur)!
  const c = sw(p)
  const cover = COVER[p.id]
  return (
    <div className="min-h-screen bg-white text-[#14162B]">
      <section className="mx-auto flex max-w-[96rem] flex-wrap gap-5 px-5 pt-5 lg:min-h-[100svh] lg:flex-nowrap">
        <div className="flex w-full flex-col px-1 pt-3 lg:w-[30rem] lg:flex-none lg:pl-11">
          <Link href="/" className="text-[17px] font-semibold">
            Alan Shen
          </Link>
          <p className="mt-10 max-w-[34ch] text-[19px] leading-[1.45]">
            {HOME_INTRO}
          </p>
          <ul className="mt-8">
            {LIST.map((x) => {
              const on = x.id === cur
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => setCur(x.id)}
                    onMouseEnter={() => setCur(x.id)}
                    onFocus={() => setCur(x.id)}
                    aria-pressed={on}
                    className={`flex min-h-[48px] w-full items-center gap-4 text-left transition-opacity ${on ? 'opacity-100' : 'opacity-55 hover:opacity-100'}`}
                  >
                    <span
                      aria-hidden
                      className="h-4 w-4 flex-none rounded-full border border-[#14162B]/25"
                      style={{ background: sw(x).bg }}
                    />
                    <span
                      className={`${display} text-[clamp(1.8rem,2.8vw,2.6rem)] leading-none font-bold tracking-[-0.03em]`}
                    >
                      {x.name}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="mt-10 mb-6 flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
            {SITE_NAV.filter((n) => n.href !== '/').map((n) => (
              <Link key={n.href} href={n.href} className="hover:underline">
                {n.label}
              </Link>
            ))}
          </div>
        </div>
        <Link
          href={`/work#${p.id}`}
          className="flex min-h-[560px] w-full flex-col overflow-hidden rounded-[32px] pt-10 pl-10 transition-colors duration-500 lg:sticky lg:top-5 lg:mb-5 lg:h-[calc(100svh-2.5rem)] lg:flex-1"
          style={{ background: c.bg, color: c.fg }}
          aria-live="polite"
        >
          <span
            className={`${display} pr-10 text-[clamp(2.4rem,4vw,3.6rem)] leading-none font-bold tracking-[-0.03em]`}
          >
            {p.name}
          </span>
          <span className="mt-3 max-w-[44ch] pr-10 text-[19px] leading-snug">
            {LINE[p.id]}
          </span>
          {p.outcome && (
            <span className="mt-2 pr-10 text-[15px] opacity-85">
              {p.outcome}
            </span>
          )}
          {cover && (
            <Shot
              key={cover}
              src={cover}
              alt={`${p.name} screenshot`}
              sizes="70vw"
              className="mt-auto w-[108%] max-w-none translate-y-8 rounded-tl-[16px] shadow-[0_24px_70px_rgba(20,22,43,0.35)]"
            />
          )}
        </Link>
      </section>
      <Proof />
      <Music />
      <Honours />
      <Contact bg="#DCD3FF" />
    </div>
  )
}

/* ---------------- C: colour bands ---------------- */

export function ConceptC() {
  return (
    <div className="min-h-screen bg-white text-[#14162B]">
      <Nav />
      <header className="mx-auto flex max-w-[96rem] flex-wrap items-end justify-between gap-8 px-6 pt-8 pb-12 md:px-16">
        <h1
          className={`${display} text-[clamp(4rem,13vw,12rem)] leading-[0.88] font-bold tracking-[-0.05em]`}
        >
          Alan Shen
        </h1>
        <p className="mb-3 max-w-[30ch] text-[19px] leading-[1.45]">
          {HOME_INTRO}
        </p>
      </header>
      <section>
        {LIST.map((p) => {
          const c = sw(p)
          const cover = COVER[p.id]
          return (
            <Link
              key={p.id}
              href={`/work#${p.id}`}
              className="block overflow-hidden"
              style={{ background: c.bg, color: c.fg }}
            >
              <div className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-x-10 gap-y-4 px-6 py-10 md:h-[220px] md:flex-nowrap md:px-16 md:py-0">
                <span
                  className={`${display} w-full text-[clamp(3rem,6.5vw,6.5rem)] leading-none font-bold tracking-[-0.04em] md:w-[36rem] md:flex-none`}
                >
                  {p.name}
                </span>
                <span className="text-[18px] leading-snug md:w-[18rem] md:flex-none">
                  {LINE[p.id]}
                </span>
                {cover && (
                  <Shot
                    src={cover}
                    alt={`${p.name} screenshot`}
                    sizes="30vw"
                    className="hidden w-[380px] self-start rounded-[12px] shadow-[0_18px_50px_rgba(20,22,43,0.3)] md:mt-9 md:ml-auto md:block"
                  />
                )}
              </div>
            </Link>
          )
        })}
      </section>
      <Proof />
      <Music />
      <Honours />
      <Contact />
    </div>
  )
}

/* ---------------- D: calm, one accent ---------------- */

const ACCENT = '#4B3BD6'
const D_COVER: Record<string, string> = {
  ...COVER,
  'project-beehave': '/media/projects/beehave/home.jpg',
  'project-nomad': '/media/projects/nomad/calendar.jpg',
}
const D_GRID = [
  'project-beehave',
  'project-duet',
  'project1',
  'project-warmly',
  'project-foundry',
  'project-nomad',
  'project-shelfshot',
  'project-gearcheck',
  'project3',
  'project4',
]
const D_MORE = ['project-notate', 'project-shell']
const byId = (id: string) => PROJECTS.find((p) => p.id === id)!

function Frame({
  src,
  alt,
  sizes,
  className = '',
}: {
  src: string
  alt: string
  sizes: string
  className?: string
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[20px] bg-[#ECEEF6] px-[6%] pt-[6%] ${className}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-t-[10px] shadow-[0_1px_3px_rgba(20,22,43,0.12)]">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="bg-white object-cover object-left-top"
        />
      </div>
    </div>
  )
}

export function ConceptD() {
  const scribe = byId('project2')
  return (
    <div className="min-h-screen bg-[#F8F8FB] text-[#14162B]">
      <Nav />
      <header className="mx-auto max-w-[96rem] px-6 pt-10 pb-14 md:px-16 md:pt-16 md:pb-20">
        <h1
          className={`${display} max-w-[26ch] text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1.05] font-semibold tracking-[-0.025em]`}
        >
          {HOME_INTRO}
        </h1>
        <p className="mt-5 text-[18px] text-[#4A4D68]">
          Student at Institut Le Rosey, class of 2027
        </p>
      </header>

      {/* featured */}
      <section className="mx-auto max-w-[96rem] px-6 md:px-16">
        <Link
          href={`/work#${scribe.id}`}
          className="group grid items-end gap-8 border-t border-[#DCDEEA] pt-8 md:grid-cols-12"
        >
          <div className="md:col-span-4 md:pb-4">
            <span className="text-[15px] font-medium" style={{ color: ACCENT }}>
              Featured
            </span>
            <span
              className={`${display} mt-2 block text-[clamp(2.6rem,5vw,4.4rem)] leading-none font-bold tracking-[-0.035em]`}
            >
              Scribe
            </span>
            <span className="mt-4 block max-w-[34ch] text-[18px] leading-snug text-[#4A4D68]">
              {LINE[scribe.id]} Redesigned from separate study tools into guided
              practice.
            </span>
            <span className="mt-4 block text-[15px] text-[#4A4D68]">
              {scribe.outcome}
            </span>
            <span
              className="mt-6 inline-block text-[16px] font-medium group-hover:underline"
              style={{ color: ACCENT }}
            >
              Read the case study
            </span>
          </div>
          <Frame
            src={D_COVER[scribe.id]}
            alt="Scribe screenshot"
            sizes="(max-width: 768px) 100vw, 60vw"
            className="aspect-[16/10] md:col-span-8"
          />
        </Link>
      </section>

      {/* grid */}
      <section className="mx-auto grid max-w-[96rem] gap-x-8 gap-y-14 px-6 pt-20 md:grid-cols-2 md:px-16">
        {D_GRID.map(byId).map((p) => (
          <Link key={p.id} href={`/work#${p.id}`} className="group block">
            <Frame
              src={D_COVER[p.id]}
              alt={`${p.name} screenshot`}
              sizes="(max-width: 768px) 100vw, 45vw"
              className="aspect-[16/10]"
            />
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <span
                className={`${display} text-[30px] leading-none font-bold tracking-[-0.025em] group-hover:underline`}
              >
                {p.name}
              </span>
              <span className="text-[14px] text-[#6B6E88]">{p.timeframe}</span>
            </div>
            <span className="mt-2 block max-w-[48ch] text-[17px] leading-snug text-[#4A4D68]">
              {LINE[p.id]}
            </span>
          </Link>
        ))}
      </section>

      {/* projects without screenshots */}
      <section className="mx-auto max-w-[96rem] px-6 pt-16 md:px-16">
        {D_MORE.map(byId).map((p) => (
          <Link
            key={p.id}
            href={`/work#${p.id}`}
            className="group grid gap-2 border-t border-[#DCDEEA] py-6 md:grid-cols-12 md:items-baseline"
          >
            <span
              className={`${display} text-[30px] leading-none font-bold tracking-[-0.025em] group-hover:underline md:col-span-4`}
            >
              {p.name}
            </span>
            <span className="text-[17px] text-[#4A4D68] md:col-span-5">
              {LINE[p.id]}
            </span>
            <span className="text-[15px] text-[#6B6E88] md:col-span-3 md:text-right">
              {p.outcome}
            </span>
          </Link>
        ))}
      </section>

      <Proof />
      <Music />
      <Honours />
      <Contact bg="#E4E0FF" />
    </div>
  )
}
