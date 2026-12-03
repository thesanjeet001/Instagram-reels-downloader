import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/PageHeader';
import { site } from '@/lib/site';

const TITLE = 'Copyright and DMCA Policy';
const DESCRIPTION =
  'How Reel Downloader handles copyright, how rights holders can submit a takedown notice, and how counter-notices are processed.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/dmca' },
  openGraph: {
    type: 'article',
    url: '/dmca',
    title: TITLE,
    description: DESCRIPTION,
    siteName: site.name,
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function DmcaPage() {
  return (
    <>
      <PageHeader
        title="Copyright and DMCA policy"
        description="This service is built to respect creators. Here is how it works, and how rights holders can reach the right inbox quickly."
        breadcrumbs={[{ label: 'Copyright & DMCA' }]}
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="prose-page">
          <p className="text-xs uppercase tracking-wider text-muted">Last updated: {site.updated}</p>

          <h2>1. Our position on copyright</h2>
          <p>
            Reel Downloader does not host Instagram videos and does not scrape them. Previews are
            embedded from Instagram&apos;s own oEmbed and embed service for public posts, so the video
            stays on Instagram&apos;s infrastructure. Downloads are available only for media files
            that the operator of this deployment is authorized to serve.
          </p>
          <p>
            If content appears here that you own and you have not authorized its use, tell us and it
            will be reviewed promptly.
          </p>

          <h2>2. Who can submit a notice</h2>
          <p>
            A copyright owner, or a person authorized to act on the owner&apos;s behalf, may submit a
            notice. Please do not submit notices for content you do not own or represent — knowingly
            false claims can carry legal consequences.
          </p>

          <h2>3. What a notice must include</h2>
          <ul>
            <li>Your full name, mailing address, telephone number and email address.</li>
            <li>
              Identification of the copyrighted work you believe is infringed, or a representative
              list if several works are involved.
            </li>
            <li>
              The exact URL on this website where the material appears, plus the Instagram link if
              relevant, so we can locate it without guessing.
            </li>
            <li>
              A statement that you have a good-faith belief that the use is not authorized by the
              copyright owner, its agent, or the law.
            </li>
            <li>
              A statement, under penalty of perjury, that the information in the notice is accurate
              and that you are the owner or are authorized to act on the owner&apos;s behalf.
            </li>
            <li>Your physical or electronic signature.</li>
          </ul>

          <h2>4. Where to send it</h2>
          <p>
            Email <a href={`mailto:${site.email.legal}`}>{site.email.legal}</a> with the subject line
            “DMCA notice”. Notices are logged and reviewed separately from general support, so please
            do not send them to the support address as well.
          </p>

          <h2>5. What happens next</h2>
          <ol>
            <li>We acknowledge the notice and confirm that we can identify the material.</li>
            <li>
              If the notice is complete, the material or the download entry is disabled while the
              claim is assessed.
            </li>
            <li>
              We may ask the uploader or operator for evidence of authorization. Repeated
              infringement leads to permanent removal.
            </li>
            <li>We reply with the outcome and, where relevant, the counter-notice process.</li>
          </ol>

          <h2>6. Counter-notices</h2>
          <p>
            If you believe material was removed by mistake or misidentification, you may send a
            counter-notice to the same address. It should identify the removed material, state under
            penalty of perjury that you have a good-faith belief the removal was a mistake, include
            your contact details and consent to the jurisdiction of the appropriate court, and carry
            your signature.
          </p>

          <h2>7. Repeat infringers</h2>
          <p>
            Access is terminated for anyone who repeatedly uploads or supplies infringing media, and
            registries of authorized files are audited for provenance before publication.
          </p>

          <h2>8. Fair use and permitted downloads</h2>
          <p>
            Copyright law includes exceptions such as fair use or fair dealing, and they differ by
            country. This policy does not decide whether your particular use is permitted, and nothing
            here should be read as legal advice. If you are unsure, speak to a qualified lawyer or
            contact the creator directly.
          </p>

          <h2>9. Contact</h2>
          <p>
            Copyright and DMCA: <a href={`mailto:${site.email.legal}`}>{site.email.legal}</a>. General
            questions: <Link href="/contact">contact page</Link>. Terms of use:{' '}
            <Link href="/terms">terms and conditions</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
