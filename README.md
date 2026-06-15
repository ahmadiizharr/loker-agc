# Loker AGC — International Job Board CMS

An auto-generating (AGC) job board built with Next.js 14 (App Router) + SQLite. It aggregates
fresh job openings from multiple free sources, generates SEO-friendly pages, and refreshes
itself daily via cron — minimal maintenance.

Live: https://loker.ag5r.app

## Features

- **Multi-source aggregation** — The Muse, Arbeitnow, Remotive, Jobicy (no API key), plus
  optional Adzuna, Jooble, USAJobs (free keys), and **JobSpy** (LinkedIn, Indeed, Glassdoor,
  Google, ZipRecruiter via Python).
- **Adapter architecture** — each source is a module; sources without a configured key are
  skipped automatically.
- **SEO** — per-page meta titles/descriptions, JobPosting + BreadcrumbList JSON-LD schema,
  dynamic 1200×630 Open Graph share images, chunked sitemap index (scales to millions of
  pages), robots.txt, clean human-readable slugs, internal linking, pagination.
- **Public portal** — homepage with hero/search, `/jobs` with list + grid views, sorting,
  and filters (type, remote); taxonomy pages for country, category, company, remote.
- **Admin panel** — Job Browser/import, presets, JobSpy config, 12h auto-sweep, ad slots
  (header/footer/floating), API keys, settings. Cookie-based admin auth.
- **Automation** — daily import cron + 12-hour "latest jobs" sweep (fire-and-forget).
- **Dark / light mode**, responsive, professional job-portal UI.

## Stack

- Next.js 14 (App Router, server components)
- better-sqlite3 (WAL, FTS5 search)
- Python venv + python-jobspy (scraping bridge)
- PM2 + nginx + Let's Encrypt for deployment

## Setup

```bash
npm install
cp .env.example .env   # then edit values
npm run build
npm start              # serves on :3170
```

For JobSpy (optional, LinkedIn/Indeed/etc.):

```bash
python3 -m venv .venv
.venv/bin/pip install python-jobspy
```

### Environment

See `.env.example`. Key vars: `DATABASE_PATH`, `SITE_URL`, `SITE_NAME`, `BETTER_AUTH_SECRET`.

## Sources

| Source     | Key needed | Coverage              |
|------------|-----------|------------------------|
| The Muse   | no        | multi-country          |
| Arbeitnow  | no        | Europe / remote        |
| Remotive   | no        | remote global          |
| Jobicy     | no        | remote global          |
| Adzuna     | free key  | 16+ countries          |
| Jooble     | free key  | multi-country          |
| USAJobs    | free key  | US government          |
| JobSpy     | no (proxy recommended for LinkedIn) | LinkedIn, Indeed, Glassdoor, Google, ZipRecruiter |

## Disclaimer

This is an aggregator. Job listings come from public third-party sources; the operator is not
the employer. Listings link back to the original source for applications.

## License

MIT
