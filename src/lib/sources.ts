import { slugify, excerpt, sanitizeDescription, stripHtml } from './text';
import { getSetting } from './db';

export interface RawJob {
  source: string;
  source_id: string;
  title: string;
  company?: string;
  company_logo?: string;
  location?: string;
  country?: string;
  remote?: boolean;
  job_type?: string;
  category?: string;
  level?: string;
  salary?: string;
  description?: string;
  apply_url?: string;
  tags?: string[];
  published_at?: string;
}

export interface NormalizedJob extends RawJob {
  slug: string;
  excerpt: string;
  meta_title: string;
  meta_description: string;
}

const UA = 'Mozilla/5.0 (compatible; GlobalJobsBot/1.0; +https://loker.ag5r.app)';

async function fetchJson(url: string, headers: Record<string, string> = {}): Promise<any> {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json', ...headers },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}

// ---------- Normalizer ----------
export function normalize(r: RawJob): NormalizedJob {
  const company = (r.company || '').trim();
  const loc = (r.location || r.country || '').trim();
  // Clean, human-readable slug from title + company only.
  // Uniqueness (collision suffix) is handled at persist time in import.ts.
  const baseSlug = `${slugify(r.title)}${company || loc ? '-' + slugify((company || loc).slice(0, 40)) : ''}`
    .slice(0, 80)
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = baseSlug || `${slugify(r.source)}-${slugify(r.source_id)}`;
  const ex = excerpt(r.description || '', 160);
  const metaTitle = `${r.title}${company ? ` at ${company}` : ''}${loc ? ` — ${loc}` : ''}`.slice(0, 65);
  const metaDesc = (ex || `${r.title} job opening${company ? ` at ${company}` : ''}${loc ? ` in ${loc}` : ''}. Apply now.`).slice(0, 160);
  return {
    ...r,
    company,
    location: loc,
    description: sanitizeDescription(r.description || ''),
    excerpt: ex,
    slug: slug || `${r.source}-${slugify(r.source_id)}`,
    meta_title: metaTitle,
    meta_description: metaDesc,
  };
}

// ---------- Adapters ----------

// The Muse — richest, multi-country, no key
async function theMuse(opts: { query?: string; country?: string; page?: number } = {}): Promise<RawJob[]> {
  const params = new URLSearchParams({ page: String(opts.page ?? 1) });
  if (opts.query) params.set('category', opts.query);
  if (opts.country) params.set('location', opts.country);
  const data = await fetchJson(`https://www.themuse.com/api/public/jobs?${params}`);
  return (data.results || []).map((j: any): RawJob => ({
    source: 'themuse',
    source_id: String(j.id),
    title: j.name,
    company: j.company?.name,
    location: (j.locations || []).map((l: any) => l.name).join(', '),
    country: (j.locations || [])[0]?.name,
    remote: (j.locations || []).some((l: any) => /remote|flexible/i.test(l.name)),
    category: (j.categories || [])[0]?.name,
    level: (j.levels || [])[0]?.name,
    description: j.contents,
    apply_url: j.refs?.landing_page,
    published_at: j.publication_date,
    tags: (j.categories || []).map((c: any) => c.name),
  }));
}

// Arbeitnow — Europe + remote, no key
async function arbeitnow(opts: { page?: number } = {}): Promise<RawJob[]> {
  const data = await fetchJson(`https://www.arbeitnow.com/api/job-board-api?page=${opts.page ?? 1}`);
  return (data.data || []).map((j: any): RawJob => ({
    source: 'arbeitnow',
    source_id: j.slug,
    title: j.title,
    company: j.company_name,
    location: j.location,
    country: j.location,
    remote: !!j.remote,
    job_type: (j.job_types || []).join(', '),
    description: j.description,
    apply_url: j.url,
    tags: j.tags || [],
    published_at: j.created_at ? new Date(j.created_at * 1000).toISOString() : undefined,
  }));
}

// Remotive — remote global, no key
async function remotive(opts: { query?: string; limit?: number } = {}): Promise<RawJob[]> {
  const params = new URLSearchParams({ limit: String(opts.limit ?? 50) });
  if (opts.query) params.set('search', opts.query);
  const data = await fetchJson(`https://remotive.com/api/remote-jobs?${params}`);
  return (data.jobs || []).map((j: any): RawJob => ({
    source: 'remotive',
    source_id: String(j.id),
    title: j.title,
    company: j.company_name,
    company_logo: j.company_logo,
    location: j.candidate_required_location || 'Remote',
    country: j.candidate_required_location,
    remote: true,
    job_type: j.job_type,
    category: j.category,
    salary: j.salary,
    description: j.description,
    apply_url: j.url,
    tags: j.tags || [],
    published_at: j.publication_date,
  }));
}

// Jobicy — remote global, no key
async function jobicy(opts: { count?: number; geo?: string; tag?: string } = {}): Promise<RawJob[]> {
  const params = new URLSearchParams({ count: String(opts.count ?? 50) });
  if (opts.geo) params.set('geo', opts.geo);
  if (opts.tag) params.set('tag', opts.tag);
  const data = await fetchJson(`https://jobicy.com/api/v2/remote-jobs?${params}`);
  return (data.jobs || []).map((j: any): RawJob => ({
    source: 'jobicy',
    source_id: String(j.id),
    title: j.jobTitle,
    company: j.companyName,
    company_logo: j.companyLogo,
    location: j.jobGeo || 'Anywhere',
    country: j.jobGeo,
    remote: true,
    job_type: (j.jobType || []).join(', '),
    category: (j.jobIndustry || []).join(', '),
    level: j.jobLevel,
    description: j.jobDescription || j.jobExcerpt,
    apply_url: j.url,
    published_at: j.pubDate,
  }));
}

// Adzuna — 16+ countries, FREE key (app_id + app_key). Skips if key missing.
async function adzuna(opts: { query?: string; country?: string; page?: number } = {}): Promise<RawJob[]> {
  const appId = getSetting('adzuna_app_id');
  const appKey = getSetting('adzuna_app_key');
  if (!appId || !appKey || /replace|your|xxx/i.test(appId)) return [];
  const cc = (opts.country || 'gb').toLowerCase();
  const params = new URLSearchParams({ app_id: appId, app_key: appKey, results_per_page: '50' });
  if (opts.query) params.set('what', opts.query);
  const data = await fetchJson(`https://api.adzuna.com/v1/api/jobs/${cc}/search/${opts.page ?? 1}?${params}`);
  return (data.results || []).map((j: any): RawJob => ({
    source: 'adzuna',
    source_id: String(j.id),
    title: j.title,
    company: j.company?.display_name,
    location: j.location?.display_name,
    country: cc.toUpperCase(),
    job_type: j.contract_time,
    category: j.category?.label,
    salary: j.salary_min ? `${Math.round(j.salary_min)}-${Math.round(j.salary_max || j.salary_min)}` : undefined,
    description: j.description,
    apply_url: j.redirect_url,
    published_at: j.created,
  }));
}

// Jooble — FREE key (POST). Skips if key missing.
async function jooble(opts: { query?: string; country?: string; page?: number } = {}): Promise<RawJob[]> {
  const key = getSetting('jooble_key');
  if (!key || /replace|your|xxx/i.test(key)) return [];
  const res = await fetch(`https://jooble.org/api/${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ keywords: opts.query || 'developer', location: opts.country || '', page: String(opts.page ?? 1) }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`jooble → HTTP ${res.status}`);
  const data = await res.json();
  return (data.jobs || []).map((j: any): RawJob => ({
    source: 'jooble',
    source_id: String(j.id || `${j.title}-${j.company}`),
    title: j.title,
    company: j.company,
    location: j.location,
    country: opts.country,
    job_type: j.type,
    salary: j.salary,
    description: j.snippet,
    apply_url: j.link,
    published_at: j.updated,
  }));
}

// USAJobs — FREE key (email + API key headers). Skips if key missing.
async function usajobs(opts: { query?: string; page?: number } = {}): Promise<RawJob[]> {
  const email = getSetting('usajobs_email');
  const key = getSetting('usajobs_key');
  if (!email || !key || /replace|your|xxx/i.test(key)) return [];
  const params = new URLSearchParams({ Keyword: opts.query || 'developer', Page: String(opts.page ?? 1), ResultsPerPage: '50' });
  const data = await fetchJson(`https://data.usajobs.gov/api/search?${params}`, {
    'Host': 'data.usajobs.gov',
    'User-Agent': email,
    'Authorization-Key': key,
  });
  const items = data.SearchResult?.SearchResultItems || [];
  return items.map((it: any): RawJob => {
    const d = it.MatchedObjectDescriptor || {};
    return {
      source: 'usajobs',
      source_id: String(it.MatchedObjectId),
      title: d.PositionTitle,
      company: d.OrganizationName,
      location: (d.PositionLocationDisplay) || 'United States',
      country: 'United States',
      job_type: (d.PositionSchedule || [])[0]?.Name,
      salary: d.PositionRemuneration?.[0] ? `${d.PositionRemuneration[0].MinimumRange}-${d.PositionRemuneration[0].MaximumRange}` : undefined,
      description: d.UserArea?.Details?.JobSummary || d.QualificationSummary,
      apply_url: d.ApplyURI?.[0] || d.PositionURI,
      category: (d.JobCategory || [])[0]?.Name,
      published_at: d.PublicationStartDate,
    };
  });
}

// JobSpy — scrapes LinkedIn, Indeed, Glassdoor, Google, ZipRecruiter, Bayt via Python.
// Runs scripts/jobspy_fetch.py in the project venv. Output is already normalized to RawJob.
async function jobspy(opts: { query?: string; country?: string; sites?: string[]; results?: number; remote?: boolean; page?: number; hoursOld?: number; emptyQuery?: boolean } = {}): Promise<RawJob[]> {
  const { spawn } = await import('child_process');
  const path = await import('path');
  const cwd = process.cwd();
  const py = path.join(cwd, '.venv', 'bin', 'python');
  const script = path.join(cwd, 'scripts', 'jobspy_fetch.py');

  // Sites: admin-configured (CSV in settings) or default to indeed+linkedin+google.
  const sitesSetting = getSetting('jobspy_sites') || 'indeed,linkedin,google';
  const sites = (opts.sites && opts.sites.length ? opts.sites : sitesSetting.split(',')).map((s) => s.trim()).filter(Boolean);

  const proxiesSetting = getSetting('jobspy_proxies') || '';
  const proxies = proxiesSetting.split(/[\n,]/).map((p) => p.trim()).filter(Boolean);

  const country = opts.country || getSetting('jobspy_country') || 'USA';
  // emptyQuery=true lets the 12h "latest jobs" job pull everything posted in the window
  // (mirrors a LinkedIn f_TPR + sortBy=DD search with no keyword).
  const query = opts.emptyQuery ? '' : (opts.query || getSetting('jobspy_query') || 'software engineer');
  const hoursOld = opts.hoursOld != null ? opts.hoursOld : Number(getSetting('jobspy_hours_old') || 168);

  const cfg: any = {
    site_name: sites,
    search_term: query,
    google_search_term: query ? `${query} jobs` : '',
    location: opts.country && !/^[A-Z]{2,3}$/.test(opts.country) ? opts.country : '',
    results_wanted: opts.results || Number(getSetting('jobspy_results') || 30),
    hours_old: hoursOld,
    country_indeed: country,
    linkedin_fetch_description: getSetting('jobspy_linkedin_desc') === '1',
  };
  if (opts.remote) cfg.is_remote = true;
  if (proxies.length) cfg.proxies = proxies;

  return new Promise<RawJob[]>((resolve) => {
    let stdout = '';
    let stderr = '';
    const child = spawn(py, [script], { cwd, timeout: 280000 });
    child.stdin.write(JSON.stringify(cfg));
    child.stdin.end();
    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));
    child.on('close', () => {
      try {
        const arr = JSON.parse(stdout.trim() || '[]');
        resolve(Array.isArray(arr) ? arr : []);
      } catch (e) {
        // surface python stderr to the import log via thrown context
        resolve([]);
      }
    });
    child.on('error', () => resolve([]));
  });
}

export interface SourceDef {
  id: string;
  label: string;
  needsKey: boolean;
  keyHint?: string;
  run: (opts: any) => Promise<RawJob[]>;
}

export const SOURCES: SourceDef[] = [
  { id: 'themuse', label: 'The Muse (multi-country)', needsKey: false, run: theMuse },
  { id: 'arbeitnow', label: 'Arbeitnow (Europe/remote)', needsKey: false, run: arbeitnow },
  { id: 'remotive', label: 'Remotive (remote global)', needsKey: false, run: remotive },
  { id: 'jobicy', label: 'Jobicy (remote global)', needsKey: false, run: jobicy },
  { id: 'adzuna', label: 'Adzuna (16+ countries)', needsKey: true, keyHint: 'adzuna_app_id + adzuna_app_key (free at developer.adzuna.com)', run: adzuna },
  { id: 'jooble', label: 'Jooble (multi-country)', needsKey: true, keyHint: 'jooble_key (free at jooble.org/api/about)', run: jooble },
  { id: 'usajobs', label: 'USAJobs (US government)', needsKey: true, keyHint: 'usajobs_email + usajobs_key (free at developer.usajobs.gov)', run: usajobs },
  { id: 'jobspy', label: 'JobSpy (LinkedIn, Indeed, Glassdoor, Google…)', needsKey: false, keyHint: 'Scrapes via Python. Configure sites/proxy in JobSpy tab. LinkedIn needs a proxy.', run: jobspy },
];

export function getSource(id: string): SourceDef | undefined {
  return SOURCES.find((s) => s.id === id);
}
