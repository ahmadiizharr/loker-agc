import { db } from './db';
import { getSource, normalize, NormalizedJob } from './sources';

export interface ImportResult {
  source: string;
  fetched: number;
  inserted: number;
  skipped: number;
  error?: string;
}

const insertStmt = () =>
  db().prepare(`
    INSERT OR IGNORE INTO jobs
      (source, source_id, slug, title, company, company_logo, location, country, remote,
       job_type, category, level, salary, description, excerpt, apply_url, tags,
       meta_title, meta_description, published_at)
    VALUES
      (@source, @source_id, @slug, @title, @company, @company_logo, @location, @country, @remote,
       @job_type, @category, @level, @salary, @description, @excerpt, @apply_url, @tags,
       @meta_title, @meta_description, @published_at)
  `);

function persist(jobs: NormalizedJob[]): { inserted: number; skipped: number } {
  const stmt = insertStmt();
  let inserted = 0;
  let skipped = 0;
  const tx = db().transaction((rows: NormalizedJob[]) => {
    for (const j of rows) {
      // ensure unique slug (collision-proof)
      let slug = j.slug;
      // If another job (different source_id) already owns this slug, append -2, -3, …
      const taken = (s: string) => db().prepare('SELECT 1 FROM jobs WHERE slug=? AND source_id<>?').get(s, j.source_id);
      if (taken(slug)) {
        let n = 2;
        while (taken(`${slug}-${n}`) && n < 1000) n++;
        slug = `${slug}-${n}`;
      }
      const info = stmt.run({
        source: j.source,
        source_id: j.source_id,
        slug,
        title: j.title || 'Untitled',
        company: j.company || null,
        company_logo: j.company_logo || null,
        location: j.location || null,
        country: j.country || null,
        remote: j.remote ? 1 : 0,
        job_type: j.job_type || null,
        category: j.category || null,
        level: j.level || null,
        salary: j.salary || null,
        description: j.description || null,
        excerpt: j.excerpt || null,
        apply_url: j.apply_url || null,
        tags: j.tags ? JSON.stringify(j.tags) : null,
        meta_title: j.meta_title,
        meta_description: j.meta_description,
        published_at: j.published_at || new Date().toISOString(),
      });
      if (info.changes > 0) inserted++;
      else skipped++;
    }
  });
  tx(jobs);
  return { inserted, skipped };
}

export async function runSource(sourceId: string, opts: any = {}, presetId?: number): Promise<ImportResult> {
  const src = getSource(sourceId);
  if (!src) return { source: sourceId, fetched: 0, inserted: 0, skipped: 0, error: 'unknown source' };
  const result: ImportResult = { source: sourceId, fetched: 0, inserted: 0, skipped: 0 };
  try {
    const raw = await src.run(opts);
    result.fetched = raw.length;
    const normalized = raw.filter((r) => r.title && r.source_id).map(normalize);
    const { inserted, skipped } = persist(normalized);
    result.inserted = inserted;
    result.skipped = skipped;
  } catch (e: any) {
    result.error = e?.message || String(e);
  }
  db().prepare(
    'INSERT INTO import_log(source, preset_id, fetched, inserted, skipped, error) VALUES(?,?,?,?,?,?)'
  ).run(sourceId, presetId ?? null, result.fetched, result.inserted, result.skipped, result.error || null);
  return result;
}

export async function runAllFreeSources(pages = 1): Promise<ImportResult[]> {
  const free = ['themuse', 'arbeitnow', 'remotive', 'jobicy'];
  const out: ImportResult[] = [];
  for (const id of free) {
    for (let p = 1; p <= pages; p++) {
      out.push(await runSource(id, { page: p, limit: 100, count: 50 }, undefined));
    }
  }
  return out;
}

export async function runPresets(): Promise<ImportResult[]> {
  const presets = db().prepare('SELECT * FROM presets WHERE enabled=1').all() as any[];
  const out: ImportResult[] = [];
  for (const p of presets) {
    const opts: any = { query: p.query || undefined, country: p.country || undefined, page: 1, limit: 100, count: 50, geo: p.country || undefined };
    const r = await runSource(p.source, opts, p.id);
    db().prepare('UPDATE presets SET last_run=datetime(\'now\'), last_count=? WHERE id=?').run(r.inserted, p.id);
    out.push(r);
  }
  return out;
}
