import type { Metadata, Viewport } from 'next'
import { Doto, Instrument_Sans } from 'next/font/google'
import { ConceptJ } from '@/components/concept-j'

const doto = Doto({ variable: '--font-doto', subsets: ['latin'], weight: 'variable' })
const isans = Instrument_Sans({ variable: '--font-isans', subsets: ['latin'], weight: 'variable' })

export const metadata: Metadata = { alternates: { canonical: '/space' } }

export const viewport: Viewport = { themeColor: '#0A0807' }

export default function Space() {
  return (
    <div className={`${doto.variable} ${isans.variable}`}>
      {/* The story page carries its own navigation and contact, and is dark to the edges */}
      <style>{`#top > header, #top > footer { display: none; } main img, main video { filter: none !important; } body { background: #0A0807; }`}</style>
      <ConceptJ />
    </div>
  )
}
