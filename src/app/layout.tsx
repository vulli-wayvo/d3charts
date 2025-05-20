import { ThemeProvider } from '@/components/theme-provider';
import Tooltip from '@/components/core/common/Tooltip';
import { getUserSession } from '@/lib/core/server/session';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { headers } from 'next/headers';
import ToasterComponent from '@/components/core/common/toaster';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Wayvo',
  description: 'Wayvo',
  icons: {
    icon: '/logo-mini.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get('x-nonce');
  const session = await getUserSession();
  const theme = session?.settings.theme ?? 'system';

  return (
    <html lang="en" className={theme} style={{ colorScheme: theme }} suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} max-h-screen overflow-hidden antialiased`}>
        <ThemeProvider
          nonce={nonce ?? undefined}
          attribute="class"
          defaultTheme={theme}
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <ToasterComponent />
          <div id="tooltip" />
          <Tooltip />
        </ThemeProvider>
      </body>
    </html>
  );
}
