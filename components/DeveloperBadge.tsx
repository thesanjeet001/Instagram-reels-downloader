const INSTAGRAM_FEEDBACK_URL =
  'https://www.instagram.com/the.sanjeet001?hvrq=MWdqaXZ3b2h4ZTBj';

export function DeveloperBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`animate-fade-up inline-flex flex-wrap items-center gap-3 rounded-2xl border border-line/90 bg-white/90 px-3.5 py-2.5 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md ${
        compact ? 'mt-5' : 'mt-6'
      }`}
    >
      <div className="relative shrink-0">
        <span className="dev-avatar-ring block rounded-full p-[2px]">
          <img
            src="/sanjeet-kumar.jpg"
            alt="Sanjeet Kumar"
            width={44}
            height={44}
            className="h-11 w-11 rounded-full bg-mist object-cover object-top"
          />
        </span>
        <span
          className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 shadow-sm"
          title="Active Developer"
          aria-hidden="true"
        />
      </div>

      <div className="min-w-0 text-left">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
          Developed by
        </p>
        <p className="font-display text-sm font-bold tracking-tight text-ink sm:text-[0.95rem]">
          Sanjeet Kumar
        </p>
      </div>

      <a
        href={INSTAGRAM_FEEDBACK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-brand/20 bg-mist/80 px-2.5 py-1.5 text-xs font-semibold text-brand-strong transition-colors hover:border-brand/40 hover:bg-brand-soft/70"
      >
        <svg
          className="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
        <span>Give suggestions &amp; feedback</span>
      </a>
    </div>
  );
}
