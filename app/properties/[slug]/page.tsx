import Link from 'next/link'
import { checkSlug } from '@/lib/slug'
import { notFound, permanentRedirect } from 'next/navigation'
import { RatingSummary } from '@/components/Ratings'
import { ReviewCard } from '@/components/ReviewCard'
import { bedroomList, rentRange, sizeLabel } from '@/lib/format'
import { allSlugs, getPropertyBySlug } from '@/lib/archive'

export const generateStaticParams = () => allSlugs.properties.map((slug) => ({ slug }))

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  // `params` is a promise in Next 16; the slug is the URL segment, matched
  // by getPropertyBySlug.
  const { slug } = await params
  const check = checkSlug(slug)
  if ('redirectTo' in check) permanentRedirect(`/properties/${check.redirectTo}`)
  if ('notFound' in check) notFound()
  const property = getPropertyBySlug(slug)

  if (!property) notFound()

  const hasReviews = property.reviewCount > 0

  // The facts the site knows, and a single line naming what it does not, rather
  // than a grid of "not listed".
  const rent = rentRange(property.rent_min, property.rent_max, property.rent_basis)
  const size = sizeLabel(property.unit_count, property.stories)
  const known: [string, React.ReactNode | null][] = [
    ['Rent', rent && <span className="tnum">{rent}</span>],
    ['Bedrooms', property.bedrooms.length ? bedroomList(property.bedrooms) : null],
    ['Size', size && <span className="tnum">{size}</span>],
    ['Area', property.neighborhood],
    [
      'Website',
      property.website && (
        // Stretched over the cell like the company link; opens the building's
        // own site without telling it which page sent the visitor.
        <a
          href={property.website}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-2 after:absolute after:inset-0"
        >
          {URL.canParse(property.website) ? new URL(property.website).hostname.replace(/^www\./, '') : property.website}
        </a>
      ),
    ],
    [
      'Managed by',
      property.company && (
        // The link stretches over the whole cell so the tap target is the cell.
        <Link href={`/companies/${property.company.slug}`} className="text-accent underline underline-offset-2 after:absolute after:inset-0">
          {property.company.name}
        </Link>
      ),
    ],
  ]
  const facts = known.filter(([, value]) => value)
  const missing = [
    !rent && 'Rent',
    !property.bedrooms.length && 'bedrooms',
    !property.company && 'the management company',
  ].filter((x): x is string => Boolean(x))

  return (
    <div className="mx-auto max-w-6xl px-4 pt-2 md:px-6 md:pt-6 lg:grid lg:grid-cols-[minmax(0,42rem)_20rem] lg:justify-between lg:gap-x-12">
      <header className="lg:col-start-1">
        <Link href="/" className="inline-flex h-11 items-center text-meta text-ink-soft hover:text-ink">
          ← All properties
        </Link>
        <h1 className="mt-2 text-heading font-semibold md:text-display">{property.name}</h1>
        <p className="mt-1 text-meta text-muted">{property.address}</p>
      </header>

      {/* Mobile: directly under the title so it lands above the fold.
          Desktop: a sticky column beside everything else. */}
      <aside
        id="summary"
        className="mt-6 border-y border-rule py-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-8 lg:self-start lg:border lg:bg-surface lg:p-6"
      >
        {hasReviews ? (
          <RatingSummary averages={property.averages} reviewCount={property.reviewCount} />
        ) : (
          <p className="text-title font-semibold text-balance">No reviews.</p>
        )}
      </aside>

      <div className="lg:col-start-1">
        {facts.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden border border-rule bg-rule [&>:last-child:nth-child(odd)]:col-span-2">
            {facts.map(([label, value]) => (
              <Fact key={label} label={label}>
                {value}
              </Fact>
            ))}
          </dl>
        )}
        {rent && (
          <p className="mt-3 text-meta text-muted">
            Rent is as listed by the building or rental sites and may be out of date. Check the building&rsquo;s own
            site for current prices and fees.
          </p>
        )}
        {missing.length > 0 && (
          <p className="mt-3 text-meta text-muted">
            {sentence(missing)} {missing.length === 1 ? 'is' : 'are'} not listed for this building.
          </p>
        )}

        {hasReviews && (
          <section className="mt-10" aria-labelledby="reviews-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 id="reviews-heading" className="text-title font-semibold">
                {property.reviewCount} {property.reviewCount === 1 ? 'review' : 'reviews'}
              </h2>
              <p className="text-meta text-muted">Newest first</p>
            </div>
            <div className="mt-4">
              {property.reviews.map((review) => (
                <ReviewCard key={review.created_at} review={review} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative bg-bg px-4 py-3">
      <dt className="text-meta text-muted">{label}</dt>
      <dd className="text-body font-semibold">{children}</dd>
    </div>
  )
}

/** "Rent", "Rent and bedrooms", "Rent, bedrooms and the management company". */
function sentence(items: string[]): string {
  const text = items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : (items[0] ?? '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
