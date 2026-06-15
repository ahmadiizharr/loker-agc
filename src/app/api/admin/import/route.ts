import { NextRequest, NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { runSource, runAllFreeSources } from '@/lib/import';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  if (!isAuthed()) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { source, query, country, page, pages } = body || {};

  try {
    if (source === '__all_free__') {
      const results = await runAllFreeSources(pages || 1);
      const totals = results.reduce((a, r) => ({ inserted: a.inserted + r.inserted, fetched: a.fetched + r.fetched }), { inserted: 0, fetched: 0 });
      return NextResponse.json({ ok: true, results, totals });
    }
    const r = await runSource(source, {
      query: query || undefined,
      country: country || undefined,
      geo: country || undefined,
      page: page || 1,
      limit: 100,
      count: 50,
    });
    return NextResponse.json({ ok: !r.error, result: r });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 });
  }
}
