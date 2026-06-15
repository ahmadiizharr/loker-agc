import { ImageResponse } from 'next/og';
import { getJobBySlug } from '@/lib/jobs';
import { siteName } from '@/lib/meta';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OgImage({ params }: { params: { slug: string } }) {
  const job = getJobBySlug(params.slug);
  const name = siteName();
  const title = job?.title || 'Job Opening';
  const company = job?.company || '';
  const locClean = job?.location && !/^(remote|anywhere|worldwide)$/i.test(job.location) ? job.location : '';
  const tags: string[] = [];
  if (job?.remote) tags.push('Remote');
  if (job?.job_type) tags.push(job.job_type);
  if (locClean) tags.push(locClean);
  if (job?.salary) tags.push(job.salary);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between', padding: '64px 72px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)',
          color: '#fff', fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>◎</div>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: -1 }}>{name}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: title.length > 48 ? 52 : 64, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            {title.length > 90 ? title.slice(0, 88) + '…' : title}
          </div>
          {company ? <div style={{ fontSize: 34, color: '#c7d2fe', fontWeight: 600 }}>{company}</div> : null}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
            {tags.slice(0, 4).map((t) => (
              <div key={t} style={{ display: 'flex', fontSize: 24, padding: '8px 20px', borderRadius: 30, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)' }}>{t}</div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 24, color: '#a5b4fc' }}>
          <div>International Jobs &amp; Careers</div>
          <div style={{ display: 'flex', padding: '10px 24px', borderRadius: 10, background: '#6366f1', color: '#fff', fontWeight: 700 }}>Apply Now →</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
