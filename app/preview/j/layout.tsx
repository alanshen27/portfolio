import { Doto, Fraunces, Hanken_Grotesk, Instrument_Sans, Jost, Michroma, Syne, Unbounded } from 'next/font/google'

const unbounded = Unbounded({ variable: '--font-unbounded', subsets: ['latin'], weight: 'variable', preload: false })
const jost = Jost({ variable: '--font-jost', subsets: ['latin'], weight: 'variable', preload: false })
const doto = Doto({ variable: '--font-doto', subsets: ['latin'], weight: 'variable', preload: false })
const fraunces = Fraunces({ variable: '--font-fraunces', subsets: ['latin'], weight: 'variable', style: ['normal', 'italic'], axes: ['opsz', 'SOFT'], preload: false })
const syne = Syne({ variable: '--font-syne', subsets: ['latin'], weight: 'variable', preload: false })
const hanken = Hanken_Grotesk({ variable: '--font-hanken', subsets: ['latin'], weight: 'variable', preload: false })
const isans = Instrument_Sans({ variable: '--font-isans', subsets: ['latin'], weight: 'variable', preload: false })
const michroma = Michroma({ variable: '--font-michroma', subsets: ['latin'], weight: '400', preload: false })

export default function JLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${unbounded.variable} ${jost.variable} ${doto.variable} ${fraunces.variable} ${syne.variable} ${hanken.variable} ${isans.variable} ${michroma.variable}`}>{children}</div>
}
