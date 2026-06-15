import { getSetting } from '@/lib/db';

const SITE_URL = process.env.SITE_URL || 'https://loker.ag5r.app';

export const dynamic = 'force-dynamic';

export async function GET() {
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api

Sitemap: ${SITE_URL}/sitemap.xml`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
}
