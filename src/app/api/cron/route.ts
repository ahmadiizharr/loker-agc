import { NextRequest, NextResponse } from 'next/server';
import { runPresets, runAllFreeSources } from '@/lib/import';
import { getSetting } from '@/lib/db';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

// Secured by a token derived from the auth secret. Called by system cron daily.
function expectedToken(): string {
  const secret = process.env.BETTER_AUTH_SECRET || 'loker-fallback-secret-change-me-32chars';
  return crypto.createHmac('sha256', secret).update('cron').digest('hex').slice(0, 32);
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  if (token !== expectedToken()) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const presetResults = await runPresets();
  // Also refresh all free sources (first page) so the board stays current even without presets.
  const freeResults = await runAllFreeSources(1);
  const all = [...presetResults, ...freeResults];
  const totals = all.reduce(
    (a, r) => ({ inserted: a.inserted + r.inserted, fetched: a.fetched + r.fetched }),
    { inserted: 0, fetched: 0 }
  );
  return NextResponse.json({ ok: true, ranAt: new Date().toISOString(), totals, results: all });
}
