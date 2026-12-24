import localFont from 'next/font/local';

const geist = localFont({
  src: './fonts/geist-latin.woff2',
  variable: '--font-geist',
  weight: '100 900',
});
const geistMono = localFont({
  src: './fonts/geist-mono-latin.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  // Only guides with code or paths need it.
  preload: false,
});

export const fontVariables = `${geist.variable} ${geistMono.variable}`;
