import { LegalLayout } from '@/components/legal';
import { buildMetadata, siteName } from '@/lib/meta';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  return buildMetadata({
    title: 'Privacy Policy',
    description: `How ${siteName()} collects, uses, and protects your information.`,
    path: '/privacy',
  });
}

export default function PrivacyPage() {
  const name = siteName();
  return (
    <LegalLayout title="Privacy Policy" updated="June 2026">
      <p>This Privacy Policy explains how {name} (&quot;we&quot;, &quot;us&quot;) handles information when you use our website. By using {name}, you agree to the practices described below.</p>

      <h2>1. Information We Collect</h2>
      <p>We aim to collect as little personal data as possible. We may process:</p>
      <ul>
        <li><strong>Usage data</strong> — pages visited, search queries, approximate location derived from IP, browser type, and referring site. This is used in aggregate to improve the service.</li>
        <li><strong>Cookies and local storage</strong> — we store your theme preference (light/dark) locally in your browser. Advertising and analytics partners may set their own cookies (see below).</li>
      </ul>
      <p>We do not require account registration to browse jobs, and we do not knowingly collect sensitive personal information.</p>

      <h2>2. Job Listings</h2>
      <p>Job postings displayed on {name} are aggregated from publicly available third-party sources and job boards. We are an aggregator and not the employer. When you click &quot;Apply&quot;, you are redirected to an external website operated by the employer or original source, governed by their own privacy policy.</p>

      <h2>3. Advertising</h2>
      <p>We may display advertising from third-party networks. These partners may use cookies or similar technologies to serve ads based on your prior visits to this and other websites. You can opt out of personalized advertising through your browser settings or the relevant network&apos;s preferences page.</p>

      <h2>4. Analytics</h2>
      <p>We may use analytics tools to understand how visitors use the site. These tools collect aggregated, non-identifying usage statistics.</p>

      <h2>5. Data Retention</h2>
      <p>Aggregated usage logs are retained only as long as needed to operate and improve the service. We do not sell personal data.</p>

      <h2>6. Your Rights</h2>
      <p>Depending on your jurisdiction, you may have the right to access, correct, or request deletion of any personal data we hold about you. To make a request, contact us at the address below.</p>

      <h2>7. Third-Party Links</h2>
      <p>Our site contains links to external sites. We are not responsible for the privacy practices or content of those sites.</p>

      <h2>8. Children&apos;s Privacy</h2>
      <p>{name} is not directed at children under 16 and we do not knowingly collect their data.</p>

      <h2>9. Changes to This Policy</h2>
      <p>We may update this Privacy Policy from time to time. Changes are effective when posted on this page with a revised &quot;Last updated&quot; date.</p>

      <h2>10. Contact</h2>
      <p>For privacy questions, contact us at <a href="mailto:privacy@loker.ag5r.app">privacy@loker.ag5r.app</a>.</p>
    </LegalLayout>
  );
}
