import { LegalLayout } from '@/components/legal';
import { buildMetadata, siteName } from '@/lib/meta';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  return buildMetadata({
    title: 'Terms of Service',
    description: `The terms and conditions for using ${siteName()}.`,
    path: '/terms',
  });
}

export default function TermsPage() {
  const name = siteName();
  return (
    <LegalLayout title="Terms of Service" updated="June 2026">
      <p>Welcome to {name}. By accessing or using this website, you agree to be bound by these Terms of Service. If you do not agree, please do not use the site.</p>

      <h2>1. About the Service</h2>
      <p>{name} is a job aggregation platform that collects and displays job listings from publicly available third-party sources. We provide this information for convenience only. We are not a recruiter, staffing agency, or employer.</p>

      <h2>2. No Guarantee of Accuracy</h2>
      <p>Job listings are provided &quot;as is&quot;. We do not guarantee that any listing is accurate, current, complete, or still available. Positions may be filled or removed by the original source at any time. Always confirm details on the employer&apos;s official application page.</p>

      <h2>3. Applications</h2>
      <p>When you apply for a job, you leave {name} and interact directly with the employer or the original source. We are not a party to, and accept no responsibility for, any application, interview, hiring decision, or employment relationship that results.</p>

      <h2>4. No Fees</h2>
      <p>{name} is free to use for job seekers. We will never ask you to pay to view or apply for a listing. Be cautious of any third party requesting payment in connection with a job — this is a common sign of a scam.</p>

      <h2>5. Acceptable Use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Scrape, copy, or republish our content at scale without permission;</li>
        <li>Use the site for any unlawful purpose or to transmit malicious code;</li>
        <li>Attempt to gain unauthorized access to our systems or admin areas;</li>
        <li>Interfere with the normal operation of the website.</li>
      </ul>

      <h2>6. Intellectual Property</h2>
      <p>The {name} name, design, and original content are owned by us. Job listing content remains the property of its respective sources and employers.</p>

      <h2>7. Third-Party Content and Links</h2>
      <p>The site contains links to and content from third parties. We do not endorse and are not responsible for external sites, their content, or their practices.</p>

      <h2>8. Limitation of Liability</h2>
      <p>To the maximum extent permitted by law, {name} and its operators shall not be liable for any direct, indirect, incidental, or consequential damages arising from your use of the site or reliance on any listing.</p>

      <h2>9. Disclaimer of Warranties</h2>
      <p>The service is provided without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, and non-infringement.</p>

      <h2>10. Changes</h2>
      <p>We may modify these Terms at any time. Continued use after changes constitutes acceptance of the revised Terms.</p>

      <h2>11. Governing Law</h2>
      <p>These Terms are governed by applicable law in the operator&apos;s jurisdiction, without regard to conflict-of-law principles.</p>

      <h2>12. Contact</h2>
      <p>Questions about these Terms? Contact <a href="mailto:legal@loker.ag5r.app">legal@loker.ag5r.app</a>.</p>
    </LegalLayout>
  );
}
