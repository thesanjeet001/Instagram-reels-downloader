import Link from 'next/link';

import { ReelIcon } from './Icons';

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 rounded-lg ${className ?? ''}`}
      aria-label="Reel Downloader home"
    >
      <span
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[0.7rem] text-white shadow-[0_6px_16px_-8px_rgba(91,33,182,0.9)]"
        style={{ backgroundImage: 'linear-gradient(135deg, #5b21b6 0%, #8b5cf6 58%, #c084fc 100%)' }}
      >
        <ReelIcon className="h-[19px] w-[19px]" />
      </span>
      <span className="font-display text-[1.0625rem] font-extrabold leading-none tracking-tight text-ink">
        Reel <span className="text-brand">Downloader</span>
      </span>
    </Link>
  );
}
