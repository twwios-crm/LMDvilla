import './globals.css';
import Providers from '@/components/Providers';
import Triplanner from '@/components/Triplanner';
import { PageFrame } from '@/components/ui';
import { CONFIG } from '@/lib/config';

export const metadata = {
  metadataBase: new URL(CONFIG.SITE_URL),
  title: { default: 'True Last Minute Stay Deals Near You | Last Minutes Deal', template: '%s | Last Minutes Deal' },
  description: 'Live last minute hotel, villa, resort, homestay and BnB deals near you, across India. True last minute prices, check-in guaranteed, support 24x7.',
  openGraph: { type: 'website', siteName: 'Last Minutes Deal' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' }
    ],
    shortcut: '/favicon.ico',
    apple: { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
  },
  alternates: { canonical: '/' },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {})
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#D8263E' };

const orgLd = {
  '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', name: 'Last Minutes Deal', legalName: CONFIG.COMPANY, url: CONFIG.SITE_URL, email: CONFIG.SUPPORT_EMAIL, logo: `${CONFIG.SITE_URL}/logo.svg`, sameAs: [...CONFIG.SOCIAL.map(x => x[2]).filter(u => !u.includes('wa.me')), CONFIG.PLAY_STORE_URL].filter(Boolean) },
    { '@type': 'WebSite', name: 'Last Minutes Deal', url: CONFIG.SITE_URL, potentialAction: { '@type': 'SearchAction', target: `${CONFIG.SITE_URL}/search?text={query}`, 'query-input': 'required name=query' } }]
};

export default function RootLayout({ children }) {
  const initialDate = new Date().toISOString().slice(0, 10);
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=Playfair+Display:ital,wght@1,400;1,500;1,600&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        {/* Google Tag Manager and Facebook Pixel: same IDs as the old site, so reports continue */}
        {CONFIG.GTM_ID && <script dangerouslySetInnerHTML={{ __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${CONFIG.GTM_ID}');` }} />}
        {CONFIG.FB_PIXEL_ID && <script dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${CONFIG.FB_PIXEL_ID}');fbq('track','PageView');` }} />}
      </head>
      <body>
        {CONFIG.GTM_ID && <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${CONFIG.GTM_ID}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} /></noscript>}
        <Providers initialDate={initialDate}><div id="app"><PageFrame>{children}</PageFrame></div><Triplanner /></Providers></body>
    </html>
  );
}
