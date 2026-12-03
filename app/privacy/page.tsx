import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/PageHeader';
import { site } from '@/lib/site';

const TITLE = 'Privacy Policy';
const DESCRIPTION =
  'What Reel Downloader processes, what it deliberately does not collect, how long data is kept and which third parties are involved.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/privacy' },
  openGraph: {
    type: 'article',
    url: '/privacy',
    title: TITLE,
    description: DESCRIPTION,
    siteName: site.name,
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy policy"
        description="A short policy for a small tool: what we process, what we refuse to collect, and the third parties that are involved when you use it."
        breadcrumbs={[{ label: 'Privacy Policy' }]}
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="prose-page">
          <p className="text-xs uppercase tracking-wider text-muted">Last updated: {site.updated}</p>

          <h2>1. Overview</h2>
          <p>
            Reel Downloader is a free tool that previews public Instagram Reels. This policy explains
            what happens to information when you use the website. It applies to this site only, not to
            Instagram or to any other service you reach through a link.
          </p>

          <h2>2. Information we process</h2>
          <ul>
            <li>
              <strong>Reel links you submit.</strong> The URL is sent to our server so it can be
              validated and used to request the official preview from Instagram. It is held in memory
              and in a short-lived cache that expires within minutes.
            </li>
            <li>
              <strong>Technical request data.</strong> Like any web server, ours receives the request
              metadata needed to answer you: the requested path, a truncated IP address for rate
              limiting, a user agent string and a timestamp. Hosting providers may keep short-lived
              access logs for security and abuse prevention.
            </li>
            <li>
              <strong>Download tokens.</strong> When an authorized file is available, the server
              issues a signed token containing the Reel code, the media URL and an expiry time. The
              token is not linked to an account, because there are no accounts.
            </li>
          </ul>

          <h2>3. Information we do not collect</h2>
          <ul>
            <li>No Instagram username, password, session cookie or two-factor code. Ever.</li>
            <li>No account or profile on this website — there is nothing to sign up for.</li>
            <li>No payment details, because the tool is free and has no checkout.</li>
            <li>No history of the Reels you preview, tied to you as a person.</li>
            <li>No sale, rental or sharing of personal information with data brokers.</li>
          </ul>

          <h2>4. Cookies and local storage</h2>
          <p>
            The default build sets no tracking cookies and stores no preferences in your browser. If
            the operator of a deployment enables optional analytics or advertising, those services may
            set their own cookies and the operator is responsible for the consent notices required in
            their jurisdiction.
          </p>

          <h2>5. Third parties</h2>
          <ul>
            <li>
              <strong>Meta / Instagram oEmbed.</strong> The Reel URL is sent to Instagram to retrieve
              the public preview. Meta&apos;s handling of that request is governed by Meta&apos;s own
              privacy policy.
            </li>
            <li>
              <strong>Hosting and CDN.</strong> The site runs on infrastructure that processes requests
              and may keep security logs.
            </li>
            <li>
              <strong>Optional analytics or advertising.</strong> If enabled by the operator, Google
              Analytics 4 and Google AdSense may receive usage data. Both are disabled in the default
              configuration and load no scripts when their identifiers are empty.
            </li>
          </ul>

          <h2>6. Retention</h2>
          <p>
            Preview responses are cached for up to five minutes and then discarded. Download tokens
            expire after ten minutes. Server logs, where enabled by the host, are retained for a short
            operational window and then rotated. We do not maintain a database of submitted links.
          </p>

          <h2>7. Security</h2>
          <p>
            Requests are validated on the server, rate limited per network, and protected against
            server-side request forgery. Download links are signed with a secret that never reaches
            the browser, and the download endpoint refuses to follow redirects or contact private
            addresses. No system is perfectly secure, but the tool is designed to hold as little
            sensitive data as possible.
          </p>

          <h2>8. Your rights</h2>
          <p>
            Because the service does not create accounts or keep a profile of you, there is usually
            nothing to export or delete. If you believe a specific log entry relates to you, write to{' '}
            <a href={`mailto:${site.email.privacy}`}>{site.email.privacy}</a> and we will explain what
            is held and, where required, remove it.
          </p>

          <h2>9. Children</h2>
          <p>
            The service is not directed at children under 13, and we do not knowingly process their
            personal information. If you believe a child has submitted personal data, contact us and we
            will remove it.
          </p>

          <h2>10. International transfers</h2>
          <p>
            Requests may be processed in countries other than yours, depending on where the site is
            hosted and where Meta operates its oEmbed service. By using the site you understand that
            these transfers are necessary to return a preview.
          </p>

          <h2>11. Changes</h2>
          <p>
            If this policy changes materially, the updated date at the top of this page will change and
            the new version will be published here. Continued use after an update means you accept the
            revised policy.
          </p>

          <h2>12. Contact</h2>
          <p>
            Privacy questions: <a href={`mailto:${site.email.privacy}`}>{site.email.privacy}</a>. Other
            enquiries: <Link href="/contact">contact page</Link>. Copyright matters:{' '}
            <Link href="/dmca">DMCA policy</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
