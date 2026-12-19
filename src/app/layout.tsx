import type { Metadata, Viewport } from 'next';
import '@livekit/components-styles';
import './globals.css';

export const metadata: Metadata = {
  title: 'ParentTalk — Videoopkald for forældre og børn',
  description: 'Rolige og enkle videoopkald mellem forældre og børn designet til iPad.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ParentTalk',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FAF6F0',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="da" className="h-full">
      <body className="min-h-dvh bg-[var(--pt-bg)] font-sans text-[var(--pt-ink)] antialiased selection:bg-[var(--pt-sage-soft)] selection:text-[var(--pt-ink)]">
        {children}
      </body>
    </html>
  );
}
