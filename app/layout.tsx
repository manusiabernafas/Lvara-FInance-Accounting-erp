import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-pixel',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#1D4ED8',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'LvaraERPFinance — ERP Finance & Accounting Berbasis PWA',
  description:
    'Aplikasi web ERP Finance & Accounting berbahasa Indonesia dengan AI Jurnal Otomatis, Analitik Keuangan Mendalam, dan Export Excel/PDF Custom Kop & Logo.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LvaraERP',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'LvaraERPFinance — ERP Finance & Accounting Berbasis PWA',
    description:
      'Aplikasi web ERP Finance & Accounting berbahasa Indonesia dengan AI Jurnal Otomatis, Analitik Keuangan Mendalam, dan Export Excel/PDF Custom Kop & Logo.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LvaraERPFinance — ERP Finance & Accounting Berbasis PWA',
    description:
      'Aplikasi web ERP Finance & Accounting berbahasa Indonesia dengan AI Jurnal Otomatis, Analitik Keuangan Mendalam, dan Export Excel/PDF Custom Kop & Logo.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-[#1D4ED8] selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
