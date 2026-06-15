import { NextRequest, NextResponse } from 'next/server';
import { isAuthed, hashPassword } from '@/lib/auth';
import { setSetting, allSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

const ALLOWED = new Set([
  'site_name', 'site_desc', 'ads_header', 'ads_footer', 'ads_floating', 'ads_floating_enabled',
  'adzuna_app_id', 'adzuna_app_key', 'jooble_key', 'usajobs_email', 'usajobs_key', 'theme_default',
  'jobspy_sites', 'jobspy_query', 'jobspy_country', 'jobspy_results', 'jobspy_hours_old',
  'jobspy_linkedin_desc', 'jobspy_proxies',
  'jobspy_12h_hours', 'jobspy_12h_results', 'jobspy_12h_sites', 'jobspy_12h_countries',
]);

export async function POST(req: NextRequest) {
  if (!isAuthed()) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  for (const [k, v] of Object.entries(body)) {
    if (k === 'new_password' && v) {
      setSetting('admin_password_hash', hashPassword(String(v)));
      continue;
    }
    if (ALLOWED.has(k)) setSetting(k, String(v ?? ''));
  }
  return NextResponse.json({ ok: true });
}

export async function GET(req: NextRequest) {
  if (!isAuthed()) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const s = allSettings();
  delete (s as any).admin_password_hash;
  return NextResponse.json(s);
}
