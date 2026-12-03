const steps = [
  {
    title: 'Copy the Instagram Reel link',
    description:
      'Open the Reel in the Instagram app, tap the three-dot menu, and choose Copy link. On desktop, copy the address from your browser.',
  },
  {
    title: 'Paste the link into the input box',
    description:
      'Paste it into the field above, or use the Paste button. The link is checked before anything is sent, so malformed or unrelated links never leave your browser.',
  },
  {
    title: 'Preview, then download only if authorized',
    description:
      'We show Instagram’s official preview for public Reels. A download is offered only for media the site is authorized to serve — otherwise you get a clear notice, never a fake button.',
  },
];

export function HowToSteps() {
  return (
    <ol className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="relative flex flex-col rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,12,40,0.04)]"
        >
          <div className="flex items-center gap-3">
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
              style={{ backgroundImage: 'linear-gradient(135deg, #5b21b6, #8b5cf6)' }}
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <h3 className="font-display text-[0.975rem] font-bold leading-snug tracking-tight text-ink">
              {step.title}
            </h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
