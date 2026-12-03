import type { Metadata } from 'next';
import Link from 'next/link';

import { MailIcon } from '@/components/Icons';
import { PageHeader } from '@/components/PageHeader';
import { site } from '@/lib/site';

const TITLE = 'Contact Us';
const DESCRIPTION =
  'Contact Reel Downloader about bugs, accessibility, privacy questions or copyright concerns. Direct email addresses, no ticket maze.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: {
    type: 'article',
    url: '/contact',
    title: TITLE,
    description: DESCRIPTION,
    siteName: site.name,
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const channels = [
  {
    label: 'General support and bug reports',
    email: site.email.support,
    description: 'Broken links, unexpected errors, accessibility problems or feature questions.',
  },
  {
    label: 'Privacy and data requests',
    email: site.email.privacy,
    description: 'Questions about what the service processes, or a request relating to your data.',
  },
  {
    label: 'Copyright and DMCA notices',
    email: site.email.legal,
    description: 'Takedown notices and counter-notices. Please read the copyright policy first.',
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact us"
        description="A real person reads this inbox. No ticketing system, no chatbot loop, no account required."
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="space-y-3">
          {channels.map((channel) => (
            <div
              key={channel.email}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,12,40,0.04)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h2 className="font-display text-[0.95rem] font-bold tracking-tight text-ink">
                  {channel.label}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{channel.description}</p>
              </div>
              <a
                href={`mailto:${channel.email}`}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-mist/60 px-3.5 text-sm font-semibold text-brand-strong transition-colors hover:bg-brand-soft"
              >
                <MailIcon className="h-4 w-4" />
                Email
              </a>
            </div>
          ))}
        </div>

        <div className="prose-page mt-10">
          <h2>What to include</h2>
          <ul>
            <li>The full Reel link you were working with, if the problem involves a specific post.</li>
            <li>The exact error message you saw, and roughly when it happened.</li>
            <li>Your device and browser, for example “iPhone 13, Safari 18”.</li>
            <li>For accessibility issues, the assistive technology you use, if you are comfortable sharing it.</li>
          </ul>

          <h2>What not to send</h2>
          <p>
            Never send an Instagram password, a session cookie, a two-factor code, or a screenshot
            that contains them. This service will never ask for those, and any message that does is
            not from us.
          </p>

          <h2>Response times</h2>
          <p>
            Support messages are usually answered within two to three business days. Copyright
            notices are reviewed separately and prioritised — see the{' '}
            <Link href="/dmca">copyright and DMCA policy</Link> for the required details.
          </p>

          <h2>Before you write</h2>
          <p>
            Many questions are already answered in the{' '}
            <Link href="/#faq">FAQ</Link> and the{' '}
            <Link href="/how-to-use">step-by-step guide</Link>, including why a preview can be
            unavailable and why a download is not offered for most Reels.
          </p>
        </div>

        <p className="mt-10 text-xs text-muted">
          Last updated: {site.updated}. Replace the addresses in <code>lib/site.ts</code> before
          launching your own deployment.
        </p>
      </div>
    </>
  );
}
