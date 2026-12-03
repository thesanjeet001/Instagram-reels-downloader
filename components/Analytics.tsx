import Script from 'next/script';

/**
 * Third-party scripts are loaded only when the matching environment variable is
 * configured. With an empty .env the page ships zero third-party requests.
 */
export function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();
  const adsClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();

  if (!gaId && !adsClient) return null;

  return (
    <>
      {gaId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}

      {adsClient ? (
        <Script
          id="adsense-loader"
          async
          strategy="afterInteractive"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsClient}`}
        />
      ) : null}
    </>
  );
}
