import { db } from './db';

export interface Job {
  id: number;
  source: string;
  source_id: string;
  slug: string;
  title: string;
  company: string | null;
  company_logo: string | null;
  location: string | null;
  country: string | null;
  remote: number;
  job_type: string | null;
  category: string | null;
  level: string | null;
  salary: string | null;
  description: string | null;
  excerpt: string | null;
  apply_url: string | null;
  tags: string | null;
  meta_title: string | null;
  meta_description: string | null;
  published_at: string | null;
  imported_at: string;
  views: number;
}

export const PAGE_SIZE = 20;

export function getJobBySlug(slug: string): Job | null {
  return (db().prepare('SELECT * FROM jobs WHERE slug=?').get(slug) as Job) || null;
}

export function incrementViews(id: number) {
  try { db().prepare('UPDATE jobs SET views=views+1 WHERE id=?').run(id); } catch {}
}

export function totalJobs(): number {
  return (db().prepare('SELECT COUNT(*) c FROM jobs').get() as any).c;
}

export interface ListOpts {
  page?: number;
  pageSize?: number;
  country?: string;
  category?: string;
  company?: string;
  remote?: boolean;
  jobType?: string;
  search?: string;
  sort?: 'newest' | 'oldest' | 'title' | 'company';
}

export function listJobs(opts: ListOpts = {}): { jobs: Job[]; total: number; page: number; pages: number } {
  const page = Math.max(1, opts.page || 1);
  const size = opts.pageSize || PAGE_SIZE;
  const where: string[] = [];
  const params: any[] = [];
  if (opts.country) { where.push('country = ?'); params.push(opts.country); }
  if (opts.category) { where.push('category = ?'); params.push(opts.category); }
  if (opts.company) { where.push('company = ?'); params.push(opts.company); }
  if (opts.remote) { where.push('remote = 1'); }
  if (opts.jobType) { where.push('job_type = ?'); params.push(opts.jobType); }
  if (opts.search) {
    where.push('(title LIKE ? OR company LIKE ? OR location LIKE ?)');
    const q = `%${opts.search}%`;
    params.push(q, q, q);
  }
  const wsql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderMap: Record<string, string> = {
    newest: 'COALESCE(published_at, imported_at) DESC, id DESC',
    oldest: 'COALESCE(published_at, imported_at) ASC, id ASC',
    title: 'title COLLATE NOCASE ASC',
    company: 'company COLLATE NOCASE ASC, title COLLATE NOCASE ASC',
  };
  const order = orderMap[opts.sort || 'newest'] || orderMap.newest;
  const total = (db().prepare(`SELECT COUNT(*) c FROM jobs ${wsql}`).get(...params) as any).c;
  const jobs = db()
    .prepare(`SELECT * FROM jobs ${wsql} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...params, size, (page - 1) * size) as Job[];
  return { jobs, total, page, pages: Math.max(1, Math.ceil(total / size)) };
}

export function facetJobTypes(limit = 20): { value: string; count: number }[] {
  return db()
    .prepare(`SELECT job_type value, COUNT(*) count FROM jobs WHERE job_type IS NOT NULL AND job_type != '' GROUP BY job_type ORDER BY count DESC LIMIT ?`)
    .all(limit) as any[];
}

export function relatedJobs(job: Job, limit = 6): Job[] {
  // internal linking: same category or country, exclude self
  const rows = db()
    .prepare(
      `SELECT * FROM jobs WHERE id != ? AND (category = ? OR country = ?) ORDER BY published_at DESC LIMIT ?`
    )
    .all(job.id, job.category || '', job.country || '', limit) as Job[];
  if (rows.length >= limit) return rows;
  const extra = db()
    .prepare(`SELECT * FROM jobs WHERE id != ? ORDER BY RANDOM() LIMIT ?`)
    .all(job.id, limit - rows.length) as Job[];
  return [...rows, ...extra];
}

export function facetCountries(limit = 40): { value: string; count: number }[] {
  return db()
    .prepare(`SELECT country value, COUNT(*) count FROM jobs WHERE country IS NOT NULL AND country != '' GROUP BY country ORDER BY count DESC LIMIT ?`)
    .all(limit) as any[];
}

export function facetCategories(limit = 40): { value: string; count: number }[] {
  return db()
    .prepare(`SELECT category value, COUNT(*) count FROM jobs WHERE category IS NOT NULL AND category != '' GROUP BY category ORDER BY count DESC LIMIT ?`)
    .all(limit) as any[];
}

export function facetCompanies(limit = 60): { value: string; count: number }[] {
  return db()
    .prepare(`SELECT company value, COUNT(*) count FROM jobs WHERE company IS NOT NULL AND company != '' GROUP BY company ORDER BY count DESC LIMIT ?`)
    .all(limit) as any[];
}

export function allSlugs(limit = 50000): { slug: string; published_at: string }[] {
  return db().prepare('SELECT slug, published_at FROM jobs ORDER BY id DESC LIMIT ?').all(limit) as any[];
}
