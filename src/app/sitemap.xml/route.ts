import { db } from '@/lib/db';
import { facetCountries, facetCategories, facetCompanies, totalJobs } from '@/lib/jobs';

const SITE_URL = process.env.SITE_URL || 'https://loker.ag5r.app';
const CHUNK = 5000;

export const dynamic = 'force-dynamic';

export async function GET() {
  const total = totalJobs();
  const jobChunks = Math.max(1, Math.ceil(total / CHUNK));
  const parts: string[] = [];
  // static + taxonomy sitemap
  parts.push(`<sitemap><loc>${SITE_URL}/sitemap-tax.xml</loc></sitemap>`);
  // job chunks
  for (let i = 0; i < jobChunks; i++) {
    parts.push(`<sitemap><loc>${SITE_URL}/sitemap-jobs/${i}.xml</loc></sitemap>`);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${parts.join('\n')}
</sitemapindex>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
