import { NextRequest, NextResponse } from 'next/server';
import { runSource } from '@/lib/import';
import { getSetting, db } from '@/lib/db';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function expectedToken(): string {
  const secret = process.env.BETTER_AUTH_SECRET || 'loker-fallback-secret-change-me-32chars';
  return crypto.createHmac('sha256', secret).update('cron').digest('hex').slice(0, 32);
}

// Prevent overlapping sweeps (a 12h sweep can run longer than the gap between manual triggers).
let RUNNING = false;

async function runSweep(hours: number) {
  RUNNING = true;
  try {
    const results = Number(getSetting('jobspy_12h_results') || 100);
    const sites = (getSetting('jobspy_12h_sites') || 'linkedin,indeed,google')
      .split(',').map((s) => s.trim()).filter(Boolean);
    const countries = (getSetting('jobspy_12h_countries') || 'USA,UK,Canada,Australia,Germany')
      .split(',').map((s) => s.trim()).filter(Boolean);

    for (const country of countries) {
      // Sweep each country sequentially to avoid hammering LinkedIn from one IP at once.
      await runSource('jobspy', { emptyQuery: true, hoursOld: hours, results, sites, country });
    }
    db().prepare(
      'INSERT INTO import_log(source, fetched, inserted, skipped, error) VALUES(?,?,?,?,?)'
    ).run('jobspy:12h-sweep-done', 0, 0, 0, null);
  } catch (e: any) {
    try {
      db().prepare('INSERT INTO import_log(source, error) VALUES(?,?)').run('jobspy:12h-sweep', e?.message || String(e));
    } catch {}
  } finally {
    RUNNING = false;
  }
}

// Scrapes ALL latest jobs posted in the last N hours (default 12), no keyword filter,
// newest-first — mirrors a LinkedIn f_TPR + sortBy=DD search.
// Fire-and-forget: kicks off the sweep in the background and returns immediately so the
// cron trigger never holds a long HTTP connection. Progress lands in import_log.
export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get('token') !== expectedToken()) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const hours = Number(req.nextUrl.searchParams.get('hours') || getSetting('jobspy_12h_hours') || 12);

  if (RUNNING) {
    return NextResponse.json({ ok: true, status: 'already_running', window_hours: hours });
  }

  // Optional synchronous mode for manual testing: ?wait=1
  if (req.nextUrl.searchParams.get('wait') === '1') {
    await runSweep(hours);
    return NextResponse.json({ ok: true, status: 'completed', window_hours: hours });
  }

  // Fire-and-forget (default). Do not await — PM2 keeps the event loop alive.
  void runSweep(hours);
  return NextResponse.json({ ok: true, status: 'started', window_hours: hours, startedAt: new Date().toISOString() });
}
