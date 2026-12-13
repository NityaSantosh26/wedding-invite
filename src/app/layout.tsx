import { getMetadataBase } from '@/lib/metadata';
import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Jost, Noto_Serif_Telugu } from 'next/font/google';
import './globals.css';

const display = Cormorant_Garamond({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});

const body = Jost({
  variable: '--font-body',
  subsets: ['latin'],
});

// Used for the Telugu greeting so it shapes the same on Android and iOS.
const telugu = Noto_Serif_Telugu({
  variable: '--font-telugu',
  subsets: ['telugu'],
  weight: ['600'],
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: 'A Little Click of Love',
  description: 'Interactive wedding invitations by A Little Click of Love.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#2b0d1a',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${telugu.variable}`}>
      <body>{children}</body>
    </html>
  );
}
