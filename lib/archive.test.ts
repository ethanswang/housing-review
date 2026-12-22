import { describe, expect, it, vi } from 'vitest'

const review = (property: string, overall: number, created_at: string) => ({
  property, overall, maintenance: 5, communication: 3, value: 2, body: 'Fixture review.', lease_term: '2025-26', created_at,
})
vi.stubEnv('ARCHIVE_REVIEWS', JSON.stringify([
  review('901-s-second-st', 4, '2026-10-05T00:00:00Z'),
  review('901-s-second-st', 5, '2026-11-05T00:00:00Z'),
  review('the-dean-campustown', 3, '2026-10-06T00:00:00Z'),
]))
const { getCompanyBySlug, getFilterOptions, getPropertyBySlug, listProperties } = await import('./archive')

const slugs = (filters: Parameters<typeof listProperties>[0]) =>
  listProperties(filters, 1, 2000).properties.map((p) => p.slug)

describe('listProperties', () => {
  it('browses listed buildings only; a search also finds the search-only ones, never hidden ones', () => {
    expect(listProperties().total).toBe(390)
    expect(slugs({})).not.toContain('701-s-gregory-street')
    expect(slugs({ search: '701 s gregory' })).toContain('701-s-gregory-street')
    expect(slugs({ search: ' ' })).toHaveLength(987) // 1,019 less the 32 hidden
  })

  it('takes search text literally', () => {
    for (const search of ['%', '_', 'Gr%en']) expect(slugs({ search })).toEqual([])
  })

  it('combines filters, and compares the rent limit with the cheapest unit', () => {
    const { properties } = listProperties({ maxRent: 1200, bedrooms: [0, 4], companies: ['gmh-communities'] }, 1, 100)
    expect(properties.map((p) => p.slug)).toContain('the-dean-campustown')
    for (const p of properties) {
      expect(p.rent_min).toBeLessThanOrEqual(1200)
      expect(p.bedrooms.some((b) => b === 0 || b === 4)).toBe(true)
      expect(p.company?.slug).toBe('gmh-communities')
    }
  })

  it('sorts unrated and unpriced buildings last', () => {
    expect(slugs({ sort: 'rating' }).slice(0, 2)).toEqual(['901-s-second-st', 'the-dean-campustown'])
    expect(slugs({ sort: 'reviews' })[0]).toBe('901-s-second-st')
    const rents = listProperties({ sort: 'price' }, 1, 2000).properties.map((p) => p.rent_min ?? Infinity)
    expect(rents).toEqual([...rents].sort((a, b) => (a === b ? 0 : a - b)))
  })

  it('pages without overlap, and keeps the total past the end', () => {
    const [one, two] = [listProperties({}, 1, 24), listProperties({}, 2, 24)]
    expect(one.totalPages).toBe(17)
    expect(new Set([...one.properties, ...two.properties].map((p) => p.slug)).size).toBe(48)
    expect(listProperties({}, 99, 24)).toMatchObject({ properties: [], total: 390 })
  })
})

describe('getPropertyBySlug', () => {
  it('averages the reviews and lists them newest first', () => {
    const property = getPropertyBySlug('901-s-second-st')
    expect(property).toMatchObject({ reviewCount: 2, averages: { overall: 4.5, maintenance: 5, communication: 3, value: 2 } })
    expect(property?.reviews.map((r) => r.overall)).toEqual([5, 4])
  })

  it('has no averages without reviews, and is null for an unknown slug', () => {
    expect(getPropertyBySlug('411-e-healey-st')).toMatchObject({ reviewCount: 0, averages: { overall: null }, reviews: [] })
    expect(getPropertyBySlug('nope')).toBeNull()
  })
})

describe('getCompanyBySlug', () => {
  it('rolls up its buildings’ reviews', () => {
    expect(getCompanyBySlug('gmh-communities')).toMatchObject({ reviewCount: 1, averages: { overall: 3 } })
    expect(getCompanyBySlug('nope')).toBeNull()
  })
})

it('offers only companies with a listed building', () => {
  const options = getFilterOptions()
  expect(options.companies.map((c) => c.slug)).not.toContain('campus-advantage')
  expect(options.neighborhoods).toContain('Campustown')
})
