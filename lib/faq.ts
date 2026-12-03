export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Single source of truth for the FAQ: rendered on the homepage and reused for
 * the FAQPage structured data, so the markup and the schema can never disagree.
 */
export const faqItems: FaqItem[] = [
  {
    question: 'What is an Instagram Reels Downloader?',
    answer:
      'It is a web tool that accepts an Instagram Reel link, checks that the link is valid, and asks Instagram for the official oEmbed preview of that public post. When the site operator has an authorized copy of the media file, the tool also offers a download for that file. Reel Downloader is an independent tool and is not affiliated with, endorsed by, or sponsored by Instagram or Meta.',
  },
  {
    question: 'How do I copy an Instagram Reel URL?',
    answer:
      'In the Instagram app, open the Reel, tap the three-dot menu, and choose Copy link. On a computer, open the Reel in a browser and copy the address from the address bar. A valid link contains /reel/ or /reels/ followed by the post code, for example https://www.instagram.com/reel/CxYz123AbCd/.',
  },
  {
    question: 'Can I preview public Instagram Reels?',
    answer:
      'Yes, for public Reels that Meta makes available through oEmbed. The preview comes from Instagram itself, so it stays in sync with the original post. If Meta does not return preview data, the tool says so plainly instead of showing a broken embed or invented details.',
  },
  {
    question: 'Can I download private Instagram Reels?',
    answer:
      'No. Reel Downloader does not log in to Instagram, does not use session cookies, and cannot access private accounts, followers-only content, or content restricted by age or region. There is no workaround built into this tool, and you should never enter your Instagram password into a downloader site.',
  },
  {
    question: 'Is this tool free?',
    answer:
      'Yes. Previewing public Reels is free. The site asks for a one-time access password on your first visit, and your browser then stays signed in for about a year, so there is no account to create, no email sign-up and no payment step. Optional advertising is the only monetization, and it is disabled by default in the source code.',
  },
  {
    question: 'Why is my Reel preview unavailable?',
    answer:
      'Common reasons include a deleted or edited post, a private or restricted account, an age or region restriction, a temporary limit from Instagram on oEmbed requests, a network problem on your side, or a link that points to a profile, story, or regular post rather than a Reel. Try copying the link again from the Instagram app.',
  },
  {
    question: 'Is an Instagram account password required?',
    answer:
      'No. This tool never asks for a password, a two-factor code, a session cookie, or any other credential. Any website that asks for your Instagram password to download a video should be treated as unsafe.',
  },
  {
    question: 'Can I use this website on mobile?',
    answer:
      'Yes. The interface is built mobile-first and works from 320 pixels wide upwards, including iPhone SE, standard phones, large phones, tablets, laptops, and desktop monitors. The input, paste, clear, and submit controls are sized for touch, and the layout never scrolls sideways.',
  },
  {
    question: "Can I download someone else's copyrighted Reel?",
    answer:
      'Only if you own the content, have the creator\'s permission, or have a lawful exception such as fair use or an applicable licence. A public post is not a licence to redistribute. You are responsible for how you use any file you download, and Reel Downloader will not serve media that the site operator is not authorized to distribute.',
  },
  {
    question: 'Why is the download option unavailable?',
    answer:
      'Instagram does not provide a downloadable video file through oEmbed, so this tool will not invent one. A download is offered only when the site operator has registered an authorized MP4 for that specific Reel. Otherwise you still get the official preview and a link to open the Reel on Instagram, plus a clear notice explaining that no file can be provided.',
  },
];
