import { getJobBySlug, relatedJobs, incrementViews } from '@/lib/jobs';
import { getSetting } from '@/lib/db';
import { JobCard } from '@/components/ui';
import { buildMetadata, jobSeo, SITE_URL, siteName } from '@/lib/meta';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

function initials(s: string | null): string {
  if (!s) return '?';
  const parts = s.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || s[0].toUpperCase();
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const job = getJobBySlug(params.slug);
  if (!job) return { title: 'Job not found' };
  const seo = jobSeo(job);
  return buildMetadata({
    title: seo.title,
    ogTitle: seo.ogTitle,
    description: seo.description,
    path: `/job/${job.slug}`,
    type: 'article',
    image: `${SITE_URL}/job/${job.slug}/opengraph-image`,
    keywords: [job.title, job.company || '', job.category || '', job.location || '', job.remote ? 'remote job' : ''].filter(Boolean),
  });
}

function schemas(job: any) {
  const posting: any = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description || job.excerpt || job.title,
    datePosted: job.published_at,
    identifier: { '@type': 'PropertyValue', name: job.company || siteName(), value: String(job.id) },
    hiringOrganization: job.company
      ? { '@type': 'Organization', name: job.company, logo: job.company_logo || undefined }
      : { '@type': 'Organization', name: siteName() },
    employmentType: job.job_type || undefined,
    directApply: false,
    url: `${SITE_URL}/job/${job.slug}`,
  };
  if (job.location && !job.remote) {
    posting.jobLocation = { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.location, addressCountry: job.country || undefined } };
  }
  if (job.remote) {
    posting.jobLocationType = 'TELECOMMUTE';
    posting.applicantLocationRequirements = { '@type': 'Country', name: job.country || 'Anywhere' };
  }
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${SITE_URL}/jobs` },
      { '@type': 'ListItem', position: 3, name: job.title, item: `${SITE_URL}/job/${job.slug}` },
    ],
  };
  return JSON.stringify([posting, breadcrumb]);
}

export default function JobDetailPage({ params }: { params: { slug: string } }) {
  const job = getJobBySlug(params.slug);
  if (!job) notFound();
  incrementViews(job.id);
  const related = relatedJobs(job, 5);
  const adsInline = getSetting('ads_footer') || '';
  let tags: string[] = [];
  try { tags = job.tags ? JSON.parse(job.tags) : []; } catch {}
  function fmtDate(s: string | null): string | null {
    if (!s) return null;
    let v = s.trim();
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(v)) v = v.replace(' ', 'T') + 'Z';
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  const posted = fmtDate(job.published_at);
  const added = fmtDate(job.imported_at);

  const ApplyBtn = ({ label }: { label: string }) =>
    job.apply_url ? <a className="btn btn-lg" href={job.apply_url} target="_blank" rel="nofollow noopener">{label} ↗</a> : null;

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemas(job) }} />
      <div className="layout">
        <main>
          <div className="breadcrumb">
            <a href="/">Home</a> / <a href="/jobs">Jobs</a>
            {job.country ? <> / <a href={`/country/${encodeURIComponent(job.country)}`}>{job.country}</a></> : null}
          </div>

          <article className="job-detail">
            <div className="jd-head">
              {job.company_logo ? <img src={job.company_logo} alt={job.company || ''} className="logo-img" /> : <div className="logo-fallback">{initials(job.company)}</div>}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h1>{job.title}</h1>
                {job.company ? <div className="jd-company">{job.company}</div> : null}
                <div className="job-meta" style={{ marginTop: 12 }}>
                  {job.location ? <span className="pill">📍 {job.location}</span> : null}
                  {job.remote ? <span className="pill remote">🌐 Remote</span> : null}
                  {job.job_type ? <span className="pill">🕒 {job.job_type}</span> : null}
                  {job.level ? <span className="pill">📈 {job.level}</span> : null}
                  {job.salary ? <span className="pill salary">💰 {job.salary}</span> : null}
                </div>
              </div>
            </div>

            <div className="apply-cta">
              <ApplyBtn label="Apply for this position" />
              {posted ? <span style={{ alignSelf: 'center', color: 'var(--muted)', fontSize: 14 }}>Posted {posted}</span> : added ? <span style={{ alignSelf: 'center', color: 'var(--muted)', fontSize: 14 }}>Added to site {added}</span> : null}
            </div>

            <div className="job-body" dangerouslySetInnerHTML={{ __html: job.description || `<p>${job.excerpt || 'No description provided. Click apply to view the full posting.'}</p>` }} />

            {tags.length ? (
              <div className="tag-row">
                {tags.slice(0, 14).map((t) => <a key={t} href={`/jobs?q=${encodeURIComponent(t)}`}>{t}</a>)}
              </div>
            ) : null}

            <div className="apply-cta" style={{ marginTop: 24 }}>
              <ApplyBtn label="Apply now" />
            </div>

            <div className="disclaimer">
              This listing was aggregated from a public source. {siteName()} is not the employer and does not guarantee the accuracy or availability of this position. Always verify details on the official application page before applying.
            </div>

            {adsInline ? <div style={{ margin: '20px 0' }} dangerouslySetInnerHTML={{ __html: adsInline }} /> : null}
          </article>

          {related.length ? (
            <section style={{ marginTop: 36 }}>
              <div className="section-head"><h2 className="section-title">Similar jobs</h2></div>
              {related.map((r) => <JobCard key={r.id} job={r} />)}
            </section>
          ) : null}
        </main>

        <aside>
          <div className="card">
            <h4>Job Overview</h4>
            <div className="overview-list">
              {job.company ? <div className="row"><span className="k">Company</span><span className="v">{job.company}</span></div> : null}
              {job.location ? <div className="row"><span className="k">Location</span><span className="v">{job.location}</span></div> : null}
              {job.country ? <div className="row"><span className="k">Country</span><span className="v">{job.country}</span></div> : null}
              <div className="row"><span className="k">Remote</span><span className="v">{job.remote ? 'Yes' : 'No'}</span></div>
              {job.job_type ? <div className="row"><span className="k">Job type</span><span className="v">{job.job_type}</span></div> : null}
              {job.category ? <div className="row"><span className="k">Category</span><span className="v">{job.category}</span></div> : null}
              {job.level ? <div className="row"><span className="k">Level</span><span className="v">{job.level}</span></div> : null}
              {job.salary ? <div className="row"><span className="k">Salary</span><span className="v">{job.salary}</span></div> : null}
              {posted ? <div className="row"><span className="k">Posted</span><span className="v">{posted}</span></div> : null}
              {added ? <div className="row"><span className="k">Added to site</span><span className="v">{added}</span></div> : null}
            </div>
            {job.apply_url ? <a className="btn btn-block" style={{ marginTop: 16 }} href={job.apply_url} target="_blank" rel="nofollow noopener">Apply →</a> : null}
          </div>
          {job.company ? (
            <div className="card">
              <h4>More from this company</h4>
              <a className="btn btn-outline btn-block" href={`/company/${encodeURIComponent(job.company)}`}>View {job.company} jobs</a>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
