import type { Metadata, Viewport } from 'next';
import { Poppins, Oswald } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-poppins',
});

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-oswald',
});

export const viewport: Viewport = {
  themeColor: '#09090f',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://espanol-furious-efc.vercel.app'),
  title: 'EFC | ESPANOL FURIOUS EFC',
  applicationName: 'EFC',
  description: 'Official Internal eFootball League Standings, Top Scorers, Head-to-Head & Tournaments.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'EFC',
  },
  icons: {
    icon: '/club-logo.png',
    shortcut: '/club-logo.png',
    apple: '/club-logo.png',
  },
  openGraph: {
    title: 'ESPANOL FURIOUS EFC – Official League Portal',
    description: 'Register, submit match scores, check live Premier Standings & Head-to-Head stats!',
    url: 'https://espanol-furious-efc.vercel.app',
    siteName: 'ESPANOL FURIOUS EFC',
    images: ['/club-logo.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ESPANOL FURIOUS EFC – Official League Portal',
    description: 'Register, submit match scores, check live Premier Standings & Head-to-Head stats!',
    images: ['/club-logo.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${oswald.variable}`}>
      <body className="bg-[#09090f] text-slate-100 font-sans antialiased">{children}</body>
    </html>
  );
}