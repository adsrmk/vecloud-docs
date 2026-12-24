import localFont from 'next/font/local';

// The same fonts as the Control Panel.
const inter = localFont({
  src: './fonts/inter-latin.woff2',
  variable: '--font-inter',
  weight: '100 900',
});
const geistMono = localFont({
  src: './fonts/geist-mono-latin.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  // Only guides with code or paths need it.
  preload: false,
});

export const fontVariables = `${inter.variable} ${geistMono.variable}`;
