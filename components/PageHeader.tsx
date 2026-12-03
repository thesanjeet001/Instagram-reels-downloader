import type { ReactNode } from 'react';

import { Breadcrumbs, type Crumb } from './Breadcrumbs';

interface PageHeaderProps {
  title: string;
  description: string;
  breadcrumbs: Crumb[];
  children?: ReactNode;
}

export function PageHeader({ title, description, breadcrumbs, children }: PageHeaderProps) {
  return (
    <div className="border-b border-line bg-mist/50">
      <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10">
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="mt-4 font-display text-[1.875rem] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-muted sm:text-base">
          {description}
        </p>
        {children}
      </div>
    </div>
  );
}
