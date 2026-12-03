import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/PageHeader';
import { site } from '@/lib/site';

const TITLE = 'About Reel Downloader';
const DESCRIPTION =
  'Why Reel Downloader exists, how the preview and download workflow actually works, and the limits we will not cross.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'article',
    url: '/about',
    title: TITLE,
    description: DESCRIPTION,
    siteName: site.name,
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Reel Downloader"
        description="A small, deliberately limited tool for previewing public Instagram Reels — built to be honest about what it can and cannot do."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="prose-page">
          <p>
            Reel Downloader is a single-purpose website. It takes an Instagram Reel link, verifies it,
            shows the official public preview that Instagram publishes through oEmbed, and offers a
            download only when the site has an authorized media file for that Reel. It is not a
            scraper, a bot farm, or a login workaround.
          </p>

          <h2>Why we built it this way</h2>
          <p>
            Most “Instagram downloader” sites make the same three promises: any link, no limits,
            always a video file. Those promises usually come at a cost — unofficial APIs, private
            data being collected, credential phishing, or a download button that hands you a
            re-encoded file of unknown origin.
          </p>
          <p>
            We took the opposite approach. The tool is useful for its preview, its clear error
            messages and its documentation of what is possible. When a file cannot be provided, it
            says so instead of inventing one.
          </p>

          <h2>How the workflow works</h2>
          <p>
            Understanding the mechanics makes the limits less surprising:
          </p>
          <ol>
            <li>
              <strong>Validation.</strong> The link is parsed on the client for instant feedback and
              parsed again on the server, where the hostname, path, protocol and post code are all
              checked. Only instagram.com Reel and supported share links are accepted.
            </li>
            <li>
              <strong>Preview.</strong> The server requests the official oEmbed representation of the
              post from Meta, verifies that the returned embed belongs to that Reel, and keeps only
              the official embed address. The raw HTML is discarded and the frame is sandboxed.
            </li>
            <li>
              <strong>Authorized media.</strong> A separate registry, maintained by the site
              operator, maps a Reel to a file the operator has the right to serve. The server checks
              that file&apos;s host, protocol, MIME type and size, then issues a signed link that
              expires after ten minutes.
            </li>
            <li>
              <strong>Delivery.</strong> The download route re-checks the token and the registry,
              re-runs outbound safety checks, refuses redirects, and streams the file with a hard size
              ceiling.
            </li>
          </ol>

          <h2>What we refuse to do</h2>
          <ul>
            <li>We do not log in to Instagram on your behalf or store session cookies.</li>
            <li>We do not ask for passwords, two-factor codes or recovery details.</li>
            <li>We do not bypass private accounts, age gates or regional restrictions.</li>
            <li>We do not scrape hidden page data or call unofficial paid downloader APIs.</li>
            <li>We do not re-host or redistribute media we are not authorized to serve.</li>
          </ul>

          <h2>Privacy in one paragraph</h2>
          <p>
            Reel links are processed in memory to produce a response and are cached briefly so that
            repeat lookups are fast. We do not build profiles of what you preview, we do not sell
            data, and the default build loads no analytics or advertising scripts. The full detail is
            in the <Link href="/privacy">privacy policy</Link>.
          </p>

          <h2>Independence</h2>
          <p>
            Reel Downloader is an independent project. It is not affiliated with, endorsed by, or
            sponsored by Instagram or Meta, and Instagram is a trademark of its respective owner.
            Preview data is provided by Instagram&apos;s oEmbed service and remains the property of
            its respective owners.
          </p>

          <h2>Getting in touch</h2>
          <p>
            Bug reports, accessibility issues and questions are welcome through the{' '}
            <Link href="/contact">contact page</Link>. Copyright concerns go to the{' '}
            <Link href="/dmca">DMCA and copyright policy</Link>, which is monitored separately.
          </p>
        </div>

        <p className="mt-10 text-xs text-muted">Last updated: {site.updated}</p>
      </div>
    </>
  );
}
