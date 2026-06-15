import { listJobs, facetCountries, facetCategories, facetJobTypes } from '@/lib/jobs';
import { JobCard, JobGridCard, Sidebar, Pagination } from '@/components/ui';
import { buildMetadata } from '@/lib/meta';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export function generateMetadata({ searchParams }: { searchParams: any }): Metadata {
  const q = (searchParams?.q || '').trim();
  const page = parseInt(searchParams?.page || '1', 10) || 1;
  const title = q ? `"${q}" Jobs` : 'All Jobs';
  return buildMetadata({
    title: page > 1 ? `${title} — Page ${page}` : title,
    description: q
      ? `Browse the latest ${q} job openings from around the world. Apply to fresh international vacancies updated daily.`
      : 'Browse all international job openings, updated daily from trusted sources. Filter by type, sort, and switch between list and grid views.',
    path: q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs',
    keywords: q ? [q, `${q} jobs`, `${q} careers`] : [],
  });
}

const SORTS: [string, string][] = [
  ['newest', 'Newest first'],
  ['oldest', 'Oldest first'],
  ['title', 'Title (A–Z)'],
  ['company', 'Company (A–Z)'],
];

export default function JobsPage({ searchParams }: { searchParams: any }) {
  const page = parseInt(searchParams?.page || '1', 10) || 1;
  const q = (searchParams?.q || '').trim();
  const view = searchParams?.view === 'grid' ? 'grid' : 'list';
  const sort = ['newest', 'oldest', 'title', 'company'].includes(searchParams?.sort) ? searchParams.sort : 'newest';
  const jobType = (searchParams?.type || '').trim();
  const remote = searchParams?.remote === '1';

  const { jobs, total, pages } = listJobs({
    page, search: q || undefined, sort, jobType: jobType || undefined, remote: remote || undefined,
  });
  const countries = facetCountries();
  const categories = facetCategories();
  const jobTypes = facetJobTypes(12);

  // build a querystring preserving filters, swapping one key
  const baseParams: Record<string, string> = {};
  if (q) baseParams.q = q;
  if (sort !== 'newest') baseParams.sort = sort;
  if (jobType) baseParams.type = jobType;
  if (remote) baseParams.remote = '1';
  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams({ ...baseParams } as any);
    for (const [k, v] of Object.entries(extra)) { if (v === undefined || v === '') p.delete(k); else p.set(k, v); }
    p.delete('page');
    const s = p.toString();
    return s ? `/jobs?${s}` : '/jobs';
  };
  const paginationBase = qs({ view: view === 'grid' ? 'grid' : undefined });
  const hasFilters = q || jobType || remote || sort !== 'newest';

  return (
    <div className="container">
      <div className="layout">
        <main>
          <div className="breadcrumb"><a href="/">Home</a> / Jobs{q ? ` / "${q}"` : ''}</div>
          <form className="searchbar" action="/jobs" method="get" style={{ marginBottom: 18, boxShadow: 'var(--shadow)' }}>
            <input type="text" name="q" defaultValue={q} placeholder="Search jobs by title, company, keyword…" />
            {jobType ? <input type="hidden" name="type" value={jobType} /> : null}
            {remote ? <input type="hidden" name="remote" value="1" /> : null}
            {view === 'grid' ? <input type="hidden" name="view" value="grid" /> : null}
            <button className="btn" type="submit">Search</button>
          </form>

          <div className="section-head" style={{ marginBottom: 12 }}>
            <h2 className="section-title">{q ? `Results for "${q}"` : 'All Jobs'} <span className="count">({total.toLocaleString()})</span></h2>
          </div>

          {/* Toolbar: view toggle + sort + filters (GET form, works without JS) */}
          <form className="jobs-toolbar" action="/jobs" method="get">
            {q ? <input type="hidden" name="q" value={q} /> : null}
            <div className="view-toggle">
              <a href={qs({ view: undefined })} className={view === 'list' ? 'active' : ''} title="List view" aria-label="List view">☰</a>
              <a href={qs({ view: 'grid' })} className={view === 'grid' ? 'active' : ''} title="Grid view" aria-label="Grid view">▦</a>
            </div>
            {view === 'grid' ? <input type="hidden" name="view" value="grid" /> : null}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <label htmlFor="sort">Sort</label>
              <select id="sort" name="sort" defaultValue={sort} onChange={undefined}>
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <label htmlFor="type">Type</label>
              <select id="type" name="type" defaultValue={jobType}>
                <option value="">All types</option>
                {jobTypes.map((t) => <option key={t.value} value={t.value}>{t.value} ({t.count})</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <label htmlFor="remote" style={{ margin: 0 }}>Remote only</label>
              <input id="remote" type="checkbox" name="remote" value="1" defaultChecked={remote} />
            </div>
            <button className="btn" type="submit" style={{ padding: '9px 16px' }}>Apply</button>
            {hasFilters ? <a className="btn btn-outline" href={view === 'grid' ? '/jobs?view=grid' : '/jobs'} style={{ padding: '9px 16px' }}>Reset</a> : null}
          </form>

          {jobs.length === 0 ? (
            <div className="empty">No jobs found{q ? ` for "${q}"` : ''}. Try a different keyword or reset filters.</div>
          ) : view === 'grid' ? (
            <div className="jobs-grid">
              {jobs.map((j) => <JobGridCard key={j.id} job={j} />)}
            </div>
          ) : (
            jobs.map((j) => <JobCard key={j.id} job={j} />)
          )}

          <Pagination page={page} pages={pages} base={paginationBase} />
        </main>
        <Sidebar countries={countries} categories={categories} />
      </div>
    </div>
  );
}
