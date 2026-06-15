import { NextRequest, NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isAuthed()) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const { action } = b;
  if (action === 'create') {
    const info = db().prepare(
      'INSERT INTO presets(name, source, query, country, category, enabled) VALUES(?,?,?,?,?,1)'
    ).run(b.name || 'Preset', b.source, b.query || '', b.country || '', b.category || '');
    return NextResponse.json({ ok: true, id: info.lastInsertRowid });
  }
  if (action === 'toggle') {
    db().prepare('UPDATE presets SET enabled = CASE enabled WHEN 1 THEN 0 ELSE 1 END WHERE id=?').run(b.id);
    return NextResponse.json({ ok: true });
  }
  if (action === 'delete') {
    db().prepare('DELETE FROM presets WHERE id=?').run(b.id);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'unknown action' }, { status: 400 });
}
