import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Guidelines, terms and privacy — UIUC Housing Review',
  description: 'How reviews worked on UIUC Housing Review, the terms of using it, what it keeps, and how to reach it.',
}

const CONTACT_EMAIL = 'contact@uiuchousing.com'

/**
 * The site's rules in one page, in plain language, with an anchor per section
 * (#guidelines, #terms, #privacy, #contact) for the links elsewhere on the site.
 * Facts here must match the code: what is logged, kept and shown.
 */
export default function PoliciesPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:px-6">
      <h1 className="text-display font-semibold tracking-tight">Guidelines, terms and privacy</h1>
      <p className="mt-4 text-body text-ink-soft">
        UIUC Housing Review was a free review site run by an Illinois student, and is now a read-only
        archive: nobody can sign in or post. It is not affiliated with the University of Illinois or
        with any landlord or management company. Last updated December 2026.
      </p>
      <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-body">
        <a href="#guidelines" className="underline">Guidelines</a>
        <a href="#terms" className="underline">Terms</a>
        <a href="#privacy" className="underline">Privacy</a>
        <a href="#contact" className="underline">Contact</a>
      </nav>

      <Section id="guidelines" title="Community guidelines">
        <p>Reviewers were asked to write about their own time living in the building, to be specific, and to keep facts apart from opinions.</p>
        <p className="font-semibold">They were asked not to:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>name or describe individual staff members, other tenants or anyone else, or share phone numbers, emails or unit numbers;</li>
          <li>harass or threaten anyone, or use slurs;</li>
          <li>review a building you didn&rsquo;t live in, or one you own, manage, work for, or were paid to review;</li>
          <li>advertise or post spam.</li>
        </ul>
        <p>
          Posting took a verified @illinois.edu address, and each account could review a building once. A
          review is hidden if it breaks these guidelines, never for being negative. To change or withdraw
          your own review, or to report one, email{' '}
          <Email />.
        </p>
        <p>
          <strong className="font-semibold">Landlords and managers:</strong> if a review states something
          false as fact, email us and point to the statement. Opinions about a building stay up.
        </p>
      </Section>

      <Section id="terms" title="Terms of use">
        <p>
          By using the site you agree to these terms.
        </p>
        <p>
          Reviewers own their reviews, and let the site store and show them for as long as they stay
          posted.
        </p>
        <p>
          Building details (rent, bedrooms, size, managers) come from public records and rental listings,
          were last updated in 2026, and may be out of date or wrong; check with the building before you sign anything. Reviews are
          their authors&rsquo; opinions, not the site&rsquo;s.
        </p>
        <p>
          Please don&rsquo;t collect its content in bulk with automated tools. The site is provided as
          it is, without warranties, and to the extent the law allows, its operator is not liable for how
          it is used. These terms may change; the date above shows the latest version.
        </p>
      </Section>

      <Section id="privacy" title="Privacy">
        <p className="font-semibold">If you are visiting</p>
        <p>
          The site has no accounts, cookies, analytics or advertising. Vercel, which hosts it, keeps its
          own technical logs of visits.
        </p>
        <p className="font-semibold">If you signed in or posted</p>
        <p>
          Your review is shown without your name or email. The accounts and the database behind the
          original site are being deleted as it is retired. One private, offline copy, which includes
          reviewers&rsquo; @illinois.edu addresses, is kept only to check who wrote a review when someone
          asks to change or remove it, and for as long as the reviews are shown. Your address is never
          shown, sold or shared.
        </p>
        <p>
          To see, correct or delete your data, including your review, email <Email />.
        </p>
      </Section>

      <Section id="contact" title="Contact">
        <p>
          Email <Email /> for questions, removal requests, corrections to a building&rsquo;s details, or
          your data. Security problems too: please report them there privately rather than publicly.
        </p>
      </Section>
    </div>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mt-12 scroll-mt-4 border-t border-rule pt-6">
      <h2 id={`${id}-heading`} className="text-heading font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-4 flex flex-col gap-4 text-body">{children}</div>
    </section>
  )
}

function Email() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
      {CONTACT_EMAIL}
    </a>
  )
}
