import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AdSlot } from '@/components/AdSlot';
import { DeveloperBadge } from '@/components/DeveloperBadge';
import { Faq } from '@/components/Faq';
import { FeatureGrid } from '@/components/FeatureGrid';
import { HowToSteps } from '@/components/HowToSteps';
import { CheckIcon, CloseIcon, InfoIcon } from '@/components/Icons';
import { ReelDownloader } from '@/components/ReelDownloader';
import { faqItems } from '@/lib/faq';
import { isLoggedIn } from '@/lib/session';
import { site } from '@/lib/site';

const TITLE = 'Instagram Reels Downloader - Fast Online Reel Preview';
const DESCRIPTION =
  'Preview public Instagram Reels online with a simple, fast and mobile-friendly tool. Download media you own or have permission to save.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: site.name,
    title: TITLE,
    description: DESCRIPTION,
    locale: site.locale,
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': `${site.url}/#app`,
      name: 'Instagram Reels Downloader',
      url: site.url,
      description: DESCRIPTION,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: [
        'Validate Instagram Reel links',
        'Official Instagram oEmbed preview',
        'Authorized MP4 download workflow',
        'Mobile-friendly interface',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: 'en',
      publisher: { '@id': `${site.url}/#app` },
    },
    {
      '@type': 'FAQPage',
      '@id': `${site.url}/#faq`,
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ],
};

export default async function HomePage() {
  if (!(await isLoggedIn())) redirect('/login');

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />

      <section className="hero-surface border-b border-line/80">
        <div className="mx-auto w-full max-w-3xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-16">
          <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1 text-[11px] font-semibold text-brand-strong shadow-sm sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            Official Instagram oEmbed preview · Free to use
          </p>

          <h1 className="animate-fade-up-1 mt-5 font-display text-[2.125rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.25rem]">
            Instagram Reels Downloader
          </h1>

          <p className="animate-fade-up-2 mt-4 max-w-2xl text-[0.975rem] leading-relaxed text-muted sm:text-lg">
            Preview public Instagram Reels and download media you own or have permission to save.
          </p>

          <div className="animate-fade-up-2">
            <DeveloperBadge compact />
          </div>

          <div className="animate-fade-up-3">
            <ReelDownloader />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[2rem]">
            Built to be quick, honest and easy to use
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            Reel Downloader does one job well: it takes an Instagram Reel link, shows you what
            Instagram itself publishes about that post, and tells you clearly when a downloadable
            file is not available.
          </p>
        </div>

        <FeatureGrid />
      </section>

      <section id="how-to-use" className="border-y border-line bg-mist/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[2rem]">
              How to download an Instagram Reel in three steps
            </h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
              The whole flow takes a few seconds on a phone or a desktop. No account, extension or
              app install is needed.
            </p>
          </div>

          <HowToSteps />

          <p className="mt-8 text-sm text-muted">
            Need the details?{' '}
            <Link
              href="/how-to-use"
              className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
            >
              Read the full step-by-step guide
            </Link>
            , including how to copy a link on iOS, Android and desktop.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[2rem]">
            What you get — and what this tool will not do
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            Transparency matters more than a bigger download button. Here is exactly what the tool
            can and cannot do.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,12,40,0.04)] sm:p-6">
            <h3 className="font-display text-base font-bold tracking-tight text-ink">What you get</h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              {[
                'A server-side check of the link, including domain, path and post code validation.',
                'The official Instagram oEmbed preview for public Reels, rendered by this site.',
                'A signed download link when an authorized MP4 for that Reel is available.',
                'A precise explanation whenever Instagram or the media source says no.',
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,12,40,0.04)] sm:p-6">
            <h3 className="font-display text-base font-bold tracking-tight text-ink">
              What we never do
            </h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              {[
                'Access private accounts, bypass login walls or defeat anti-bot protections.',
                'Ask for your Instagram password, session cookies or two-factor codes.',
                'Scrape hidden Instagram page data or call unofficial paid APIs.',
                'Show a fake download button, fake progress bar or invented MP4 link.',
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-line bg-mist/60 px-4 py-3.5">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <p className="text-sm leading-relaxed text-ink-soft">
            Instagram does not publish a downloadable video file through oEmbed. That is why most
            Reels show a preview and a clear notice instead of a download, and why you should be
            sceptical of any tool that promises otherwise.
          </p>
        </div>
      </section>

      <section id="faq" className="border-t border-line bg-mist/40">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[2rem]">
            Instagram Reels Downloader FAQ
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            Straight answers about previews, downloads, privacy and copyright.
          </p>

          <Faq />

          <p className="mt-6 text-sm leading-relaxed text-muted">
            Still stuck? Read{' '}
            <Link
              href="/how-to-use"
              className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
            >
              how to download a Reel
            </Link>{' '}
            or{' '}
            <Link
              href="/contact"
              className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
            >
              contact us
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <AdSlot />
      </div>
    </>
  );
}
