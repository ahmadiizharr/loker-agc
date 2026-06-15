import type { Metadata } from 'next';
import { getSetting } from './db';

export const SITE_URL = process.env.SITE_URL || 'https://loker.ag5r.app';

export function siteName(): string {
  return getSetting('site_name') || 'GlobalJobs';
}

export interface MetaInput {
  title: string;        // page <title> (without site suffix; we append it)
  ogTitle?: string;     // shorter title for OG/Twitter (no site suffix)
  description: string;
  path: string;         // canonical path beginning with /
  image?: string;       // absolute URL to a 1200x630 share banner
  type?: 'website' | 'article';
  keywords?: string[];
  noindex?: boolean;
}

const DEFAULT_KEYWORDS = [
  'jobs', 'job listings', 'job opportunities', 'careers', 'remote jobs',
  'full time jobs', 'international jobs', 'hiring', 'vacancies', 'employment',
];

export function buildMetadata(input: MetaInput): Metadata {
  const name = siteName();
  const url = `${SITE_URL}${input.path}`;
  const pageTitle = input.title.includes(name) ? input.title : `${input.title} | ${name}`;
  const shareTitle = input.ogTitle || input.title;
  const img = input.image || `${SITE_URL}/og-default.png`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: pageTitle },
    description: input.description,
    keywords: [...(input.keywords || []), ...DEFAULT_KEYWORDS],
    alternates: { canonical: input.path },
    robots: input.noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: input.type || 'website',
      url,
      title: shareTitle,
      description: input.description,
      siteName: name,
      images: [{ url: img, width: 1200, height: 630, alt: shareTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description: input.description,
      images: [img],
    },
  };
}

// Build a clean, human-readable job title + description from a job row.
export function jobSeo(job: any): { title: string; ogTitle: string; description: string } {
  const company = job.company ? ` at ${job.company}` : '';
  const remote = job.remote ? 'Remote ' : '';
  const type = job.job_type ? `${job.job_type[0].toUpperCase()}${job.job_type.slice(1)} ` : '';
  // e.g. "Instructional Designer at Aptara — Remote Contract Job"
  const kind = `${remote}${type}Job`.replace(/\s+/g, ' ').trim();
  const ogTitle = `${job.title}${company} — ${kind}`;

  // Natural description: prefer a clean sentence over raw scraped text.
  const bits: string[] = [];
  const locClean = job.location && !/^(remote|anywhere|worldwide)$/i.test(job.location) ? job.location : null;
  const place = job.remote ? 'remote' : (locClean ? `in ${locClean}` : '');
  bits.push(`Apply for the ${job.title}${company ? ` role at ${job.company}` : ' position'}${place ? ` (${place})` : ''}.`);
  const facts: string[] = [];
  if (job.job_type) facts.push(`${job.job_type} position`);
  if (job.level && !/level/i.test(job.level)) facts.push(`${job.level} level`);
  else if (job.level) facts.push(job.level);
  if (job.salary) facts.push(`salary ${job.salary}`);
  if (job.category) facts.push(job.category);
  if (facts.length) bits.push(`${facts.join(', ').replace(/^(.)/, (m) => m.toUpperCase())}.`);
  bits.push('View details and apply now.');
  let description = bits.join(' ').replace(/\s+/g, ' ').trim();
  if (description.length > 160) description = description.slice(0, 157).replace(/\s+\S*$/, '') + '…';

  return { title: ogTitle, ogTitle, description };
}
