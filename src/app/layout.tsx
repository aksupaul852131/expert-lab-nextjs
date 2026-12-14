import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { getPublicCatalogItemsAsync } from '@/lib/catalog';
import { getUserSession } from '@/lib/auth';
import { CartProvider } from '@/components/CartContext';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://expertlab.shop').replace(/\/+$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Expert Lab — Verified PCB Firmware, EEPROM & MCU Software',
    template: '%s',
  },
  description:
    'Independent technical repair & diagnostic file archive for inverter AC PCBs, appliance boards, NTC sensor values, and embedded controllers.',
  keywords: [
    'inverter ac pcb firmware',
    'eeprom dump bin',
    'mcu hex software',
    'inverter ac sensor values',
    'pcb repair tools',
    'resistor color code calculator',
    'smd code decoder',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Expert Lab',
    title: 'Expert Lab — Verified PCB Firmware, EEPROM & MCU Software',
    description:
      'Verified EEPROM dumps, MCU packages, interactive PCB repair tools, and brand-wise inverter AC sensor values.',
    images: [{ url: '/assets/logo.png', width: 512, height: 512, alt: 'Expert Lab' }],
  },
  twitter: {
    card: 'summary',
    title: 'Expert Lab — Verified PCB Firmware & Repair Tools',
    description:
      'Verified EEPROM dumps, MCU packages, interactive PCB repair tools, and inverter AC sensor values.',
    images: ['/assets/logo.png'],
  },
  icons: { icon: '/assets/logo.png' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getPublicCatalogItemsAsync();
  const user = await getUserSession();

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable}`}>
      <body>
        <CartProvider>
          <SiteHeader catalog={catalog} userName={user?.name ?? null} />
          {children}
          <SiteFooter userName={user?.name ?? null} />
        </CartProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
