import { listJobs, facetCountries, facetCategories } from '@/lib/jobs';
import { JobCard, Sidebar, Pagination } from '@/components/ui';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Remote Jobs',
  description: 'Browse remote job openings you can do from anywhere. Updated daily from multiple sources.',
  alternates: { canonical: '/remote' },
};

export default function RemotePage({ searchParams }: { searchParams: any }) {
  const page = parseInt(searchParams?.page || '1', 10) || 1;
  const { jobs, total, pages } = listJobs({ page, remote: true });
  const countries = facetCountries();
  const categories = facetCategories();

  return (
    <div className="container">
      <div className="layout">
        <main>
          <div className="breadcrumb"><a href="/">Home</a> / Remote</div>
          <h1 className="section-title">Remote Jobs <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 16 }}>({total.toLocaleString()})</span></h1>
          {jobs.map((j) => <JobCard key={j.id} job={j} />)}
          <Pagination page={page} pages={pages} base="/remote" />
        </main>
        <Sidebar countries={countries} categories={categories} />
      </div>
    </div>
  );
}
