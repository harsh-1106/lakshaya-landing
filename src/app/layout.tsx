import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../styles/legacy-base.css';
import '../styles/landing.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5173';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Lakshaya International School, Ahmedabad',
  description:
    'Lakshaya International School, Ahmedabad — a new age co-educational CBSE school from Nursery to Grade 11. Knowledge is the supreme goal. Admissions open for 2027-28.',
  icons: { icon: '/brand/favicon-64.png', apple: '/brand/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    title: 'Lakshaya International School, Ahmedabad',
    description: 'ज्ञानं परमं ध्येयम् — Knowledge is the supreme goal. Nursery to Grade 11 (CBSE), Ahmedabad.',
    images: ['/brand/og-image.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#0b2c6b',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. QuillBot, Grammarly) add attributes to
    // <html>/<body> before React loads. This only ignores attribute diffs on these two tags.
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Manrope:wght@400;500;600;700;800&family=Tiro+Devanagari+Sanskrit&display=swap"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
