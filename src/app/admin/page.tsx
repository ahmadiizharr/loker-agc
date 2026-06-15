import { isAuthed } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { db, allSettings } from '@/lib/db';
import { totalJobs } from '@/lib/jobs';
import { SOURCES } from '@/lib/sources';
import crypto from 'crypto';
import AdminDashboard from './dashboard';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  if (!isAuthed()) redirect('/admin/login');

  const settings = allSettings();
  delete (settings as any).admin_password_hash;
  const total = totalJobs();
  const presets = db().prepare('SELECT * FROM presets ORDER BY id DESC').all() as any[];
  const logs = db().prepare('SELECT * FROM import_log ORDER BY id DESC LIMIT 15').all() as any[];
  const bySource = db().prepare('SELECT source, COUNT(*) c FROM jobs GROUP BY source ORDER BY c DESC').all() as any[];
  const secret = process.env.BETTER_AUTH_SECRET || 'loker-fallback-secret-change-me-32chars';
  const cronToken = crypto.createHmac('sha256', secret).update('cron').digest('hex').slice(0, 32);
  const sources = SOURCES.map((s) => ({ id: s.id, label: s.label, needsKey: s.needsKey, keyHint: s.keyHint }));

  return (
    <AdminDashboard
      settings={settings}
      total={total}
      presets={presets}
      logs={logs}
      bySource={bySource}
      sources={sources}
      cronToken={cronToken}
    />
  );
}
