import './globals.css';
import type { Metadata, Viewport } from 'next';
import { getSetting } from '@/lib/db';
import { SITE_URL, siteName } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export function generateMetadata(): Metadata {
  const name = siteName();
  const desc = getSetting('site_desc') || 'International job board, updated daily.';
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${name} — International Jobs & Careers`, template: `%s | ${name}` },
    description: desc,
    alternates: { canonical: '/' },
    robots: { index: true, follow: true },
    openGraph: { title: name, description: desc, type: 'website', url: SITE_URL, siteName: name },
    twitter: { card: 'summary_large_image', title: name, description: desc },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const name = siteName();
  const themeDefault = getSetting('theme_default') || 'light';
  const adsHeader = getSetting('ads_header') || '';
  const adsFooter = getSetting('ads_footer') || '';
  const adsFloating = getSetting('ads_floating') || '';
  const floatingOn = getSetting('ads_floating_enabled') === '1';
  const year = new Date().getFullYear();
  const baseName = name.replace(/Jobs$/i, '');

  return (
    <html lang="en" data-theme={themeDefault} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');if(t){document.documentElement.setAttribute('data-theme',t);}}catch(e){}`,
          }}
        />
        {adsHeader ? <script dangerouslySetInnerHTML={{ __html: adsHeader }} /> : null}
      </head>
      <body>
        <header className="site-header">
          <div className="container inner">
            <a href="/" className="logo">
              <span className="mark">◎</span>
              <span style={{ color: 'var(--text)' }}>{baseName}<span>Jobs</span></span>
            </a>
            <nav className="nav">
              <a href="/jobs">Browse Jobs</a>
              <a href="/remote">Remote</a>
              <a href="/countries">Countries</a>
              <a href="/companies">Companies</a>
              <button className="theme-toggle" id="themeToggle" aria-label="Toggle theme">◐</button>
            </nav>
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <a href="/" className="logo" style={{ marginBottom: 12 }}>
                  <span className="mark">◎</span>
                  <span style={{ color: 'var(--text)' }}>{baseName}<span>Jobs</span></span>
                </a>
                <p style={{ maxWidth: 320, marginTop: 4 }}>
                  An international job board aggregating fresh openings from trusted sources worldwide — updated every day.
                </p>
              </div>
              <div>
                <h5>Explore</h5>
                <a href="/jobs">All Jobs</a>
                <a href="/remote">Remote Jobs</a>
                <a href="/countries">By Country</a>
                <a href="/companies">By Company</a>
              </div>
              <div>
                <h5>Resources</h5>
                <a href="/sitemap.xml">Sitemap</a>
                <a href="/jobs">Latest Openings</a>
                <a href="/remote">Work From Home</a>
              </div>
              <div>
                <h5>Legal</h5>
                <a href="/privacy">Privacy Policy</a>
                <a href="/terms">Terms of Service</a>
                <a href="/about">About</a>
              </div>
            </div>
            <div className="footer-bottom">
              <span>© {year} {name}. All rights reserved.</span>
              <span>Job data aggregated from public sources. We are not the employer.</span>
            </div>
          </div>
        </footer>

        {floatingOn && adsFloating ? <div className="floating-ads" dangerouslySetInnerHTML={{ __html: adsFloating }} /> : null}
        {adsFooter ? <div dangerouslySetInnerHTML={{ __html: adsFooter }} /> : null}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.getElementById('themeToggle')?.addEventListener('click',function(){var c=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',c);try{localStorage.setItem('theme',c);}catch(e){}});`,
          }}
        />
      </body>
    </html>
  );
}
