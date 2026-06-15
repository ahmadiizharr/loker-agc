import { facetCompanies } from '@/lib/jobs';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Companies Hiring',
  description: 'Browse companies hiring internationally. Find open positions by employer.',
  alternates: { canonical: '/companies' },
};

export default function CompaniesPage() {
  const companies = facetCompanies(300);
  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <div className="breadcrumb"><a href="/">Home</a> / Companies</div>
      <h1 className="section-title">Companies Hiring</h1>
      <div className="card">
        <div className="facet-list">
          {companies.map((c) => (
            <a key={c.value} href={`/company/${encodeURIComponent(c.value)}`}>
              <span>{c.value}</span><span className="count">{c.count} jobs</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
