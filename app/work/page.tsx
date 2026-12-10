import Image from 'next/image'
import { Fade, Next, PageHead, Rise, SmartLink } from '@/components/beats'
import { ScrollRow } from '@/components/scroll-row'
import { PianoRoll } from '@/components/viz/piano-roll'
import { IMAGE_SIZES } from '@/app/image-sizes'
import { SCRIBE_SCREENS, STUDIOUS_SCREENS } from '@/app/screens'
import {
  NOTES,
  PROJECT_KIND_LABEL,
  PROJECTS,
  TAGLINE,
  type Project,
} from '../data'

type Shot = { src: string; alt: string; label: string }

const NOTE_KEY: Record<string, keyof typeof NOTES> = {
  project1: 'studious',
  project2: 'scribe',
  'project-notate': 'notate',
  'project-foundry': 'foundry',
  project3: 'synapse',
}

const shot = (src: string, label: string, alt = label): Shot => ({
  src,
  alt,
  label,
})

const SHOTS: Record<string, Shot[]> = {
  project1: [
    ...STUDIOUS_SCREENS,
    shot('/media/projects/studious/redesign-modules.jpg', 'redesign: course modules, with publishing and unlock rules'),
    shot('/media/projects/studious/redesign-activity.jpg', 'redesign: a custom activity, with a live student preview'),
    shot('/media/projects/studious/redesign-ai-studio.jpg', 'redesign: AI Studio drafting a quick check for the teacher to accept'),
    shot('/media/projects/studious/redesign-marking.jpg', 'redesign: suggested feedback the teacher can accept, edit or discard'),
    shot('/media/projects/studious/redesign-gradebook.jpg', 'redesign: gradebook with weighted categories'),
    shot('/media/projects/studious/redesign-qr-join.jpg', 'redesign: joining a class by QR code'),
    shot('/media/projects/studious/before-gradebook.jpg', 'before the redesign: the gradebook'),
  ],
  project2: [
    ...SCRIBE_SCREENS,
    shot(
      '/media/projects/scribe/redesign-home.jpg',
      'redesign: course-first home',
    ),
    shot(
      '/media/projects/scribe/redesign-visual.jpg',
      'redesign: an interactive 3D visual in a reading',
    ),
    shot(
      '/media/projects/scribe/redesign-writing.jpg',
      'redesign: long-form writing, marked against the rubric',
    ),
    shot(
      '/media/projects/scribe/redesign-conjugation.jpg',
      'redesign: conjugation practice',
    ),
    shot(
      '/media/projects/scribe/redesign-speaking.jpg',
      'redesign: report after a spoken conversation',
    ),
    shot(
      '/media/projects/scribe/before-home.jpg',
      'before the redesign: home built around the planner',
    ),
    shot(
      '/media/hackathons/hackharvard-china.jpg',
      'first-place award, HackHarvard China 2025',
      'The Scribe team on stage for the first-place award at HackHarvard China',
    ),
  ],
  'project-beehave': [
    shot(
      '/media/projects/beehave/home.jpg',
      'home: focus time, streak and weak spots',
    ),
    shot(
      '/media/projects/beehave/overlay.jpg',
      'character overlay and session timer',
    ),
    shot('/media/projects/beehave/lockdown.jpg', 'a locked app, taped off'),
    shot(
      '/media/projects/beehave/ask.jpg',
      'Ask Beehave annotating a worksheet',
    ),
    shot('/media/projects/beehave/answer.jpg', 'Ask Beehave: a worked answer'),
    shot('/media/projects/beehave/personas.jpg', 'personas for the bee'),
    shot('/media/projects/beehave/kit-set-a-goal.jpg', 'setting a goal from the menu bar'),
    shot('/media/projects/beehave/kit-it-notices.jpg', 'the bee notices, and says so out loud'),
    shot('/media/projects/beehave/kit-bee-squad.jpg', 'the squad tapes off the window'),
    shot('/media/projects/beehave/kit-pick-your-bee.jpg', 'six characters, each with its own voice'),
  ],
  'project-duet': [
    shot('/media/projects/duet/waits.jpg', 'waiting for the phrase to finish'),
    shot('/media/projects/duet/feedback.jpg', 'one piece of feedback, circled'),
    shot('/media/projects/duet/score.jpg', 'markings on the score'),
    shot('/media/projects/duet/teacher-note.jpg', 'a note for the teacher'),
  ],
  'project-warmly': [
    shot('/media/projects/warmly/landing.jpg', 'landing page'),
    shot('/media/projects/warmly/invite.jpg', 'invite link'),
    shot('/media/projects/warmly/compose.jpg', 'writing a message'),
    shot('/media/projects/warmly/reveal.jpg', 'reveal cover'),
    shot('/media/projects/warmly/wall.jpg', 'the wall'),
  ],
  'project-shelfshot': [
    shot('/media/projects/shelfshot/landing.jpg', 'landing page'),
    shot(
      '/media/projects/shelfshot/consistency.jpg',
      'three rooms, one studio look',
    ),
    shot(
      '/media/projects/shelfshot/studio.jpg',
      'the studio, with a batch of three',
    ),
  ],
  'project-gearcheck': [
    shot('/media/projects/gearcheck/dashboard.jpg', 'dashboard'),
    shot('/media/projects/gearcheck/items.jpg', 'items'),
    shot('/media/projects/gearcheck/scan.jpg', 'phone scan page'),
    shot('/media/projects/gearcheck/labels.jpg', 'printing QR labels'),
  ],
  'project-foundry': [
    shot('/media/projects/foundry/landing.jpg', 'creating a project'),
    shot('/media/projects/foundry/brief.jpg', 'project brief'),
    shot('/media/projects/foundry/cad.jpg', 'mechanical CAD'),
    shot('/media/projects/foundry/pcb.jpg', 'PCB design'),
    shot('/media/projects/foundry/firmware.jpg', 'firmware editor'),
    shot(
      '/media/projects/foundry/renders.jpg',
      'generating product images and videos',
    ),
    shot('/media/projects/foundry/storefront.jpg', 'storefront editor'),
  ],
  'project-nomad': [
    shot('/media/projects/nomad/calendar.jpg', 'weekly calendar'),
    shot('/media/projects/nomad/plan.jpg', 'course prerequisites'),
    shot('/media/projects/nomad/feed.jpg', 'community feed'),
    shot('/media/projects/nomad/group.jpg', 'community page'),
    shot('/media/projects/nomad/communities.jpg', 'communities'),
    shot('/media/projects/nomad/courses.jpg', 'courses and classmates'),
  ],
  project3: [
    shot(
      '/media/projects/synapse/chat.jpg',
      'group chat with colour-coded messages',
    ),
    shot(
      '/media/projects/synapse/voice.jpg',
      'Voice messages with estimated emotional cues',
    ),
    shot(
      '/media/projects/synapse/emotion.jpg',
      'estimated emotion breakdown for a message',
    ),
    shot('/media/projects/synapse/heatmap.jpg', 'emotion labels on a map'),
    shot('/media/projects/synapse/group.jpg', 'creating a group chat'),
    shot(
      '/media/hackathons/hackharvard-2025.jpg',
      'the team at HackHarvard 2025, Cambridge MA',
    ),
  ],
  project4: [
    shot('/media/projects/hive/explore.jpg', 'study groups to join'),
    shot('/media/projects/hive/overview.jpg', 'study group overview'),
    shot('/media/projects/hive/group.jpg', 'group chat'),
    shot('/media/projects/hive/chat.jpg', 'AI assistant in a study group'),
  ],
}

function linkLabel(href: string) {
  if (href.includes('youtu')) return 'demo'
  if (href.includes('github')) return 'source'
  return 'live site'
}

function Gallery({ p }: { p: Project }) {
  if (p.id === 'project-notate')
    return (
      <figure className="md:max-w-[58rem]">
        <PianoRoll className="aspect-[21/9] w-full" />
        <figcaption className="label mt-2">
          illustration of a musical phrase and continuation
        </figcaption>
      </figure>
    )
  const shots = SHOTS[p.id] ?? []
  if (!shots.length) return null
  return (
    <ScrollRow
      label={`${p.name} · ${shots.length} images`}
      className="[--tile-h:clamp(11rem,40vw,14rem)] md:[--tile-h:clamp(14rem,20vw,19rem)]"
    >
      {shots.map((s) => {
        const [w, h] = IMAGE_SIZES[s.src] ?? [16, 10]
        return (
          <div
            key={s.src}
            className="shrink-0"
            style={{ width: `calc(var(--tile-h) * ${w / h})` }}
          >
            <a
              href={s.src}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <figure>
                <div
                  className="bg-mist relative overflow-hidden"
                  style={{ aspectRatio: `${w} / ${h}` }}
                >
                  <Image
                    src={s.src}
                    alt={s.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 80vw, 36vw"
                  />
                </div>
                <figcaption className="label mt-2">{s.label}</figcaption>
              </figure>
            </a>
          </div>
        )
      })}
    </ScrollRow>
  )
}

export default function WorkPage() {
  return (
    <>
      <PageHead
        title="Work"
        standfirst={TAGLINE}
        contents={PROJECTS.map((p) => ({ label: p.name, href: `#${p.id}` }))}
      />

      {PROJECTS.map((p, i) => {
        const key = NOTE_KEY[p.id]
        const paragraphs = key ? NOTES[key] : [p.description]
        const links = [
          p.link && { href: p.link, label: linkLabel(p.link) },
          p.devpost && { href: p.devpost, label: 'devpost' },
          p.repo && p.repo !== p.link && { href: p.repo, label: 'source' },
        ].filter(Boolean) as { href: string; label: string }[]
        return (
          <article
            key={p.id}
            id={p.id}
            className="section-max section-pad scroll-mt-16 py-12 md:py-20"
          >
            <div className="border-ink flex items-baseline justify-between gap-6 border-t pt-4">
              <p className="label">
                {String(i + 1).padStart(2, '0')} ·{' '}
                {p.kind ? PROJECT_KIND_LABEL[p.kind] : 'build'}
              </p>
              <p className="label">{p.timeframe}</p>
            </div>
            <h2 className="mt-6 md:mt-8">
              <Rise>
                <span className="display block text-[clamp(3rem,7vw,7rem)]">
                  {p.name}
                </span>
              </Rise>
            </h2>

            <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12">
              <Fade className="md:col-span-4">
                {p.outcome && (
                  <p className="text-ink text-[18px] leading-snug font-medium">
                    {p.outcome}
                  </p>
                )}
                <p className="label mt-2">
                  {p.role}
                  {p.tags ? ` · ${p.tags.join(', ')}` : ''}
                </p>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
                  {links.map((l) => (
                    <SmartLink
                      key={l.href}
                      href={l.href}
                      className="text-ink hover-line"
                    >
                      {l.label} →
                    </SmartLink>
                  ))}
                </div>
              </Fade>
              <Fade className="md:col-span-7 md:col-start-6" delay={0.1}>
                {paragraphs.map((para, j) => (
                  <p
                    key={j}
                    className="text-ink-soft max-w-[62ch] text-[17px] leading-relaxed [&+&]:mt-3"
                  >
                    {para}
                  </p>
                ))}
                {!key && p.points && p.points.length > 0 && (
                  <ul className="mt-5">
                    {p.points.map((point) => (
                      <li
                        key={point}
                        className="border-line text-ink border-t py-2 text-[15px] leading-snug"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
              </Fade>
            </div>

            <div className="mt-10 md:mt-12">
              <Gallery p={p} />
            </div>
          </article>
        )
      })}

      <section className="section-max section-pad pb-12 md:pb-16">
        <SmartLink
          href="/music-technology"
          className="group border-line grid gap-4 border-y py-6 md:grid-cols-12 md:items-center md:gap-8"
        >
          <span className="text-ink-soft text-sm md:col-span-3">
            selected portfolio
          </span>
          <span className="md:col-span-8">
            <span className="display-soft block text-3xl md:text-4xl">
              Music &amp; technology
            </span>
            <span className="text-ink-soft mt-3 block text-base">
              I explore movement, musical exchange, and songwriting in Inkform
              拳墨, 蝶戀花 — Butterflies in Love with Flowers, and Regrets.
            </span>
          </span>
          <span
            aria-hidden
            className="text-2xl transition-transform group-hover:translate-x-1 md:text-right"
          >
            →
          </span>
        </SmartLink>
      </section>

      <Next href="/tech" label="Tech" />
    </>
  )
}
