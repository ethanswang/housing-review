import { expect, test } from '@playwright/test'

/**
 * Real status codes. A loading.tsx above a page makes it answer 200 even when
 * it calls notFound(), which shipped once (#25) and was fixed in #27.
 */
test('known pages answer 200 and unknown slugs a real 404', async ({ page }) => {
  for (const [path, status] of [
    ['/', 200],
    ['/properties/the-dean-campustown', 200],
    ['/companies/jsm-living', 200],
    ['/about', 200],
    // Hidden from the directory and search, but its link still works.
    ['/properties/alpha-delta-phi', 200],
    ['/signin', 404],
    ['/properties/does-not-exist', 404],
    ['/companies/does-not-exist', 404],
  ] as const) {
    const response = await page.goto(path)
    expect(response?.status(), path).toBe(status)
  }
})

test('a slug with capitals redirects to the page', async ({ page }) => {
  // Prebuilt pages are files, and a Mac's disk ignores case: it answers with the
  // lowercase page's file before the redirect can run. Linux and Vercel do not.
  test.skip(process.platform === 'darwin', 'needs a case-sensitive disk')
  await page.goto('/properties/The-Dean-Campustown')
  await expect(page).toHaveURL('/properties/the-dean-campustown')
})

test('a slug that cannot exist is a 404, not an error', async ({ request }) => {
  expect((await request.get('/properties/foo_bar')).status()).toBe(404)
  expect((await request.get('/companies/Bad_Slug')).status()).toBe(404)
})

test('a malformed rent limit in the URL is ignored rather than failing the directory', async ({ request }) => {
  for (const maxRent of ['1500.5', '999999']) {
    const response = await request.get(`/?maxRent=${maxRent}`)
    expect(response.status()).toBe(200)
    expect(await response.text()).not.toContain('This page couldn')
  }
})

test('pages refuse to be framed by other sites', async ({ request }) => {
  const response = await request.get('/')
  expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(response.headers()['x-frame-options']).toBe('DENY')
})

test('a reviewed building shows its scores and review, and offers no way to post', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('region', { name: 'Results' }).getByRole('link').first().click()
  await expect(page).toHaveURL('/properties/the-dean-campustown')
  await expect(page.locator('#summary')).toContainText('out of 5 · 1 review')
  await expect(page.getByText('A made-up review for the browser tests.')).toBeVisible()
  await expect(page.getByRole('main').locator('form, button')).toHaveCount(0)
})
