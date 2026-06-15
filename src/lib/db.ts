import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'loker.db');

let _db: Database.Database | null = null;

export function db(): Database.Database {
  if (_db) return _db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  _db.pragma('synchronous = NORMAL');
  init(_db);
  return _db;
}

function init(d: Database.Database) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      source_id TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      company TEXT,
      company_logo TEXT,
      location TEXT,
      country TEXT,
      remote INTEGER DEFAULT 0,
      job_type TEXT,
      category TEXT,
      level TEXT,
      salary TEXT,
      description TEXT,
      excerpt TEXT,
      apply_url TEXT,
      tags TEXT,
      meta_title TEXT,
      meta_description TEXT,
      published_at TEXT,
      imported_at TEXT DEFAULT (datetime('now')),
      views INTEGER DEFAULT 0,
      UNIQUE(source, source_id)
    );
    CREATE INDEX IF NOT EXISTS idx_jobs_country ON jobs(country);
    CREATE INDEX IF NOT EXISTS idx_jobs_category ON jobs(category);
    CREATE INDEX IF NOT EXISTS idx_jobs_published ON jobs(published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS presets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      source TEXT NOT NULL,
      query TEXT,
      country TEXT,
      category TEXT,
      enabled INTEGER DEFAULT 1,
      last_run TEXT,
      last_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS import_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT,
      preset_id INTEGER,
      fetched INTEGER DEFAULT 0,
      inserted INTEGER DEFAULT 0,
      skipped INTEGER DEFAULT 0,
      error TEXT,
      ran_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // FTS5 for search (best-effort; ignore if unavailable)
  try {
    d.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS jobs_fts USING fts5(
        title, company, location, category, content='jobs', content_rowid='id'
      );
      CREATE TRIGGER IF NOT EXISTS jobs_ai AFTER INSERT ON jobs BEGIN
        INSERT INTO jobs_fts(rowid, title, company, location, category)
        VALUES (new.id, new.title, new.company, new.location, new.category);
      END;
      CREATE TRIGGER IF NOT EXISTS jobs_ad AFTER DELETE ON jobs BEGIN
        INSERT INTO jobs_fts(jobs_fts, rowid, title, company, location, category)
        VALUES('delete', old.id, old.title, old.company, old.location, old.category);
      END;
    `);
  } catch (e) {
    // FTS5 not compiled in — search falls back to LIKE
  }

  // Seed default settings
  const defaults: Record<string, string> = {
    site_name: process.env.SITE_NAME || 'GlobalJobs',
    site_desc: process.env.SITE_DESC || 'International job board, updated daily.',
    ads_header: '',
    ads_footer: '',
    ads_floating: '',
    ads_floating_enabled: '0',
    adzuna_app_id: '',
    adzuna_app_key: '',
    jooble_key: '',
    usajobs_email: '',
    usajobs_key: '',
    jobspy_sites: 'indeed,linkedin,google',
    jobspy_query: 'software engineer',
    jobspy_country: 'USA',
    jobspy_results: '40',
    jobspy_hours_old: '168',
    jobspy_linkedin_desc: '1',
    jobspy_proxies: '',
    jobspy_12h_hours: '12',
    jobspy_12h_results: '100',
    jobspy_12h_sites: 'linkedin,indeed,google',
    jobspy_12h_countries: 'USA,UK,Canada,Australia,Germany',
    theme_default: 'light',
  };
  const ins = d.prepare('INSERT OR IGNORE INTO settings(key, value) VALUES(?, ?)');
  for (const [k, v] of Object.entries(defaults)) ins.run(k, v);
}

export function getSetting(key: string): string {
  const r = db().prepare('SELECT value FROM settings WHERE key=?').get(key) as any;
  return r ? r.value : '';
}

export function setSetting(key: string, value: string) {
  db().prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key, value);
}

export function allSettings(): Record<string, string> {
  const rows = db().prepare('SELECT key, value FROM settings').all() as any[];
  const o: Record<string, string> = {};
  for (const r of rows) o[r.key] = r.value;
  return o;
}
