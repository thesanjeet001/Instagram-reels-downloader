import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/PageHeader';
import { site } from '@/lib/site';

const TITLE = 'How to Download Instagram Reels';
const DESCRIPTION =
  'Copy an Instagram Reel link, paste it into Reel Downloader, and preview public Reels. A step-by-step guide for iPhone, Android and desktop.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/how-to-use' },
  openGraph: {
    type: 'article',
    url: '/how-to-use',
    title: TITLE,
    description: DESCRIPTION,
    siteName: site.name,
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function HowToUsePage() {
  return (
    <>
      <PageHeader
        title="How to download an Instagram Reel"
        description="A short, practical guide to copying a Reel link, previewing it and understanding exactly when a download is possible."
        breadcrumbs={[{ label: 'How to Download' }]}
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="prose-page">
          <p>
            Reel Downloader is a link tool, not an app. You copy a Reel URL from Instagram, paste it
            into the field on the homepage, and the server checks the link and asks Instagram for the
            official preview of that post. Nothing is installed and no account is created.
          </p>
          <p>
            Before you start, make sure the Reel is public, that the link contains{' '}
            <strong>/reel/</strong> or <strong>/reels/</strong>, and that you own the video or have
            permission to save it.
          </p>

          <h2>Step 1: Copy the Instagram Reel link</h2>
          <p>
            Instagram puts the correct link on your clipboard when you use its own share menu. Avoid
            copying the address from a browser tab that is showing your feed — that link usually
            points to your home page rather than a single Reel.
          </p>

          <h3>On iPhone or iPad</h3>
          <ol>
            <li>Open the Reel in the Instagram app.</li>
            <li>Tap the three-dot menu in the corner of the post.</li>
            <li>
              Choose <strong>Copy link</strong>. The link now looks like{' '}
              <code>https://www.instagram.com/reel/CxYz123AbCd/</code>.
            </li>
          </ol>

          <h3>On Android</h3>
          <ol>
            <li>Open the Reel and tap the share arrow, or the three-dot menu.</li>
            <li>
              Tap <strong>Copy link</strong>. Some Android versions place it in the share sheet
              instead of the menu.
            </li>
            <li>Return to your browser with the link still on the clipboard.</li>
          </ol>

          <h3>On a desktop browser</h3>
          <ol>
            <li>Open the Reel at instagram.com while signed in or signed out.</li>
            <li>Copy the address from the URL bar, or right-click the post and copy its link.</li>
            <li>The address must contain the post code, for example /reel/CxYz123AbCd/.</li>
          </ol>

          <h2>Step 2: Paste the link into the input box</h2>
          <p>
            Go to the <Link href="/">Reel Downloader homepage</Link> and paste the link into the
            field. On a phone, press and hold the field and choose Paste, or use the{' '}
            <strong>Paste</strong> button, which reads the clipboard for you when the browser allows
            it.
          </p>
          <p>
            As you type or paste, the link is checked in your browser. The server checks it again
            before doing anything else, so a link to another website, a profile, a story or a regular
            post is rejected with a plain explanation rather than a vague failure.
          </p>

          <h2>Step 3: Preview, then download only if authorized</h2>
          <p>
            Press <strong>Get Reel</strong>. The server asks Instagram for the official oEmbed
            representation of that post, checks that the returned embed really belongs to that Reel,
            and shows Instagram&apos;s own embed inside an isolated frame. The raw HTML Meta returns is
            never injected into this page — only the official embed address is used.
          </p>
          <p>
            If the site has an authorized MP4 registered for that Reel, a{' '}
            <strong>Download MP4</strong> button appears with a short-lived, signed link. Otherwise
            you see the message: “Preview is available, but a downloadable video file could not be
            provided. Only download media you own or have permission to save.”
          </p>

          <h2>Why a download may not be available</h2>
          <p>
            Instagram&apos;s oEmbed response describes a post; it does not include a video file. Any
            service that claims to always return an MP4 is either scraping Instagram, using an
            unofficial API, or returning something other than the video you asked for. This tool
            deliberately does none of those things, so downloads are limited to media the site
            operator has the right to distribute.
          </p>
          <p>
            You still get a preview and a link to open the Reel on Instagram, where the creator&apos;s
            own sharing options apply.
          </p>

          <h2>Troubleshooting</h2>
          <ul>
            <li>
              <strong>“This Instagram link is not a Reel.”</strong> The link points to a profile,
              story or normal post. Open the Reel itself and use Copy link from its menu.
            </li>
            <li>
              <strong>Preview unavailable.</strong> The post may be private, deleted, age or region
              restricted, or Instagram may be temporarily limiting oEmbed requests.
            </li>
            <li>
              <strong>Rate limit reached.</strong> Requests are limited per network to keep the
              service usable. Wait about a minute and try again.
            </li>
            <li>
              <strong>Download link expired.</strong> Signed links last ten minutes. Request the
              preview again to get a new one.
            </li>
            <li>
              <strong>Clipboard blocked.</strong> Your browser may need permission to read the
              clipboard. Press Ctrl/Cmd + V in the field instead.
            </li>
          </ul>

          <h2>Copyright and fair use</h2>
          <p>
            A public post is not a licence to reuse someone else&apos;s work. If you plan to repost,
            remix or monetise a Reel, get permission from the creator or rely on an exception that
            genuinely applies in your jurisdiction. Our{' '}
            <Link href="/dmca">copyright policy</Link> explains how rights holders can contact us.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-line bg-mist/50 p-5 sm:p-6">
          <h2 className="font-display text-base font-bold tracking-tight text-ink">
            Ready to try it?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Paste a public Reel link on the homepage. The whole flow takes a few seconds and requires
            no account.
          </p>
          <Link
            href="/"
            className="btn-gradient mt-4 inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
          >
            Open the Reel Downloader
          </Link>
        </div>
      </div>
    </>
  );
}
