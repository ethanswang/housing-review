# UIUC Housing Review

Apartment reviews from University of Illinois students. Champaign–Urbana buildings and
management companies were rated on **maintenance**, **communication**, and **value**, and the
ratings rolled up into scores you can search, filter, and compare.

**[www.uiuchousing.com](https://www.uiuchousing.com)**

> **Status: archived, December 2026.** The site opened in October 2026 and is now read-only.
> The buildings, search, filters and reviews are the ones the live site had; signing in, posting
> and reporting are gone. The last version of the full system is tagged
> [`full-stack-final`](https://github.com/ethanswang/housing-review/tree/full-stack-final).

Student-run, and not affiliated with the University of Illinois or any landlord.

## What runs now

Only the website, on Vercel. `lib/archive.ts` answers every search, filter and sort from a
snapshot of the building data, `lib/archive-data.json`. It follows the same rules as the API's SQL,
and was checked against the live API before the switch. Building and company pages are generated at
build time.

The reviews are not in this repository. They are in the `ARCHIVE_REVIEWS` environment variable, so
that an author can still have one removed.

## How the live system worked

```
Browser
   │
Next.js on Vercel ─────────── Supabase Auth (issued sign-in tokens)
   │ HTTPS
Fastify API  (Docker on EC2, TLS by Caddy)
   │ TLS, private subnet
PostgreSQL 17  (RDS)
```

- **Verified reviewers.** Posting took a code emailed to an `@illinois.edu` address, and each
  account got one review per building. Reviews were anonymous to readers.
- **Scores were averages of reviews, and nothing else.** A management company's score covered every
  review of its buildings.
- **The API decided who could do what.** It checked each token itself, took the author from the
  token rather than the request, and connected to the database as a restricted role.
- **Reports never hid a review by themselves.** They queued it for a person to look at. See
  [Moderation](docs/MODERATION.md).

| Path | What it is |
| --- | --- |
| `app/`, `components/`, `lib/` | The Next.js site, now the archive. |
| `server/` | The API: routes, repositories, migrations, and tests against real Postgres. No longer deployed. |
| `infra/` | OpenTofu for the AWS stack: network, EC2, RDS, alarms. No longer in use. |
| `supabase/` | The original Supabase schema, from before the API. |
| `docs/` | Design and operations documentation, below. |

### Documentation

Except for Design, these describe the live system as it was.

- [API](docs/API.md): running it, configuration, authentication, rate limiting.
- [API reference](docs/API-REFERENCE.md): every route, its parameters, responses and errors.
- [Database](docs/DATABASE.md): schema, trust model, indexes with measured query plans, loading the
  property list.
- [Infrastructure](docs/INFRASTRUCTURE.md): the AWS stack, costs, deploying, secrets.
- [Leaving AWS](docs/LEAVING-AWS.md): exporting the data and moving to another host.
- [Design](docs/DESIGN.md): type, colour, the rating display, and page layouts.
- [Moderation](docs/MODERATION.md): checking reports, hiding and restoring reviews.
- [Roadmap](docs/ROADMAP.md): work that was planned and not built.
- [Contributing](CONTRIBUTING.md): how changes were made and reviewed.

## Running it locally

Needs Node 24.

```bash
npm ci
npm run dev                        # http://localhost:3000
npm test                           # unit tests
npx playwright install chromium    # once
npm run test:e2e                   # browser tests
```

Without `ARCHIVE_REVIEWS` every building shows as unreviewed; [`.env.example`](.env.example)
describes it.

The API still runs too, with Docker for its database:

```bash
docker compose up -d --wait db     # Postgres 17 on localhost:5433
cd server
npm ci
npm run db:migrate && npm run db:seed
npm run dev                        # http://localhost:3001
npm test                           # runs against the compose database
```

`npm run db:seed` loads sample data. Its company and building names are real, but **every seeded
review is synthetic**: none of its text came from a tenant.

## Data

Buildings come from the City of Champaign's apartment-buildings layer and the City of Urbana's rental
registry, limited to the area around campus. The largest buildings also have rent, bedrooms, website
and management company, entered by hand from public listings. Everything else is left blank rather
than guessed. None of it has been updated since the site was archived. Every review on the site is
from a student.

## Security

See [SECURITY.md](SECURITY.md).

## License

Copyright © 2026 Ethan Wang. All rights reserved.

The source is public so that it can be read. No license is granted to copy, modify, or
redistribute it. GitHub's terms of service still allow viewing and forking it on GitHub.
