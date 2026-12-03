import Script from 'next/script';

/**
 * Reserved, in-flow advertising space.
 *
 * Renders nothing at all unless both NEXT_PUBLIC_ADSENSE_CLIENT and a slot id
 * are configured, so the default build loads no ad scripts. Because the slot is
 * a normal block in the document flow (never fixed or overlaying), it cannot
 * cover the URL field or the download button.
 */
export function AdSlot({ slotId }: { slotId?: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();

  if (!client) return null;

  const slot = slotId?.trim() || '0000000000';

  return (
    <aside aria-label="Advertisement" className="mx-auto mt-12 w-full max-w-4xl">
      <p className="mb-2 text-center text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted/70">
        Advertisement
      </p>
      <div className="overflow-hidden rounded-xl border border-line bg-mist/40 p-1.5">
        <ins
          className="adsbygoogle block"
          style={{ display: 'block' }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
      <Script id={`adsense-slot-${slot}`} strategy="afterInteractive">
        {`(window.adsbygoogle=window.adsbygoogle||[]).push({});`}
      </Script>
    </aside>
  );
}
