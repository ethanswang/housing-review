import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About this project — UIUC Housing Review',
  description: 'What UIUC Housing Review was, how the full system worked, and what runs now that it is an archive.',
}

const REPO = 'https://github.com/ethanswang/housing-review'

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:px-6">
      <h1 className="text-heading font-semibold md:text-display">About this project</h1>
      <div className="mt-4 flex flex-col gap-4 text-body">
        <p>
          UIUC Housing Review let University of Illinois students review the apartments they had lived
          in. A student signed in with a code sent to their @illinois.edu address, rated a building on
          maintenance, communication and value, and the scores rolled up to the building and its
          management company. It opened in October 2026 and is now a read-only archive.
        </p>
        <p>
          The buildings, the search and filters, and the reviews are the ones the live site had. Signing
          in, posting and reporting are gone.
        </p>
        <p>
          <a href={REPO} className="font-semibold text-accent underline underline-offset-2">Source code on GitHub</a>
        </p>
      </div>

      <Section title="How the live site worked">
        <ul className="list-disc space-y-2 pl-6">
          <li><Term>Website:</Term> Next.js on Vercel. Filters live in the URL, so any view can be shared.</li>
          <li><Term>API:</Term> Fastify and TypeScript, in a Docker container on AWS EC2, behind Caddy for HTTPS.</li>
          <li><Term>Database:</Term> PostgreSQL on AWS RDS, in a private network the internet could not reach. Search, sorting and averages were SQL.</li>
          <li><Term>Sign-in:</Term> Supabase Auth sent the emailed codes. The API checked each token itself and decided who could post.</li>
          <li><Term>Infrastructure:</Term> defined in OpenTofu, with alarms on errors and storage.</li>
          <li><Term>Data:</Term> 1,019 buildings imported from City of Champaign and City of Urbana public records.</li>
        </ul>
      </Section>

      <Section title="What runs now">
        <p>
          Only the website. It reads a snapshot of the building data instead of the API, and building and
          company pages are generated ahead of time. The snapshot follows the same search and sorting
          rules as the SQL it replaced, and was checked against the live API before that was switched off.
        </p>
        <p>
          The API, its tests, the database migrations and the infrastructure code are all still in the
          repository.
        </p>
      </Section>

      <Section title="Questions and removals">
        <p>
          To have a review or your data removed, see{' '}
          <Link href="/policies#contact" className="underline">Contact</Link>.
        </p>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12 border-t border-rule pt-6">
      <h2 className="text-title font-semibold">{title}</h2>
      <div className="mt-4 flex flex-col gap-4 text-body">{children}</div>
    </section>
  )
}

function Term({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold">{children}</strong>
}
