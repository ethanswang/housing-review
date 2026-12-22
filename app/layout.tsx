import type { Metadata } from 'next'
import Link from 'next/link'
import { Public_Sans } from 'next/font/google'
import './globals.css'

const body = Public_Sans({
  subsets: ['latin'],
  variable: '--font-public-sans',
})

export const metadata: Metadata = {
  title: 'UIUC Housing Review — apartment reviews by Illinois students',
  description:
    'An archived, student-run housing review site for the University of Illinois: Champaign-Urbana apartments and management companies, rated on maintenance, communication, and value.',
  // Kept out of search results: an archive of mostly unreviewed buildings is
  // not what someone searching for an address needs.
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={body.variable}>
      <body className="min-h-screen flex flex-col antialiased">
        <header className="border-b border-rule">
          <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-6 px-4 py-3 md:px-6">
            <Link href="/" className="flex min-h-11 items-center text-title font-semibold tracking-tight">
              UIUC Housing Review
            </Link>
            <div className="flex flex-wrap items-baseline gap-x-6">
              <p className="pb-1 text-meta text-muted">
                Archived student project · Not affiliated with UIUC or any landlord
              </p>
              <Link href="/about" className="flex min-h-11 items-center text-meta font-semibold underline">
                About this project
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-16 border-t border-rule">
          <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
            <p className="max-w-2xl text-meta text-ink-soft">
              Reviews were written by students and reflect their own experiences. The site no longer takes new ones.
            </p>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-meta text-muted">
              <span>Built for the r/UIUC community</span>
              <Link href="/policies" className="underline">Guidelines, terms &amp; privacy</Link>
              <Link href="/policies#contact" className="underline">Contact</Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
