/**
 * All of the archived site's data: buildings and companies from
 * archive-data.json, exported from the database when the site stopped taking
 * reviews, and the reviews from ARCHIVE_REVIEWS.
 *
 * The rules match the API's SQL (server/src/repositories/), so every search
 * and link answers as it did when the site was live.
 */
import data from './archive-data.json'
import type {
  Averages,
  CompanyWithStats,
  PropertyDetail,
  PropertyFilters,
  PropertyWithStats,
  Review,
  SortKey,
} from './types'

type ArchivedReview = Review & { property: string }
type ArchivedProperty = Omit<PropertyWithStats, 'company' | 'averages' | 'reviewCount'> & {
  company: string | null
  /** `listed` is in the directory, `search_only` needs a search, `hidden` has only its own page. */
  visibility: 'listed' | 'search_only' | 'hidden'
}

// Kept out of the repository so a review can be withdrawn for good: edit the
// variable and redeploy. Production must not quietly build without it.
if (process.env.VERCEL_ENV === 'production' && !process.env.ARCHIVE_REVIEWS) {
  throw new Error('ARCHIVE_REVIEWS is not set')
}
const reviews: ArchivedReview[] = JSON.parse(process.env.ARCHIVE_REVIEWS || '[]')

function average(of: ArchivedReview[]): Averages {
  const mean = (key: keyof Averages) =>
    of.length ? Math.round((of.reduce((sum, r) => sum + r[key], 0) / of.length) * 10) / 10 : null
  return { overall: mean('overall'), maintenance: mean('maintenance'), communication: mean('communication'), value: mean('value') }
}

const companies = new Map(data.companies.map((company) => [company.slug, company]))

// In the database's slug order (hyphens ignored), which the sorts below rely on to break ties.
const properties = (data.properties as ArchivedProperty[]).map(({ visibility, company, ...property }) => {
  const own = reviews.filter((r) => r.property === property.slug)
  const stats: PropertyWithStats = {
    ...property,
    company: company ? (companies.get(company) ?? null) : null,
    averages: average(own),
    reviewCount: own.length,
  }
  return { visibility, stats }
})

const descending = (a: number | null, b: number | null) => (b ?? -Infinity) - (a ?? -Infinity) || 0
const ascending = (a: number | null, b: number | null) => (a ?? Infinity) - (b ?? Infinity) || 0

/** Ties go largest building first, then by slug. */
const SORTS: Record<SortKey, (a: PropertyWithStats, b: PropertyWithStats) => number> = {
  rating: (a, b) => descending(a.averages.overall, b.averages.overall) || descending(a.unit_count, b.unit_count),
  price: (a, b) => ascending(a.rent_min, b.rent_min) || descending(a.unit_count, b.unit_count),
  reviews: (a, b) => b.reviewCount - a.reviewCount || descending(a.unit_count, b.unit_count),
}

/** One page of the directory, with the total for the whole filter. */
export function listProperties(
  filters: PropertyFilters = {},
  page = 1,
  perPage = 24
): { properties: PropertyWithStats[]; total: number; totalPages: number } {
  const search = filters.search?.toLowerCase()
  const matches = properties
    .filter(({ visibility, stats: p }) =>
      (visibility === 'listed' || (search && visibility === 'search_only')) &&
      (!search || p.name.toLowerCase().includes(search) || p.address.toLowerCase().includes(search)) &&
      (!filters.companies?.length || (p.company && filters.companies.includes(p.company.slug))) &&
      (!filters.neighborhoods?.length || (p.neighborhood && filters.neighborhoods.includes(p.neighborhood))) &&
      (!filters.maxRent || (p.rent_min !== null && p.rent_min <= filters.maxRent)) &&
      (!filters.bedrooms?.length || p.bedrooms.some((b) => filters.bedrooms!.includes(b)))
    )
    .map(({ stats }) => stats)
    .sort(SORTS[filters.sort ?? 'rating'])
  return {
    properties: matches.slice((page - 1) * perPage, page * perPage),
    total: matches.length,
    totalPages: Math.max(1, Math.ceil(matches.length / perPage)),
  }
}

/** Every building and company with a page, for building the pages ahead of time. */
export const allSlugs = {
  properties: properties.map(({ stats }) => stats.slug),
  companies: data.companies.map((company) => company.slug),
}

export function getPropertyBySlug(slug: string): PropertyDetail | null {
  const property = properties.find(({ stats }) => stats.slug === slug)
  if (!property) return null
  const own = reviews
    .filter((r) => r.property === slug)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  return { ...property.stats, reviews: own }
}

export function getCompanyBySlug(slug: string): CompanyWithStats | null {
  const company = companies.get(slug)
  if (!company) return null
  const all = properties.filter(({ stats }) => stats.company?.slug === slug)
  const slugs = new Set(all.map(({ stats }) => stats.slug))
  const own = reviews.filter((r) => slugs.has(r.property))
  return {
    ...company,
    averages: average(own),
    reviewCount: own.length,
    properties: all.filter(({ visibility }) => visibility !== 'hidden').map(({ stats }) => stats).sort(SORTS.rating),
  }
}

/** What the directory's filters offer. Only companies with a listed building: any other would match nothing. */
export function getFilterOptions() {
  const all = properties.map(({ stats }) => stats)
  const listed = new Set(properties.filter((p) => p.visibility === 'listed').map((p) => p.stats.company?.slug))
  return {
    companies: data.companies.filter((company) => listed.has(company.slug)),
    neighborhoods: [...new Set(all.flatMap((p) => p.neighborhood ?? []))].sort(),
    bedrooms: [...new Set(all.flatMap((p) => p.bedrooms))].sort((a, b) => a - b),
    maxRent: Math.max(0, ...all.map((p) => p.rent_max ?? 0)),
  }
}
