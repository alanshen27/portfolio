import type { Metadata } from 'next'
import { Anton, Bricolage_Grotesque, Caveat, Geist, Instrument_Serif } from 'next/font/google'

const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  weight: 'variable',
})

const caveat = Caveat({
  variable: '--font-hand',
  subsets: ['latin'],
  weight: 'variable',
})

const anton = Anton({
  variable: '--font-anton',
  subsets: ['latin'],
  weight: '400',
})

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
  weight: 'variable',
})

const serif = Instrument_Serif({
  variable: '--font-iserif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
})

export const metadata: Metadata = {
  title: 'Design preview',
  robots: { index: false, follow: false },
}

export default function PreviewLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={`${bricolage.variable} ${caveat.variable} ${anton.variable} ${serif.variable} ${geist.variable}`}>
      {/* The previews carry their own navigation and contact */}
      <style>{`#top > header, #top > footer { display: none; } main img, main video { filter: none !important; }`}</style>
      {children}
    </div>
  )
}
