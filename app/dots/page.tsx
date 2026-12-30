import type { Metadata, Viewport } from 'next'
import { Doto, Instrument_Sans } from 'next/font/google'
import { Dots } from '@/components/dots'

const doto = Doto({ variable: '--font-doto', subsets: ['latin'], weight: 'variable', axes: ['ROND'] })
const isans = Instrument_Sans({ variable: '--font-isans', subsets: ['latin'], weight: 'variable' })

export const metadata: Metadata = { alternates: { canonical: '/dots' }, robots: { index: false } }
export const viewport: Viewport = { themeColor: '#000000' }

export default function Page() {
  return (
    <div className={`${doto.variable} ${isans.variable}`}>
      {/* This page carries its own navigation and contact, and is black to the edges */}
      <style>{`#top > header, #top > footer { display: none; } main img, main video { filter: none !important; } body { background: #000; }`}</style>
      <Dots />
    </div>
  )
}
