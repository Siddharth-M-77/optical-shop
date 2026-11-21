import Script from 'next/script';

const GA_ID = /^G-[A-Z0-9]+$/i;

/** Loads GA4 (gtag.js) when a Measurement ID is set in Admin → SEO. */
export default function Analytics({ measurementId }) {
  const id = measurementId?.trim();
  if (!id || !GA_ID.test(id)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
