import { LegalLayout } from '@/components/legal';
import { buildMetadata, siteName } from '@/lib/meta';
import { totalJobs } from '@/lib/jobs';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  return buildMetadata({
    title: 'About',
    description: `Learn about ${siteName()}, an international job aggregator updated daily.`,
    path: '/about',
  });
}

export default function AboutPage() {
  const name = siteName();
  const total = totalJobs();
  return (
    <LegalLayout title={`About ${name}`} updated="June 2026">
      <p>{name} is an international job board that aggregates fresh openings from trusted public sources and job platforms around the world. Our goal is simple: make it easy to discover new opportunities — remote and on-site — in one clean, fast place.</p>

      <h2>What we do</h2>
      <p>We continuously collect job postings across many countries and categories, normalize them into a consistent format, and present them with clear, searchable listings. New positions are imported every day, so the board stays current with minimal noise.</p>

      <h2>How it works</h2>
      <ul>
        <li>We aggregate listings from reputable public job sources.</li>
        <li>Each listing links back to the original source where you complete your application.</li>
        <li>We currently surface around {total.toLocaleString()} live openings, refreshed daily.</li>
      </ul>

      <h2>Important</h2>
      <p>{name} is an aggregator, not an employer or recruiter. We do not charge job seekers and never handle your application directly. Always apply through the official source linked on each listing.</p>

      <h2>Get in touch</h2>
      <p>Questions, feedback, or a listing request? Email <a href="mailto:hello@loker.ag5r.app">hello@loker.ag5r.app</a>.</p>

      <div className="chips" style={{ marginTop: 22 }}>
        <a href="/jobs">Browse jobs</a>
        <a href="/remote">Remote jobs</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </div>
    </LegalLayout>
  );
}
