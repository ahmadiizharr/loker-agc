'use client';
import { Job } from '@/lib/jobs';

function initials(s: string | null): string {
  if (!s) return '?';
  const parts = s.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || s[0].toUpperCase();
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return '';
  // SQLite datetime('now') is UTC without timezone marker — normalize to UTC
  let s = dateStr.trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) s = s.replace(' ', 'T') + 'Z';
  const d = new Date(s).getTime();
  if (isNaN(d)) return '';
  const diff = Date.now() - d;
  const day = 86400000;
  if (diff < 0) return 'just now';
  if (diff < 3600000) return `${Math.max(1, Math.floor(diff / 60000))}m ago`;
  if (diff < day) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 30 * day) return `${Math.floor(diff / day)}d ago`;
  return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function postedLabel(job: Job): string {
  // Prefer real source date; fall back to when we added it to the site.
  const t = timeAgo(job.published_at) || timeAgo(job.imported_at);
  if (!t) return '';
  return job.published_at ? `Posted ${t}` : `Added ${t}`;
}

export function JobCard({ job }: { job: Job }) {
  const locIsRemote = job.location && /^(remote|anywhere|worldwide)$/i.test(job.location.trim());
  const showLocation = job.location && !(locIsRemote && job.remote);
  return (
    <article className="job-card">
      {(() => { const lbl = postedLabel(job); return lbl ? <span className="posted">{lbl}</span> : null; })()}
      <div className="jc-top">
        {job.company_logo ? (
          <img
            src={job.company_logo}
            alt={job.company || ''}
            className="jc-logo"
            loading="lazy"
            onError={(e) => {
              const t = e.currentTarget;
              const fb = t.nextElementSibling as HTMLElement | null;
              t.style.display = 'none';
              if (fb) fb.style.display = 'grid';
            }}
          />
        ) : null}
        <div className="jc-logo-fallback" style={{ display: job.company_logo ? 'none' : 'grid' }}>{initials(job.company)}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3><a href={`/job/${job.slug}`}>{job.title}</a></h3>
          {job.company ? <div className="company">{job.company}</div> : null}
          <div className="job-meta">
            {showLocation ? <span className="pill">📍 {job.location}</span> : null}
            {job.remote ? <span className="pill remote">🌐 Remote</span> : null}
            {job.job_type ? <span className="pill">🕒 {job.job_type}</span> : null}
            {job.salary ? <span className="pill salary">💰 {job.salary}</span> : null}
            {job.category && !job.salary ? <span className="pill">🏷️ {job.category}</span> : null}
          </div>
          {job.excerpt ? <p className="excerpt">{job.excerpt}</p> : null}
        </div>
      </div>
    </article>
  );
}

export function JobGridCard({ job }: { job: Job }) {
  const locIsRemote = job.location && /^(remote|anywhere|worldwide)$/i.test(job.location.trim());
  const showLocation = job.location && !(locIsRemote && job.remote);
  return (
    <article className="job-grid-card">
      <div className="gc-head">
        {job.company_logo ? (
          <img
            src={job.company_logo}
            alt={job.company || ''}
            className="gc-logo"
            loading="lazy"
            onError={(e) => { const t = e.currentTarget; const fb = t.nextElementSibling as HTMLElement | null; t.style.display = 'none'; if (fb) fb.style.display = 'grid'; }}
          />
        ) : null}
        <div className="gc-logo-fallback" style={{ display: job.company_logo ? 'none' : 'grid' }}>{initials(job.company)}</div>
        <div style={{ minWidth: 0 }}>
          <h3><a href={`/job/${job.slug}`}>{job.title}</a></h3>
          {job.company ? <div className="gc-company">{job.company}</div> : null}
        </div>
      </div>
      <div className="gc-meta">
        {showLocation ? <span className="pill">📍 {job.location}</span> : null}
        {job.remote ? <span className="pill remote">🌐 Remote</span> : null}
        {job.job_type ? <span className="pill">🕒 {job.job_type}</span> : null}
        {job.salary ? <span className="pill salary">💰 {job.salary}</span> : null}
      </div>
      <div className="gc-foot">
        <span>{job.category ? (job.category.length > 26 ? job.category.slice(0, 24) + '…' : job.category) : ''}</span>
        <span>{postedLabel(job)}</span>
      </div>
    </article>
  );
}

export function Pagination({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const sep = base.includes('?') ? '&' : '?';
  const url = (p: number) => (p === 1 && !base.includes('?') ? base : `${base}${sep}page=${p}`);
  const nums: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let i = start; i <= end; i++) nums.push(i);
  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? <a href={url(page - 1)} rel="prev">‹ Prev</a> : null}
      {start > 1 ? <a href={url(1)}>1</a> : null}
      {start > 2 ? <span>…</span> : null}
      {nums.map((n) => (n === page ? <span key={n} className="current">{n}</span> : <a key={n} href={url(n)}>{n}</a>))}
      {end < pages - 1 ? <span>…</span> : null}
      {end < pages ? <a href={url(pages)}>{pages}</a> : null}
      {page < pages ? <a href={url(page + 1)} rel="next">Next ›</a> : null}
    </nav>
  );
}

export function Sidebar({ countries, categories }: { countries: { value: string; count: number }[]; categories: { value: string; count: number }[] }) {
  return (
    <aside>
      <div className="card">
        <h4>Top Countries</h4>
        <div className="facet-list">
          {countries.slice(0, 10).map((c) => (
            <a key={c.value} href={`/country/${encodeURIComponent(c.value)}`}>
              <span>{c.value}</span><span className="count">{c.count}</span>
            </a>
          ))}
        </div>
      </div>
      {categories.length ? (
        <div className="card">
          <h4>Categories</h4>
          <div className="facet-list">
            {categories.slice(0, 10).map((c) => (
              <a key={c.value} href={`/category/${encodeURIComponent(c.value)}`}>
                <span>{c.value}</span><span className="count">{c.count}</span>
              </a>
            ))}
          </div>
        </div>
      ) : null}
      <div className="card" style={{ background: 'var(--accent)', borderColor: 'transparent' }}>
        <h4 style={{ color: 'var(--primary)' }}>Looking for remote?</h4>
        <p style={{ fontSize: 14, color: 'var(--text-2)', margin: '0 0 14px' }}>Browse work-from-anywhere roles updated daily.</p>
        <a className="btn btn-block" href="/remote">View Remote Jobs</a>
      </div>
    </aside>
  );
}
