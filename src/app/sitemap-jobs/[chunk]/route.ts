import { db } from '@/lib/db';

const SITE_URL = process.env.SITE_URL || 'https://loker.ag5r.app';
const CHUNK = 5000;

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: { chunk: string } }) {
  const idx = parseInt(String(params.chunk).replace(/\.xml$/, ''), 10) || 0;
  const rows = db()
    .prepare('SELECT slug, published_at FROM jobs ORDER BY id ASC LIMIT ? OFFSET ?')
    .all(CHUNK, idx * CHUNK) as { slug: string; published_at: string }[];
  const urls = rows
    .map((r) => {
      const lastmod = r.published_at ? new Date(r.published_at).toISOString().slice(0, 10) : '';
      return `<url><loc>${SITE_URL}/job/${r.slug}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}<changefreq>weekly</changefreq><priority>0.8</priority></url>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
