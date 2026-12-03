import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/PageHeader';
import { site } from '@/lib/site';

const TITLE = 'Terms and Conditions';
const DESCRIPTION =
  'The rules for using Reel Downloader: permitted use, prohibited use, copyright responsibility, availability and liability.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/terms' },
  openGraph: {
    type: 'article',
    url: '/terms',
    title: TITLE,
    description: DESCRIPTION,
    siteName: site.name,
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function TermsPage() {
  return (
    <>
      <PageHeader
        title="Terms and conditions"
        description="Plain-language terms covering what this service does, what you may use it for, and the limits of our responsibility."
        breadcrumbs={[{ label: 'Terms and Conditions' }]}
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="prose-page">
          <p className="text-xs uppercase tracking-wider text-muted">Last updated: {site.updated}</p>

          <h2>1. Acceptance of these terms</h2>
          <p>
            By accessing or using Reel Downloader (the “service”), you agree to these terms. If you do
            not agree, please do not use the service. If you use the service on behalf of an
            organisation, you confirm that you are authorized to accept these terms for it.
          </p>

          <h2>2. What the service does</h2>
          <p>
            The service accepts a public Instagram Reel link, validates it, retrieves the official
            oEmbed preview published by Instagram, and — only where the operator holds an authorized
            media file — provides a temporary signed download link. The service is not affiliated with
            Instagram or Meta and does not control their availability or behaviour.
          </p>

          <h2>3. Permitted use</h2>
          <ul>
            <li>Previewing public Reels for personal, informational or research purposes.</li>
            <li>Downloading media you created, or that you have explicit permission to save and use.</li>
            <li>Testing and evaluating the service during normal, non-abusive use.</li>
          </ul>

          <h2>4. Prohibited use</h2>
          <ul>
            <li>Attempting to access private, followers-only or otherwise restricted content.</li>
            <li>Circumventing rate limits, authentication, robots directives or technical protections.</li>
            <li>Automated bulk scraping, crawling or reselling of the service or its output.</li>
            <li>Uploading malware, injection payloads or attempting to exploit the service.</li>
            <li>Downloading or redistributing copyrighted material without authorization.</li>
            <li>Using the service where doing so would break the law that applies to you.</li>
          </ul>

          <h2>5. Intellectual property</h2>
          <p>
            The website design, code and written content are the property of their respective authors
            and are protected by copyright. Instagram Reels, thumbnails, usernames and related marks
            belong to their creators or to Meta. Nothing in these terms transfers ownership of any
            third-party content to you.
          </p>

          <h2>6. Downloads and authorization</h2>
          <p>
            A download is offered only for media the operator is authorized to distribute. The absence
            of a download button is not an error: it means no authorized file exists for that Reel. You
            agree not to treat the availability of a preview as permission to reproduce the content.
          </p>

          <h2>7. No warranty</h2>
          <p>
            The service is provided “as is” and “as available”, without warranties of any kind,
            express or implied, including fitness for a particular purpose, accuracy, or
            uninterrupted availability. Third-party services such as Instagram oEmbed may change,
            limit or discontinue access at any time.
          </p>

          <h2>8. Limitation of liability</h2>
          <p>
            To the maximum extent permitted by law, the operator is not liable for indirect,
            incidental, special, consequential or punitive damages, or for lost profits, data or
            goodwill, arising from your use of the service. Where liability cannot be excluded, it is
            limited to the amount you paid to use the service, which is zero.
          </p>

          <h2>9. Indemnity</h2>
          <p>
            You agree to indemnify the operator against claims arising from your misuse of the
            service, your violation of these terms, or your infringement of third-party rights,
            including copyright.
          </p>

          <h2>10. Availability and changes</h2>
          <p>
            Features may be added, changed or removed without notice. The service may be suspended for
            maintenance, abuse mitigation or legal reasons. Material changes to these terms will be
            published on this page with a new date.
          </p>

          <h2>11. Termination</h2>
          <p>
            Access may be limited or blocked, including by IP address, if the service is used in a way
            that threatens its availability or violates these terms.
          </p>

          <h2>12. Governing law</h2>
          <p>
            These terms are governed by the laws of the jurisdiction in which the operator of this
            deployment is established, without regard to conflict-of-law rules. Nothing here removes
            consumer rights that cannot be waived in your country of residence.
          </p>

          <h2>13. Contact</h2>
          <p>
            Questions about these terms: <Link href="/contact">contact page</Link> or{' '}
            <a href={`mailto:${site.email.support}`}>{site.email.support}</a>. Copyright notices are
            handled under the <Link href="/dmca">DMCA and copyright policy</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
