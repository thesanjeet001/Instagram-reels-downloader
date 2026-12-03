import { faqItems } from '@/lib/faq';
import { PlusIcon } from './Icons';

export function Faq() {
  return (
    <div className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      {faqItems.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-mist/60 sm:px-5 [&::-webkit-details-marker]:hidden">
            <h3 className="font-display text-[0.9375rem] font-semibold leading-snug tracking-tight text-ink sm:text-base">
              {item.question}
            </h3>
            <span
              aria-hidden="true"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform duration-200 group-open:rotate-45"
            >
              <PlusIcon className="h-3.5 w-3.5" />
            </span>
          </summary>
          <div className="px-4 pb-4 sm:px-5">
            <p className="max-w-3xl text-sm leading-relaxed text-muted">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
