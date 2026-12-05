export function DeveloperBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`animate-fade-up inline-flex items-center gap-3 rounded-2xl border border-line/90 bg-white/90 px-3.5 py-2 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md ${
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
    </div>
  );
}
