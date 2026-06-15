import { listJobs, facetCountries, facetCategories } from '@/lib/jobs';
import { JobCard, Sidebar, Pagination } from '@/components/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { name: string } }): Metadata {
  const category = decodeURIComponent(params.name);
  return {
    title: `${category} Jobs`,
    description: `Browse the latest ${category} job openings worldwide. Updated daily.`,
    alternates: { canonical: `/category/${encodeURIComponent(category)}` },
  };
}

export default function CategoryPage({ params, searchParams }: { params: { name: string }; searchParams: any }) {
  const category = decodeURIComponent(params.name);
  const page = parseInt(searchParams?.page || '1', 10) || 1;
  const { jobs, total, pages } = listJobs({ page, category });
  if (total === 0 && page === 1) notFound();
  const countries = facetCountries();
  const categories = facetCategories();

  return (
    <div className="container">
      <div className="layout">
        <main>
          <div className="breadcrumb"><a href="/">Home</a> / Categories / {category}</div>
          <h1 className="section-title">{category} Jobs <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 16 }}>({total.toLocaleString()})</span></h1>
          {jobs.map((j) => <JobCard key={j.id} job={j} />)}
          <Pagination page={page} pages={pages} base={`/category/${encodeURIComponent(category)}`} />
        </main>
        <Sidebar countries={countries} categories={categories} />
      </div>
    </div>
  );
}
