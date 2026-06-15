import { facetCountries } from '@/lib/jobs';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Jobs by Country',
  description: 'Browse international job openings by country. Find work in countries around the world.',
  alternates: { canonical: '/countries' },
};

export default function CountriesPage() {
  const countries = facetCountries(200);
  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <div className="breadcrumb"><a href="/">Home</a> / Countries</div>
      <h1 className="section-title">Jobs by Country</h1>
      <div className="card">
        <div className="facet-list">
          {countries.map((c) => (
            <a key={c.value} href={`/country/${encodeURIComponent(c.value)}`}>
              <span>{c.value}</span><span className="count">{c.count} jobs</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
