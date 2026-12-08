import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { SiteShell } from '../components/SiteShell';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'SHS Exit — College Pathways & University Directory | MMDBCSI',
  description:
    'SHS Exit: Explore the Strengthened SHS Academic and TechPro tracks, previous SHS pathway labels, college courses, TESDA options, and Bataan and Pampanga institutions.',
  openGraph: {
    title: 'SHS Exit — College Pathways & University Directory | MMDBCSI',
    description:
      'Explore the Strengthened SHS tracks and elective clusters, previous curriculum pathways, college courses, TESDA options, and Bataan & Pampanga institutions.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export const viewport: Viewport = {
  themeColor: '#5C3A21',
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-visual',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
