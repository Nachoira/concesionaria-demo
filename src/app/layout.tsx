import type { Metadata } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { DemoStoreProvider } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${CONFIG_CONCESIONARIA.nombre} — 0KM y Usados Seleccionados`,
  description: CONFIG_CONCESIONARIA.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className={`${barlowCondensed.variable} ${plusJakartaSans.variable}`}>
      <body className="font-sans antialiased bg-[#F8FAFC] text-slate-900 overflow-x-hidden">
        <DemoStoreProvider>{children}</DemoStoreProvider>
      </body>
    </html>
  );
}
