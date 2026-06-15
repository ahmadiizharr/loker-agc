import { listJobs, facetCountries, facetCategories, totalJobs } from '@/lib/jobs';
import { JobCard, JobGridCard, Sidebar } from '@/components/ui';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function HomePage({ searchParams }: { searchParams: any }) {
  const view = searchParams?.view === 'list' ? 'list' : 'grid';
  const { jobs } = listJobs({ page: 1, pageSize: 12 });
  const countries = facetCountries();
  const categories = facetCategories();
  const total = totalJobs();
  const remoteCount = listJobs({ page: 1, pageSize: 1, remote: true }).total;
  const chips = ['Software Engineer', 'Marketing', 'Designer', 'Data Analyst', 'Product Manager', 'Sales'];

  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">🌍 Updated daily · {total.toLocaleString()} live openings</span>
          <h1>Find your next role in <span className="grad">international companies</span></h1>
          <p className="lead">Browse hand-aggregated job openings from trusted sources across the globe — remote and on-site, refreshed every day.</p>
          <form className="searchbar" action="/jobs" method="get">
            <input type="text" name="q" placeholder="Job title, company, or keyword…" aria-label="Search jobs" />
            <button className="btn btn-lg" type="submit">Search Jobs</button>
          </form>
          <div className="chips">
            {chips.map((c) => <a key={c} href={`/jobs?q=${encodeURIComponent(c)}`}>{c}</a>)}
          </div>
          <div className="hero-stats">
            <div className="stat"><div className="num">{total.toLocaleString()}</div><div className="lbl">Open positions</div></div>
            <div className="stat"><div className="num">{remoteCount.toLocaleString()}</div><div className="lbl">Remote roles</div></div>
            <div className="stat"><div className="num">{countries.length}+</div><div className="lbl">Countries</div></div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="layout">
          <main>
            <div className="section-head">
              <h2 className="section-title">Latest openings</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="view-toggle">
                  <a href="/?view=list" className={view === 'list' ? 'active' : ''} title="List view" aria-label="List view">☰</a>
                  <a href="/?view=grid" className={view === 'grid' ? 'active' : ''} title="Grid view" aria-label="Grid view">▦</a>
                </div>
                <a href="/jobs" style={{ fontSize: 14, fontWeight: 600 }}>View all →</a>
              </div>
            </div>
            {jobs.length === 0 ? (
              <div className="empty">No jobs yet. Run an import from the admin panel.</div>
            ) : view === 'grid' ? (
              <div className="jobs-grid">
                {jobs.map((j) => <JobGridCard key={j.id} job={j} />)}
              </div>
            ) : (
              jobs.map((j) => <JobCard key={j.id} job={j} />)
            )}
            <div style={{ marginTop: 18 }}>
              <a className="btn btn-outline btn-lg" href="/jobs">Browse all jobs →</a>
            </div>
          </main>
          <Sidebar countries={countries} categories={categories} />
        </div>
      </div>
    </>
  );
}
