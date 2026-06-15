import { listJobs, facetCountries, facetCategories } from '@/lib/jobs';
import { JobCard, Sidebar, Pagination } from '@/components/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { name: string } }): Metadata {
  const country = decodeURIComponent(params.name);
  return {
    title: `Jobs in ${country}`,
    description: `Browse the latest job openings in ${country}. International vacancies updated daily.`,
    alternates: { canonical: `/country/${encodeURIComponent(country)}` },
  };
}

export default function CountryPage({ params, searchParams }: { params: { name: string }; searchParams: any }) {
  const country = decodeURIComponent(params.name);
  const page = parseInt(searchParams?.page || '1', 10) || 1;
  const { jobs, total, pages } = listJobs({ page, country });
  if (total === 0 && page === 1) notFound();
  const countries = facetCountries();
  const categories = facetCategories();

  return (
    <div className="container">
      <div className="layout">
        <main>
          <div className="breadcrumb"><a href="/">Home</a> / <a href="/countries">Countries</a> / {country}</div>
          <h1 className="section-title">Jobs in {country} <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 16 }}>({total.toLocaleString()})</span></h1>
          {jobs.map((j) => <JobCard key={j.id} job={j} />)}
          <Pagination page={page} pages={pages} base={`/country/${encodeURIComponent(country)}`} />
        </main>
        <Sidebar countries={countries} categories={categories} />
      </div>
    </div>
  );
}
