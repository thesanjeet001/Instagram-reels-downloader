import { BoltIcon, CursorIcon, PhoneIcon, ShieldIcon } from './Icons';

const features = [
  {
    icon: BoltIcon,
    title: 'Fast Processing',
    description:
      'One request validates the link, fetches the official preview and checks for an authorized file. Repeat lookups are cached briefly, so the page stays quick.',
  },
  {
    icon: CursorIcon,
    title: 'Simple Interface',
    description:
      'One input with paste, clear and submit controls. No pop-ups, no redirect loops, no multi-step wizard standing between you and the preview.',
  },
  {
    icon: PhoneIcon,
    title: 'Mobile Friendly',
    description:
      'Built mobile-first from 320px wide, with large tap targets, a full-width input and a layout that never scrolls sideways on phones or tablets.',
  },
  {
    icon: ShieldIcon,
    title: 'Secure and Privacy Focused',
    description:
      'Server-side validation, SSRF protection, signed download links and no Instagram credentials. Links are processed in memory and never sold or resold.',
  },
];

export function FeatureGrid() {
  return (
    <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {features.map(({ icon: Icon, title, description }) => (
        <li
          key={title}
          className="group rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,12,40,0.04)] transition-shadow duration-200 hover:shadow-card"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand-strong transition-colors group-hover:bg-brand group-hover:text-white">
            <Icon className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-[0.975rem] font-bold tracking-tight text-ink">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        </li>
      ))}
    </ul>
  );
}
