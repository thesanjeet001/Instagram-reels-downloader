export const site = {
  name: 'Reel Downloader',
  shortName: 'Reel Downloader',
  tagline: 'Preview public Instagram Reels and download media you own or have permission to save.',
  description:
    'Preview public Instagram Reels online with a simple, fast and mobile-friendly tool. Download media you own or have permission to save.',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, ''),
  locale: 'en_US',
  email: {
    support: 'hello@reeldownloader.example',
    privacy: 'privacy@reeldownloader.example',
    legal: 'dmca@reeldownloader.example',
  },
  updated: '3 December 2026',
} as const;

export const primaryNav = [
  { href: '/', label: 'Home' },
  { href: '/how-to-use', label: 'How to Download' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/about', label: 'About' },
] as const;

export const footerNav = [
  {
    title: 'Product',
    links: [
      { href: '/', label: 'Home' },
      { href: '/how-to-use', label: 'How to Download' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About Us' },
      { href: '/contact', label: 'Contact Us' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms and Conditions' },
      { href: '/dmca', label: 'Copyright & DMCA' },
    ],
  },
] as const;

export const absoluteUrl = (path = '/'): string =>
  `${site.url}${path.startsWith('/') ? path : `/${path}`}`;
