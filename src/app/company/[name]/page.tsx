import { listJobs, facetCountries, facetCategories } from '@/lib/jobs';
import { JobCard, Sidebar, Pagination } from '@/components/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { name: string } }): Metadata {
  const company = decodeURIComponent(params.name);
  return {
    title: `Jobs at ${company}`,
    description: `Open positions and careers at ${company}. Apply to the latest ${company} job openings.`,
    alternates: { canonical: `/company/${encodeURIComponent(company)}` },
  };
}

export default function CompanyPage({ params, searchParams }: { params: { name: string }; searchParams: any }) {
  const company = decodeURIComponent(params.name);
  const page = parseInt(searchParams?.page || '1', 10) || 1;
  const { jobs, total, pages } = listJobs({ page, company });
  if (total === 0 && page === 1) notFound();
  const countries = facetCountries();
  const categories = facetCategories();

  return (
    <div className="container">
      <div className="layout">
        <main>
          <div className="breadcrumb"><a href="/">Home</a> / <a href="/companies">Companies</a> / {company}</div>
          <h1 className="section-title">Jobs at {company} <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 16 }}>({total.toLocaleString()})</span></h1>
          {jobs.map((j) => <JobCard key={j.id} job={j} />)}
          <Pagination page={page} pages={pages} base={`/company/${encodeURIComponent(company)}`} />
        </main>
        <Sidebar countries={countries} categories={categories} />
      </div>
    </div>
  );
}
