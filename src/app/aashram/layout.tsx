import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond } from 'next/font/google';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-aashram-serif',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'Aashram Retreat',
  description: 'Registration and attendance for the Aashram retreat.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#fbf8f1',
  width: 'device-width',
  initialScale: 1,
};

export default function AashramLayout({ children }: { children: React.ReactNode }) {
  return <div className={serif.variable}>{children}</div>;
}
