import { facetCountries, facetCategories, facetCompanies } from '@/lib/jobs';

const SITE_URL = process.env.SITE_URL || 'https://loker.ag5r.app';

export const dynamic = 'force-dynamic';

function u(loc: string, freq = 'daily', pr = '0.6') {
  return `<url><loc>${SITE_URL}${loc}</loc><changefreq>${freq}</changefreq><priority>${pr}</priority></url>`;
}

export async function GET() {
  const urls: string[] = [];
  urls.push(u('/', 'daily', '1.0'));
  urls.push(u('/jobs', 'daily', '0.9'));
  urls.push(u('/remote', 'daily', '0.9'));
  urls.push(u('/countries', 'weekly', '0.7'));
  urls.push(u('/companies', 'weekly', '0.7'));
  urls.push(u('/about', 'monthly', '0.4'));
  urls.push(u('/privacy', 'yearly', '0.3'));
  urls.push(u('/terms', 'yearly', '0.3'));
  for (const c of facetCountries(500)) urls.push(u(`/country/${encodeURIComponent(c.value)}`, 'daily', '0.7'));
  for (const c of facetCategories(500)) urls.push(u(`/category/${encodeURIComponent(c.value)}`, 'daily', '0.7'));
  for (const c of facetCompanies(2000)) urls.push(u(`/company/${encodeURIComponent(c.value)}`, 'weekly', '0.6'));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
