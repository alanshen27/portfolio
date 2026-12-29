import { Field } from '@/components/concept-j-field'

const OPTIONS: { key: string; name: string; display: string; text: string; h1: string; h2: string; label: string }[] = [
  { key: 'a', name: 'Unbounded + Hanken Grotesk', display: 'var(--font-unbounded)', text: 'var(--font-hanken)', h1: 'font-light tracking-[-0.04em]', h2: 'font-light tracking-[-0.03em]', label: 'uppercase tracking-[0.18em]' },
  { key: 'b', name: 'Jost caps + Jost', display: 'var(--font-jost)', text: 'var(--font-jost)', h1: 'font-light uppercase tracking-[0.22em]', h2: 'font-light uppercase tracking-[0.2em]', label: 'uppercase tracking-[0.28em]' },
  { key: 'c', name: 'Doto + Instrument Sans', display: 'var(--font-doto)', text: 'var(--font-isans)', h1: 'font-black tracking-[-0.02em]', h2: 'font-black', label: 'uppercase tracking-[0.18em]' },
  { key: 'd', name: 'Fraunces + Hanken Grotesk', display: 'var(--font-fraunces)', text: 'var(--font-hanken)', h1: 'font-light tracking-[-0.03em]', h2: 'font-light tracking-[-0.02em]', label: 'uppercase tracking-[0.18em]' },
  { key: 'e', name: 'Syne + Instrument Sans', display: 'var(--font-syne)', text: 'var(--font-isans)', h1: 'font-extrabold tracking-[-0.03em]', h2: 'font-bold tracking-[-0.02em]', label: 'uppercase tracking-[0.18em]' },
  { key: 'f', name: 'Michroma + Hanken Grotesk', display: 'var(--font-michroma)', text: 'var(--font-hanken)', h1: 'uppercase tracking-[0.02em]', h2: 'uppercase tracking-[0.04em]', label: 'uppercase tracking-[0.2em]' },
]

export default function Page() {
  return (
    <div className="relative min-h-screen" style={{ background: '#0A0807', color: '#EDE3D6' }}>
      <Field />
      {/* the sky is held back here so every option is read on the same ground */}
      <div aria-hidden className="fixed inset-0" style={{ background: '#0A0807', opacity: 0.62 }} />
      <div className="relative z-10 grid grid-cols-2 gap-px">
        {OPTIONS.map((o) => (
          <div key={o.key} className="flex h-[450px] flex-col justify-end p-8" style={{ fontFamily: o.text }}>
            <p className="mb-auto text-[11px] opacity-60">
              {o.key} · {o.name}
            </p>
            <p className={`text-[11px] ${o.label}`} style={{ color: '#F08A3C' }}>
              02 / 07
            </p>
            <h2 className={`mt-1 text-[34px] leading-none ${o.h2}`} style={{ fontFamily: o.display }}>
              Projects
            </h2>
            <h1 className={`mt-6 text-[68px] leading-[0.95] ${o.h1}`} style={{ fontFamily: o.display }}>
              Alan Shen
            </h1>
            <p className="mt-4 max-w-[44ch] text-[17px] leading-snug">I build education software, contribute to research on AI and language learning, and write and perform music.</p>
            <p className="mt-3 text-[12px] opacity-60">Rolle, Switzerland · IB Diploma, Institut Le Rosey · 20 swimming medals · ~8,000 users</p>
          </div>
        ))}
      </div>
    </div>
  )
}
